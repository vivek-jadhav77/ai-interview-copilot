/**
 * storage.service.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Cloudinary upload/delete with:
 *  • Default resourceType 'auto' (fixes 403 on PDF raw uploads)
 *  • Configurable retry with backoff (CLOUDINARY_MAX_RETRIES)
 *  • Full Cloudinary error message in logs
 *  • CloudinaryUploadError thrown instead of generic Error
 */

import { cloudinary } from '../config/cloudinary';
import {
  CLOUDINARY_MAX_RETRIES,
  CLOUDINARY_RETRY_DELAY_MS,
} from '../config/resilience';
import { CloudinaryUploadError } from '../middlewares/error';
import { logger } from '../utils/logger';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Attempt a single Cloudinary stream upload.
 * Wraps the callback-based API in a Promise.
 */
const attemptUpload = (
  buffer: Buffer,
  options: Record<string, unknown>
): Promise<{ url: string; publicId: string }> =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      options,
      (error, result) => {
        if (error) {
          // Surface the FULL Cloudinary error message, not a generic string
          const detail = (error as any).message ?? JSON.stringify(error);
          logger.error({
            service: 'storage.service',
            operation: 'uploadToCloudinary',
            cloudinaryError: detail,
            httpCode: (error as any).http_code,
          });
          reject(error);
          return;
        }
        if (!result) {
          reject(new Error('Cloudinary returned no result'));
          return;
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });

// ─────────────────────────────────────────────────────────────────────────────
// Public API
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Upload a buffer to Cloudinary.
 *
 * @param buffer       - File buffer
 * @param folder       - Cloudinary folder path
 * @param publicId     - Optional explicit public_id
 * @param resourceType - 'auto' | 'raw' | 'image' (default 'auto')
 */
export const uploadToCloudinary = async (
  buffer: Buffer,
  folder: string,
  publicId?: string,
  resourceType: 'raw' | 'image' | 'auto' = 'auto'
): Promise<{ url: string; publicId: string }> => {
  const options: Record<string, unknown> = {
    folder,
    resource_type: resourceType,
    ...(publicId && { public_id: publicId }),
  };

  let lastError: unknown;

  for (let attempt = 0; attempt <= CLOUDINARY_MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      logger.warn({
        service: 'storage.service',
        operation: 'uploadToCloudinary',
        attempt,
        maxRetries: CLOUDINARY_MAX_RETRIES,
        message: 'Retrying Cloudinary upload…',
      });
      await sleep(CLOUDINARY_RETRY_DELAY_MS * attempt);
    }

    try {
      const result = await attemptUpload(buffer, options);
      logger.info({
        service: 'storage.service',
        operation: 'uploadToCloudinary',
        attempt,
        publicId: result.publicId,
        status: 'success',
      });
      return result;
    } catch (err) {
      lastError = err;
    }
  }

  // All retries exhausted
  const detail = (lastError as any)?.message ?? String(lastError);
  throw new CloudinaryUploadError(
    'Resume upload failed after multiple attempts. Please try again later.',
    detail
  );
};

/**
 * Delete a resource from Cloudinary. Non-critical — never throws.
 */
export const deleteFromCloudinary = async (
  publicId: string,
  resourceType: 'raw' | 'image' | 'auto' = 'auto'
): Promise<void> => {
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    logger.info({
      service: 'storage.service',
      operation: 'deleteFromCloudinary',
      publicId,
      status: 'deleted',
    });
  } catch (error: any) {
    // Deletion is non-critical — log but do not propagate
    logger.error({
      service: 'storage.service',
      operation: 'deleteFromCloudinary',
      publicId,
      error: error?.message ?? String(error),
    });
  }
};
