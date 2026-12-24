import { describe, expect, it } from "vitest";
import { createErrorReporter } from "../lib/observability/error-reporter";
describe("error reporter", () => {
  it("deduplicates repeated safe diagnostic codes", () => {
    let now = 100;
    const reporter = createErrorReporter({ now: () => now });
    reporter.record({ source: "audio", severity: "error", code: "AUDIO_FAILED" });
    now += 10;
    reporter.record({ source: "audio", severity: "error", code: "AUDIO_FAILED" });
    expect(reporter.getRecent()).toMatchObject([{ occurrences: 2, firstSeenAt: 100, lastSeenAt: 110 }]);
  });
  it("keeps a bounded list and returns defensive copies", () => {
    const reporter = createErrorReporter({ maxEvents: 2, now: () => 1 });
    reporter.record({ source: "app", severity: "warning", code: "ERR_A" });
    reporter.record({ source: "backend", severity: "error", code: "ERR_B" });
    reporter.record({ source: "audio", severity: "error", code: "ERR_C" });
    const events = reporter.getRecent();
    expect(events.map((event) => event.code)).toEqual(["ERR_B", "ERR_C"]);
    events[0].code = "MUTATED";
    expect(reporter.getRecent()[0].code).toBe("ERR_B");
  });
  it("rejects raw messages and invalid event metadata", () => {
    const reporter = createErrorReporter();
    expect(() => reporter.record({ source: "audio", severity: "error", code: "private provider response" })).toThrow();
    expect(() => reporter.record({ source: "audio", severity: "error", code: "AUDIO_FAIL", } as never)).not.toThrow();
  });
  it("restores only valid and recent diagnostic records", () => {
    const reporter = createErrorReporter({ now: () => 10_000 });
    reporter.restore([
      { source: "audio", severity: "error", code: "AUDIO_FAILED", firstSeenAt: 9_500, lastSeenAt: 9_900, occurrences: 2 },
      { source: "backend", severity: "error", code: "OLD_ERROR", firstSeenAt: 1, lastSeenAt: 2, occurrences: 1 },
      { source: "audio", severity: "error", code: "unsafe message", firstSeenAt: 9_500, lastSeenAt: 9_900, occurrences: 1 },
    ], 1_000);
    expect(reporter.getRecent()).toMatchObject([{ code: "AUDIO_FAILED", occurrences: 2 }]);
  });
});
