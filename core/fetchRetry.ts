/**
 * @file fetchRetry.ts
 * @description Resilient fetch wrapper honoring Dataverse Service Protection API Limits (HTTP 429
 * and 503 with Retry-After) and AbortSignal cancellation.
 */

/** Options controlling retry behavior for throttled or transient Dataverse responses. */
export interface RetryOptions {
  /** Maximum number of retry attempts after the initial request. Default 3. */
  maxRetries?: number;
  /** Upper bound in milliseconds for any single retry wait. Default 30_000. */
  maxDelayMs?: number;
  /** Base backoff in milliseconds when Retry-After is absent. Default 500. */
  baseDelayMs?: number;
  /** Optional signal to abort the request or any pending retry wait. */
  signal?: AbortSignal;
}

const RETRYABLE_STATUSES = new Set([429, 503]);

/** Parses a Retry-After header (integer seconds or HTTP-date) into milliseconds, or null. */
export function parseRetryAfter(value: string | null): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (/^\d+$/.test(trimmed)) return Number(trimmed) * 1000;
  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return null;
  return Math.max(0, parsed - Date.now());
}

/** Converts an AbortSignal reason into an Error for Promise rejection. */
function abortError(signal?: AbortSignal): Error {
  return signal?.reason instanceof Error ? signal.reason : new DOMException("Aborted", "AbortError");
}

/** Waits for `ms` milliseconds, rejecting early if `signal` aborts. */
function wait(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) return Promise.reject(abortError(signal));
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(abortError(signal));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Sends a fetch request, automatically retrying on HTTP 429 / 503 while honoring the server's
 * Retry-After header (never busy-waiting). Pass `false` for `options` to disable retries.
 */
export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  options: RetryOptions | false = {},
): Promise<Response> {
  const maxRetries = options === false ? 0 : (options.maxRetries ?? 3);
  const maxDelayMs = options === false ? 0 : (options.maxDelayMs ?? 30_000);
  const baseDelayMs = options === false ? 0 : (options.baseDelayMs ?? 500);
  const signal = options === false ? (init.signal ?? undefined) : (options.signal ?? init.signal ?? undefined);
  const requestInit: RequestInit = signal ? { ...init, signal } : init;

  for (let attempt = 0; ; attempt++) {
    const response = await fetch(input, requestInit);
    if (!RETRYABLE_STATUSES.has(response.status) || attempt >= maxRetries) return response;
    const retryAfter = parseRetryAfter(response.headers.get("Retry-After"));
    const delay = Math.min(maxDelayMs, retryAfter ?? baseDelayMs * 2 ** attempt);
    await wait(delay, signal);
  }
}
