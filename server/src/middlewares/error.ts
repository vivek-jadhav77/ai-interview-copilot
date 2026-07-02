import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';
import { AI_RETRY_AFTER_SECS, QUOTA_RETRY_AFTER_SECS } from '../config/resilience';

// ─────────────────────────────────────────────────────────────────────────────
// Base operational error
// ─────────────────────────────────────────────────────────────────────────────

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Typed error subclasses
// ─────────────────────────────────────────────────────────────────────────────

/** Gemini is temporarily overloaded or unavailable (503/502/500). */
export class AIServiceUnavailableError extends AppError {
  temporary = true;
  retryAfter: number;

  constructor(
    message = 'The AI service is temporarily busy. Please try again shortly.',
    retryAfter = AI_RETRY_AFTER_SECS
  ) {
    super(message, 503);
    this.retryAfter = retryAfter;
  }
}

/** Gemini quota exhausted (429 / RESOURCE_EXHAUSTED). */
export class AIQuotaExceededError extends AppError {
  temporary = true;
  retryAfter: number;

  constructor(
    message = 'AI quota exceeded. Please try again later.',
    retryAfter = QUOTA_RETRY_AFTER_SECS
  ) {
    super(message, 429);
    this.retryAfter = retryAfter;
  }
}

/** Gemini request timed out after the configured limit. */
export class AITimeoutError extends AppError {
  temporary = true;
  retryAfter = AI_RETRY_AFTER_SECS;

  constructor(message = 'The AI request timed out. Please try again.') {
    super(message, 504);
  }
}

/** Primary Gemini model not found / deprecated and no fallback succeeded. */
export class AIModelNotFoundError extends AppError {
  temporary = false;

  constructor(model: string) {
    super(`AI model "${model}" is unavailable. Please contact support.`, 503);
  }
}

/** Cloudinary upload failed after all retries. */
export class CloudinaryUploadError extends AppError {
  temporary = true;
  retryAfter = AI_RETRY_AFTER_SECS;

  constructor(
    message = 'Resume upload failed. Please try again or continue without a resume.',
    public readonly originalError?: string
  ) {
    super(message, 502);
  }
}

/** PDF parsing / resume text extraction failed. */
export class ResumeParseError extends AppError {
  constructor(message = 'Could not parse the resume file. Please upload a valid PDF.') {
    super(message, 422);
  }
}

/** Mongoose validation failed in a way that is safe to surface. */
export class DatabaseValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Route handlers
// ─────────────────────────────────────────────────────────────────────────────

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

export const errorHandler = (
  err: AppError | Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => {
  const appErr = err as AppError & {
    temporary?: boolean;
    retryAfter?: number;
    originalError?: string;
  };

  const statusCode = appErr.statusCode || 500;
  const isOperational = appErr.isOperational || false;

  logger.error({
    message: err.message,
    name: err.name,
    statusCode,
    path: req.path,
    method: req.method,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });

  // ── Mongoose duplicate key ──────────────────────────────────────────────────
  if ((err as any).code === 11000) {
    const field = Object.keys((err as any).keyValue || {})[0];
    return res.status(409).json({ success: false, message: `${field} already exists` });
  }

  // ── Mongoose validation error ───────────────────────────────────────────────
  if (err.name === 'ValidationError') {
    const messages = Object.values((err as any).errors).map((e: any) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // ── JWT errors ──────────────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  // ── Retriable operational errors (AI, Cloudinary) ───────────────────────────
  if (isOperational && appErr.temporary) {
    return res.status(statusCode).json({
      success: false,
      temporary: true,
      message: err.message,
      retryAfter: appErr.retryAfter,
    });
  }

  // ── All other operational errors ────────────────────────────────────────────
  if (isOperational) {
    return res.status(statusCode).json({ success: false, message: err.message });
  }

  // ── Unknown / programmer error — hide details in production ─────────────────
  return res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'Something went wrong. Please try again.'
        : err.message,
  });
};

