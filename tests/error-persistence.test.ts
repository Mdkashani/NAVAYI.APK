import { describe, expect, it } from "vitest";
import { createErrorReporter } from "../lib/observability/error-reporter";
import { createErrorPersistence } from "../lib/observability/error-persistence";
function store(initial?: string) {
  let value = initial ?? null;
  return { async getItem() { return value; }, async setItem(_key: string, next: string) { value = next; }, async removeItem() { value = null; }, read() { return value; } };
}
describe("persistent error diagnostics", () => {
  it("hydrates only valid, recent allowlisted diagnostics", async () => {
    const now = 10 * 24 * 60 * 60 * 1000;
    const storage = store(JSON.stringify([
      { source: "audio", severity: "error", code: "AUDIO_FAILED", firstSeenAt: now - 500, lastSeenAt: now - 100, occurrences: 2 },
      { source: "backend", severity: "error", code: "BACKEND_FAILED", firstSeenAt: 1, lastSeenAt: 2, occurrences: 1 },
      { source: "audio", severity: "error", code: "raw provider response", firstSeenAt: now - 500, lastSeenAt: now - 100, occurrences: 1 },
    ]));
    const reporter = createErrorReporter({ now: () => now });
    const persistence = createErrorPersistence(storage, reporter, () => now);
    await persistence.start();
    expect(reporter.getRecent()).toMatchObject([{ code: "AUDIO_FAILED", occurrences: 2 }]);
    await persistence.stop();
  });
  it("removes a persisted record when every stored diagnostic is invalid or expired", async () => {
    const now = 10 * 24 * 60 * 60 * 1000;
    const storage = store(JSON.stringify([{ source: "backend", severity: "error", code: "BACKEND_OLD", firstSeenAt: 1, lastSeenAt: 2, occurrences: 1 }]));
    const reporter = createErrorReporter({ now: () => now });
    const persistence = createErrorPersistence(storage, reporter, () => now);
    await persistence.start();
    expect(storage.read()).toBeNull();
    await persistence.stop();
  });
  it("persists new diagnostics without storing raw messages", async () => {
    const storage = store();
    const reporter = createErrorReporter();
    const persistence = createErrorPersistence(storage, reporter);
    await persistence.start();
    reporter.record({ source: "backend", severity: "error", code: "BACKEND_OFFLINE" });
    await persistence.flush();
    expect(storage.read()).toContain("BACKEND_OFFLINE");
    expect(storage.read()).not.toContain("private response");
    await persistence.stop();
  });
  it("does not fail error reporting when local persistence fails", async () => {
    const storage = { getItem: async () => null, setItem: async () => { throw new Error("disk unavailable"); }, removeItem: async () => {} };
    const reporter = createErrorReporter();
    const persistence = createErrorPersistence(storage, reporter);
    await persistence.start();
    expect(() => reporter.record({ source: "app", severity: "warning", code: "APP_WARNING" })).not.toThrow();
    await expect(persistence.flush()).resolves.toBeUndefined();
    await persistence.stop();
  });
});
