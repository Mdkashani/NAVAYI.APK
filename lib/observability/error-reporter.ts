export type ErrorSource = "app" | "audio" | "backend";
export type ErrorSeverity = "warning" | "error" | "fatal";

export type ErrorEventInput = {
  source: ErrorSource;
  severity: ErrorSeverity;
  code: string;
};

export type ErrorDiagnostic = {
  source: ErrorSource;
  severity: ErrorSeverity;
  code: string;
  firstSeenAt: number;
  lastSeenAt: number;
  occurrences: number;
};

export type ErrorReporterOptions = {
  now?: () => number;
  dedupeWindowMs?: number;
  maxEvents?: number;
};

const DEFAULT_DEDUPE_WINDOW_MS = 60_000;
const DEFAULT_MAX_EVENTS = 50;
const VALID_CODE = /^[A-Z][A-Z0-9_]{1,63}$/;

export function createErrorReporter(options: ErrorReporterOptions = {}) {
  const now = options.now ?? Date.now;
  const dedupeWindowMs = Math.max(0, options.dedupeWindowMs ?? DEFAULT_DEDUPE_WINDOW_MS);
  const maxEvents = Math.max(1, Math.floor(options.maxEvents ?? DEFAULT_MAX_EVENTS));
  const events: ErrorDiagnostic[] = [];
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  function record(input: ErrorEventInput): void {
    if (!input || !["app", "audio", "backend"].includes(input.source)) {
      throw new TypeError("Invalid error source.");
    }
    if (!["warning", "error", "fatal"].includes(input.severity)) {
      throw new TypeError("Invalid error severity.");
    }
    if (typeof input.code !== "string" || !VALID_CODE.test(input.code)) {
      throw new TypeError("Error code must be a short, uppercase diagnostic identifier.");
    }

    const timestamp = now();
    if (!Number.isFinite(timestamp) || timestamp < 0) {
      throw new TypeError("Error timestamp must be a non-negative finite number.");
    }

    const previous = events[events.length - 1];
    if (
      previous &&
      previous.source === input.source &&
      previous.severity === input.severity &&
      previous.code === input.code &&
      timestamp >= previous.lastSeenAt &&
      timestamp - previous.lastSeenAt <= dedupeWindowMs
    ) {
      previous.lastSeenAt = timestamp;
      previous.occurrences += 1;
      notify();
      return;
    }

    events.push({
      source: input.source,
      severity: input.severity,
      code: input.code,
      firstSeenAt: timestamp,
      lastSeenAt: timestamp,
      occurrences: 1,
    });
    if (events.length > maxEvents) events.splice(0, events.length - maxEvents);
    notify();
  }

  return {
    record,
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    restore(value: unknown, maxAgeMs = 7 * 24 * 60 * 60 * 1000, nowOverride = now()): void {
      events.length = 0;
      if (!Array.isArray(value) || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) {
        notify();
        return;
      }
      const timestamp = nowOverride;
      const restored = value.flatMap((candidate): ErrorDiagnostic[] => {
        if (!candidate || typeof candidate !== "object") return [];
        const item = candidate as Record<string, unknown>;
        if (!["app", "audio", "backend"].includes(String(item.source)) ||
          !["warning", "error", "fatal"].includes(String(item.severity)) ||
          typeof item.code !== "string" || !VALID_CODE.test(item.code) ||
          typeof item.firstSeenAt !== "number" || !Number.isFinite(item.firstSeenAt) ||
          typeof item.lastSeenAt !== "number" || !Number.isFinite(item.lastSeenAt) ||
          typeof item.occurrences !== "number" || !Number.isInteger(item.occurrences) || item.occurrences < 1 ||
          item.firstSeenAt < 0 || item.lastSeenAt < item.firstSeenAt ||
          item.lastSeenAt > timestamp || timestamp - item.lastSeenAt > maxAgeMs) return [];
        return [{
          source: item.source as ErrorSource,
          severity: item.severity as ErrorSeverity,
          code: item.code,
          firstSeenAt: item.firstSeenAt,
          lastSeenAt: item.lastSeenAt,
          occurrences: item.occurrences,
        }];
      });
      events.push(...restored.slice(-maxEvents));
      notify();
    },
    getRecent(): ErrorDiagnostic[] {
      return events.map((event) => ({ ...event }));
    },
    clear(): void {
      events.length = 0;
      notify();
    },
  };
}

export const errorReporter = createErrorReporter();
