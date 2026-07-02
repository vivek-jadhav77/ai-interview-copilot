/**
 * resilience.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Single source of truth for all retry, timeout, and fallback configuration.
 * Override any value via environment variables without touching code.
 */

// ─── AI Retry / Timeout / Fallback ───────────────────────────────────────────

/** Maximum number of AI generation attempts (first attempt + retries). */
export const MAX_AI_RETRIES = parseInt(process.env.MAX_AI_RETRIES || '4', 10);

/** Hard timeout per AI request in milliseconds. */
export const AI_TIMEOUT_MS = parseInt(process.env.AI_TIMEOUT_MS || '20000', 10);

/**
 * Delay in ms before each retry attempt (index = attempt number 0-based).
 * Attempt 1 → 0 ms (immediate)
 * Attempt 2 → 2 000 ms
 * Attempt 3 → 5 000 ms
 * Attempt 4 → 10 000 ms
 */
export const AI_RETRY_DELAYS_MS: number[] = [0, 2000, 5000, 10000];

/**
 * Ordered list of Gemini models to try.
 * The runner tries them in order; if primary is unavailable/deprecated it
 * automatically falls through to the next.
 *
 * Override via comma-separated env var:
 *   FALLBACK_MODELS=gemini-2.5-flash,gemini-2.5-flash-lite,gemini-2.0-flash
 */
export const FALLBACK_MODELS: string[] = process.env.FALLBACK_MODELS
  ? process.env.FALLBACK_MODELS.split(',').map((m) => m.trim())
  : ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];

// ─── Cloudinary ───────────────────────────────────────────────────────────────

/** How many times to retry a Cloudinary upload before giving up. */
export const CLOUDINARY_MAX_RETRIES = parseInt(
  process.env.CLOUDINARY_MAX_RETRIES || '2',
  10
);

/** Delay between Cloudinary retry attempts in ms. */
export const CLOUDINARY_RETRY_DELAY_MS = parseInt(
  process.env.CLOUDINARY_RETRY_DELAY_MS || '1500',
  10
);

// ─── Error response hints ─────────────────────────────────────────────────────

/** Suggested seconds the client should wait before retrying an AI request. */
export const AI_RETRY_AFTER_SECS = 30;

/** Suggested seconds the client should wait after a quota error. */
export const QUOTA_RETRY_AFTER_SECS = 60;
