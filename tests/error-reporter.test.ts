import { describe, expect, it } from "vitest";
import {
  createErrorReporter,
  type ErrorEventInput,
} from "../lib/observability/error-reporter";

const event = (overrides: Partial<ErrorEventInput> = {}): ErrorEventInput => ({
  source: "audio",
  severity: "error",
  code: "PLAYBACK_FAILED",
  ...overrides,
});

describe("NAVAYI error reporter", () => {
  it("stores only allowlisted diagnostic fields and never raw message or user data", () => {
    const reporter = createErrorReporter({ now: () => 1_000 });
    reporter.record(event({
      code: "PLAYBACK_FAILED",
      message: "private title, email@example.com, https://private.test/token",
      userId: "user-secret",
    } as ErrorEventInput & { message: string; userId: string }));

    expect(reporter.getRecent()).toEqual([{
      source: "audio",
      severity: "error",
      code: "PLAYBACK_FAILED",
      firstSeenAt: 1_000,
      lastSeenAt: 1_000,
      occurrences: 1,
    }]);
    expect(JSON.stringify(reporter.getRecent())).not.toMatch(/email@example|private\.test|user-secret/);
  });

  it("deduplicates repeated errors inside the configured window", () => {
    let now = 1_000;
    const reporter = createErrorReporter({ now: () => now, dedupeWindowMs: 5_000 });
    reporter.record(event());
    now += 1_000;
    reporter.record(event());

    expect(reporter.getRecent()).toHaveLength(1);
    expect(reporter.getRecent()[0]).toMatchObject({ occurrences: 2, firstSeenAt: 1_000, lastSeenAt: 2_000 });
  });

  it("starts a new diagnostic after the dedupe window expires", () => {
    let now = 1_000;
    const reporter = createErrorReporter({ now: () => now, dedupeWindowMs: 500 });
    reporter.record(event());
    now += 501;
    reporter.record(event());

    expect(reporter.getRecent()).toHaveLength(2);
  });

  it("bounds retained events and returns defensive copies", () => {
    const reporter = createErrorReporter({ now: () => 1_000, maxEvents: 2, dedupeWindowMs: 0 });
    reporter.record(event({ code: "ERR_A" }));
    reporter.record(event({ code: "ERR_B" }));
    reporter.record(event({ code: "ERR_C" }));

    const recent = reporter.getRecent();
    expect(recent.map((item) => item.code)).toEqual(["ERR_B", "ERR_C"]);
    recent[0].occurrences = 999;
    expect(reporter.getRecent()[0].occurrences).toBe(1);
  });

  it("rejects malformed diagnostic codes instead of retaining arbitrary input", () => {
    const reporter = createErrorReporter({ now: () => 1_000 });
    expect(() => reporter.record(event({ code: "token=secret@example.com" }))).toThrow();
    expect(reporter.getRecent()).toEqual([]);
  });

  it("can clear retained diagnostics", () => {
    const reporter = createErrorReporter({ now: () => 1_000 });
    reporter.record(event());
    reporter.clear();
    expect(reporter.getRecent()).toEqual([]);
  });
});
