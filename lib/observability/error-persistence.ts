import type { ErrorDiagnostic } from "./error-reporter";
export type ErrorPersistenceStore = { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void>; removeItem(key: string): Promise<void> };
export type ErrorReporterPersistencePort = { subscribe(listener: () => void): () => void; getRecent(): ErrorDiagnostic[]; restore(value: unknown, maxAgeMs?: number, nowOverride?: number): void };
const DEFAULT_KEY = "navayi.error-diagnostics.v1";
const DEFAULT_RETENTION_MS = 7 * 24 * 60 * 60 * 1000;

export function createErrorPersistence(storage: ErrorPersistenceStore, reporter: ErrorReporterPersistencePort, now: () => number = Date.now, key = DEFAULT_KEY) {
  let unsubscribe: (() => void) | null = null;
  let pendingWrite: Promise<void> = Promise.resolve();
  function scheduleWrite(): void {
    const serialized = JSON.stringify(reporter.getRecent());
    pendingWrite = pendingWrite.then(() => storage.setItem(key, serialized)).catch(() => undefined);
  }
  async function start(): Promise<void> {
    if (unsubscribe) return;
    try {
      const serialized = await storage.getItem(key);
      if (serialized) {
        try {
          const stored: unknown = JSON.parse(serialized);
          reporter.restore(
            Array.isArray(stored) ? [...stored, ...reporter.getRecent()] : reporter.getRecent(),
            DEFAULT_RETENTION_MS,
            now(),
          );
          if (reporter.getRecent().length) scheduleWrite();
          else await storage.removeItem(key);
        } catch {
          await storage.removeItem(key);
        }
      }
    } catch {
      // Keep in-memory diagnostics available when local storage is unavailable.
    }
    unsubscribe = reporter.subscribe(scheduleWrite);
    if (reporter.getRecent().length) scheduleWrite();
  }
  async function flush(): Promise<void> { await pendingWrite; }
  async function stop(): Promise<void> { unsubscribe?.(); unsubscribe = null; await flush(); }
  return { start, flush, stop };
}
