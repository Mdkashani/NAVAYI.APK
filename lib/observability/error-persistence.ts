import type { ErrorDiagnostic } from "./error-reporter";

export type ErrorPersistenceStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

export type ErrorReporterPersistencePort = {
  subscribe(listener: () => void): () => void;
  getRecent(): ErrorDiagnostic[];
  restore(value: unknown, maxAgeMs?: number, nowOverride?: number): void;
};

const DEFAULT_KEY = "navayi.error-diagnostics.v1";
const DEFAULT_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

export function createErrorPersistence(
  storage: ErrorPersistenceStore,
  reporter: ErrorReporterPersistencePort,
  now: () => number = Date.now,
  key = DEFAULT_KEY,
) {
  let unsubscribe: (() => void) | null = null;
  let pendingWrite: Promise<void> = Promise.resolve();
  let lifecycleGeneration = 0;

  function scheduleWrite(): void {
    const serialized = JSON.stringify(reporter.getRecent());
    pendingWrite = pendingWrite
      .then(() => storage.setItem(key, serialized))
      .catch(() => undefined);
  }

  async function start(): Promise<void> {
    if (unsubscribe) return;
    const generation = ++lifecycleGeneration;
    try {
      const serialized = await storage.getItem(key);
      if (generation !== lifecycleGeneration) return;
      if (serialized) {
        try {
          reporter.restore(JSON.parse(serialized), DEFAULT_RETENTION_MS, now());
        } catch {
          await storage.removeItem(key);
        }
      }
    } catch {
      // Diagnostics must remain available in memory when local storage is unavailable.
    }
    if (generation !== lifecycleGeneration) return;
    unsubscribe = reporter.subscribe(scheduleWrite);
    if (reporter.getRecent().length) scheduleWrite();
  }

  async function flush(): Promise<void> {
    await pendingWrite;
  }

  async function stop(): Promise<void> {
    lifecycleGeneration += 1;
    unsubscribe?.();
    unsubscribe = null;
    await flush();
  }

  return { start, flush, stop };
}
