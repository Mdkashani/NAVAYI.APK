import { describe, expect, it } from "vitest";
import { createPerformanceMonitor } from "../lib/observability/performance-monitor";

describe("performance monitor", () => {
  it("aggregates counts, failures, latency and payload bytes without endpoint labels", () => {
    const monitor = createPerformanceMonitor({ maxSamples: 10 });
    monitor.record({ category: "backend", outcome: "success", durationMs: 20, requestBytes: 10, responseBytes: 30 });
    monitor.record({ category: "backend", outcome: "failure", durationMs: 60, requestBytes: 5, responseBytes: 0 });
    expect(monitor.getSummary("backend")).toMatchObject({
      samples: 2,
      failures: 1,
      averageDurationMs: 40,
      maxDurationMs: 60,
      requestBytes: 15,
      responseBytes: 30,
    });
  });

  it("bounds samples and calculates p95 from the retained window", () => {
    const monitor = createPerformanceMonitor({ maxSamples: 3 });
    [10, 20, 30, 40].forEach((durationMs) => monitor.record({ category: "audio", outcome: "success", durationMs }));
    expect(monitor.getSummary("audio")).toMatchObject({ samples: 3, maxDurationMs: 40, p95DurationMs: 40 });
  });

  it("rejects invalid measurements and clears aggregates", () => {
    const monitor = createPerformanceMonitor();
    expect(() => monitor.record({ category: "backend", outcome: "success", durationMs: -1 })).toThrow();
    monitor.record({ category: "render", outcome: "success", durationMs: 16 });
    monitor.clear();
    expect(monitor.getSummary("render").samples).toBe(0);
  });
});
