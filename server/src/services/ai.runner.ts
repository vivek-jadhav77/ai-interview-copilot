/**
 * ai.runner.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Central AI execution engine. THIS IS THE ONLY FILE THAT CALLS GEMINI.
 *
 * Features:
 *  • Exponential-backoff retry (configurable via resilience.ts)
 *  • Automatic model fallback (flash → flash-lite → 2.0-flash)
 *  • Hard timeout via AbortController (default 20 s)
 *  • Error classification → typed AppError subclasses
 *  • Structured logging: operation, duration, attempt, model, errorCode
 *  • Never throws a raw Gemini SDK error to callers
 */

import { getAIModel } from '../config/ai';
import {
  MAX_AI_RETRIES,
  AI_TIMEOUT_MS,
  AI_RETRY_DELAYS_MS,
  FALLBACK_MODELS,
} from '../config/resilience';
import {
  AIServiceUnavailableError,
  AIQuotaExceededError,
  AITimeoutError,
  AIModelNotFoundError,
} from '../middlewares/error';
import { logger } from '../utils/logger';

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Returns true for error codes / messages that are worth retrying. */
function isTransient(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as any;

  const status: number = e.status ?? e.statusCode ?? e.httpStatusCode ?? 0;
  if ([429, 500, 502, 503, 504].includes(status)) return true;

  const code: string = (e.code ?? e.errorCode ?? '').toString().toUpperCase();
  if (['RESOURCE_EXHAUSTED', 'UNAVAILABLE', 'INTERNAL'].includes(code)) return true;

  const msg: string = (e.message ?? '').toLowerCase();
  if (
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('socket hang up') ||
    msg.includes('network') ||
    msg.includes('timeout') ||
    msg.includes('unavailable') ||
    msg.includes('overloaded')
  )
    return true;

  return false;
}

/** Returns true when the error means the model itself is gone / deprecated. */
function isModelNotFound(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as any;
  const status: number = e.status ?? e.statusCode ?? 0;
  const msg: string = (e.message ?? '').toLowerCase();
  return (
    status === 404 ||
    msg.includes('not found') ||
    msg.includes('deprecated') ||
    msg.includes('does not exist')
  );
}

/** Returns true when the error is a quota exhaustion. */
function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as any;
  const status: number = e.status ?? e.statusCode ?? 0;
  const code: string = (e.code ?? '').toString().toUpperCase();
  const msg: string = (e.message ?? '').toLowerCase();
  return (
    status === 429 ||
    code === 'RESOURCE_EXHAUSTED' ||
    msg.includes('quota') ||
    msg.includes('rate limit')
  );
}

/** Returns true when the error is an AbortController timeout. */
function isTimeout(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as any;
  return (
    e.name === 'AbortError' ||
    (e.message ?? '').toLowerCase().includes('timeout') ||
    (e.message ?? '').toLowerCase().includes('aborted')
  );
}

/** Sleep for `ms` milliseconds. */
const sleep = (ms: number) => new Promise<void>((res) => setTimeout(res, ms));

// ─────────────────────────────────────────────────────────────────────────────
// Core runner
// ─────────────────────────────────────────────────────────────────────────────

export interface RunAIOptions {
  /** Human-readable label used in logs (e.g. 'generateFirstQuestion'). */
  operation?: string;
  /** Per-request timeout in ms. Defaults to AI_TIMEOUT_MS from config. */
  timeoutMs?: number;
  /**
   * Ordered list of models to try.
   * Defaults to FALLBACK_MODELS from resilience config.
   */
  models?: string[];
  /** Forces the AI to return a specific mime type (e.g. application/json). */
  responseMimeType?: string;
}

/**
 * Execute a Gemini prompt with full resilience:
 * retry, backoff, model fallback, timeout, error classification.
 *
 * @throws {AIServiceUnavailableError} If all retries across all models fail.
 * @throws {AIQuotaExceededError} If quota is exhausted and retries fail.
 * @throws {AITimeoutError} If the request keeps timing out.
 * @throws {AIModelNotFoundError} If all fallback models are 404.
 */
