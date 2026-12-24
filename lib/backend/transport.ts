import type { BackendErrorCode } from "./types";
import { errorReporter } from "../observability/error-reporter";
import { performanceMonitor } from "../observability/performance-monitor";

export class BackendError extends Error {
  readonly code: BackendErrorCode;
  readonly status?: number;
  readonly retryable: boolean;

  constructor(code: BackendErrorCode, message: string, options: { status?: number; retryable?: boolean; cause?: unknown } = {}) {
    super(message, { cause: options.cause });
    this.name = "BackendError";
    this.code = code;
    this.status = options.status;
    this.retryable = options.retryable ?? false;
  }
}

export type RequestExecutorOptions = {
  fetcher?: typeof fetch;
  timeoutMs?: number;
  retries?: number;
  retryDelayMs?: number;
};

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const RETRYABLE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function createRequestExecutor(options: RequestExecutorOptions = {}) {
  const fetcher = options.fetcher ?? fetch;
  const timeoutMs = options.timeoutMs ?? 12_000;
  const retries = options.retries ?? 1;
  const retryDelayMs = options.retryDelayMs ?? 250;

  return async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
    const method = (init.method ?? "GET").toUpperCase();
    const mayRetry = RETRYABLE_METHODS.has(method);

    let lastError: BackendError | undefined;
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const startedAt = Date.now();
      const requestBytes = typeof init.body === "string" ? new TextEncoder().encode(init.body).byteLength : 0;
      if (init.signal?.aborted) {
        throw new BackendError("ABORTED", "Backend request was cancelled.", { retryable: false });
      }

      const controller = new AbortController();
      let timedOut = false;
      const timeout = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);
      const externalAbort = () => controller.abort();
      init.signal?.addEventListener("abort", externalAbort, { once: true });

      try {
        const response = await fetcher(url, { ...init, signal: controller.signal });
        if (response.status === 401) {
          throw new BackendError("SESSION_EXPIRED", "Your session has expired.", { status: 401 });
        }
        if (response.status === 403) {
          throw new BackendError("UNAUTHORIZED", "You do not have permission to perform this request.", { status: 403 });
        }
        if (!response.ok) {
          const transient = response.status === 408 || response.status === 429 || response.status >= 500;
          throw new BackendError("REQUEST_FAILED", `Backend request failed (${response.status}).`, {
            status: response.status,
            retryable: mayRetry && transient,
          });
        }
        if (response.status === 204) {
          performanceMonitor.record({ category: "backend", outcome: "success", durationMs: Date.now() - startedAt, requestBytes });
          return undefined as T;
        }
        const text = await response.text();
        const responseBytes = new TextEncoder().encode(text).byteLength;
        if (!text) {
          performanceMonitor.record({ category: "backend", outcome: "success", durationMs: Date.now() - startedAt, requestBytes, responseBytes });
          return undefined as T;
        }
        try {
          const parsed = JSON.parse(text) as T;
          performanceMonitor.record({ category: "backend", outcome: "success", durationMs: Date.now() - startedAt, requestBytes, responseBytes });
          return parsed;
        } catch {
          throw new BackendError("INVALID_RESPONSE", "Backend returned invalid JSON.");
        }
      } catch (error) {
        if (error instanceof BackendError) {
          lastError = error;
        } else if (init.signal?.aborted) {
          lastError = new BackendError("ABORTED", "Backend request was cancelled.", { retryable: false, cause: error });
        } else if (timedOut) {
          lastError = new BackendError("TIMEOUT", "Backend request timed out.", {
            retryable: mayRetry,
            cause: error,
          });
        } else {
          lastError = new BackendError("OFFLINE", "Backend is unreachable. Check your connection.", {
            retryable: mayRetry,
            cause: error,
          });
        }
        errorReporter.record({
          source: "backend",
          severity: lastError.code === "ABORTED" ? "warning" : "error",
          code: "BACKEND_" + lastError.code,
        });
        performanceMonitor.record({ category: "backend", outcome: "failure", durationMs: Date.now() - startedAt, requestBytes });
      } finally {
        clearTimeout(timeout);
        init.signal?.removeEventListener("abort", externalAbort);
      }

      if (!lastError.retryable || attempt === retries) throw lastError;
      await sleep(retryDelayMs * (attempt + 1));
    }

    throw lastError ?? new BackendError("REQUEST_FAILED", "Backend request failed.");
  };
}
