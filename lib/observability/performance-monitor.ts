export type PerformanceCategory = "backend" | "audio" | "render" | "tts";
export type PerformanceOutcome = "success" | "failure";
export type PerformanceMeasurement = {
  category: PerformanceCategory;
  outcome: PerformanceOutcome;
  durationMs: number;
  requestBytes?: number;
  responseBytes?: number;
};
export type PerformanceSummary = {
  samples: number;
  failures: number;
  averageDurationMs: number;
  maxDurationMs: number;
  p95DurationMs: number;
  requestBytes: number;
  responseBytes: number;
};

export function createPerformanceMonitor(options: { maxSamples?: number } = {}) {
  const maxSamples = Math.max(1, Math.floor(options.maxSamples ?? 200));
  const samples: Array<Required<PerformanceMeasurement>> = [];

  function record(measurement: PerformanceMeasurement): void {
    if (!["backend", "audio", "render", "tts"].includes(measurement.category)) throw new TypeError("Invalid performance category.");
    if (!["success", "failure"].includes(measurement.outcome)) throw new TypeError("Invalid performance outcome.");
    const requestBytes = measurement.requestBytes ?? 0;
    const responseBytes = measurement.responseBytes ?? 0;
    if (!Number.isFinite(measurement.durationMs) || measurement.durationMs < 0 ||
      !Number.isFinite(requestBytes) || requestBytes < 0 || !Number.isFinite(responseBytes) || responseBytes < 0) {
      throw new TypeError("Performance measurements must be finite and non-negative.");
    }
    samples.push({ ...measurement, requestBytes, responseBytes });
    if (samples.length > maxSamples) samples.splice(0, samples.length - maxSamples);
  }

  function getSummary(category: PerformanceCategory): PerformanceSummary {
    const selected = samples.filter((sample) => sample.category === category);
    const durations = selected.map((sample) => sample.durationMs).sort((a, b) => a - b);
    const totalDuration = durations.reduce((sum, value) => sum + value, 0);
    const percentileIndex = durations.length ? Math.max(0, Math.ceil(durations.length * 0.95) - 1) : 0;
    return {
      samples: selected.length,
      failures: selected.filter((sample) => sample.outcome === "failure").length,
      averageDurationMs: selected.length ? totalDuration / selected.length : 0,
      maxDurationMs: durations.length ? durations[durations.length - 1] : 0,
      p95DurationMs: durations.length ? durations[percentileIndex] : 0,
      requestBytes: selected.reduce((sum, sample) => sum + sample.requestBytes, 0),
      responseBytes: selected.reduce((sum, sample) => sum + sample.responseBytes, 0),
    };
  }

  return {
    record,
    getSummary,
    clear(): void { samples.length = 0; },
  };
}

export const performanceMonitor = createPerformanceMonitor();