export const runAI = async (
  prompt: string,
  options: RunAIOptions = {}
): Promise<string> => {
  const {
    operation = 'unknown',
    timeoutMs = AI_TIMEOUT_MS,
    models = FALLBACK_MODELS,
  } = options;

  const startTime = Date.now();
  let lastError: unknown;
  let totalAttempts = 0;

  for (const modelName of models) {
    let modelAttempt = 0;

    while (modelAttempt < MAX_AI_RETRIES) {
      totalAttempts++;
      const attemptStart = Date.now();

      // ── Delay (exponential backoff) ─────────────────────────────────────────
      const delayMs = AI_RETRY_DELAYS_MS[modelAttempt] ?? 10000;
      if (delayMs > 0) await sleep(delayMs);

      // ── Timeout wrapper ─────────────────────────────────────────────────────
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const aiModel = getAIModel(modelName);

        // NOTE: The Google GenAI SDK does not natively consume AbortSignal yet,
        // so we race the Promise against our own timeout rejection.
        const generatePromise = aiModel.generateContent({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: options.responseMimeType ? { responseMimeType: options.responseMimeType } : undefined
        });
        const timeoutPromise = new Promise<never>((_, reject) => {
          controller.signal.addEventListener('abort', () =>
            reject(new Error(`AI request timed out after ${timeoutMs}ms`))
          );
        });

        const result = await Promise.race([generatePromise, timeoutPromise]);
        const text = result.response.text();

        // ── Success ─────────────────────────────────────────────────────────
        const durationMs = Date.now() - attemptStart;
        logger.info({
          service: 'ai.runner',
          operation,
          model: modelName,
          attempt: totalAttempts,
          durationMs,
          totalDurationMs: Date.now() - startTime,
          status: 'success',
        });

        clearTimeout(timer);
        return text;
      } catch (err: unknown) {
        clearTimeout(timer);
        lastError = err;

        const durationMs = Date.now() - attemptStart;
        const errMsg = (err as any)?.message ?? String(err);

        logger.warn({
          service: 'ai.runner',
          operation,
          model: modelName,
          attempt: totalAttempts,
          durationMs,
          error: errMsg,
          transient: isTransient(err),
          quotaError: isQuotaError(err),
          timeout: isTimeout(err),
          modelNotFound: isModelNotFound(err),
        });

        // ── Model deprecated / not found → try next model immediately ─────────
        if (isModelNotFound(err)) {
          logger.warn({
            service: 'ai.runner',
            operation,
            model: modelName,
            message: 'Model not found — falling back to next model',
          });
          break; // stop retrying this model, move to next
        }

        // ── Non-retriable error (e.g. invalid API key) → bail out completely ──
        if (!isTransient(err) && !isTimeout(err) && !isQuotaError(err)) {
          logger.error({
            service: 'ai.runner',
            operation,
            model: modelName,
            message: 'Non-retriable AI error',
            error: errMsg,
          });
          throw new AIServiceUnavailableError(
            `AI generation failed: ${errMsg}`
          );
        }

        // ── Exhausted retries for this model → try next ───────────────────────
        modelAttempt++;
        if (modelAttempt >= MAX_AI_RETRIES) {
          logger.warn({
            service: 'ai.runner',
            operation,
            model: modelName,
            message: `Exhausted ${MAX_AI_RETRIES} retries — trying next fallback model`,
          });
          break;
        }
      }
    }
  }

  // ── All models exhausted ───────────────────────────────────────────────────
  const totalDurationMs = Date.now() - startTime;
  logger.error({
    service: 'ai.runner',
    operation,
    totalAttempts,
    totalDurationMs,
    message: 'All fallback models exhausted',
    lastError: (lastError as any)?.message ?? String(lastError),
  });

  // Classify the final error type for the best user-facing message
  if (isModelNotFound(lastError)) {
    throw new AIModelNotFoundError(FALLBACK_MODELS[FALLBACK_MODELS.length - 1]);
  }
  if (isQuotaError(lastError)) {
    throw new AIQuotaExceededError();
  }
  if (isTimeout(lastError)) {
    throw new AITimeoutError();
  }
  throw new AIServiceUnavailableError();
};
