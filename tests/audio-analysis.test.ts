import { describe, expect, it } from "vitest";
import { analyzePcmWindow, buildAnalysisTimeline } from "../lib/audio-analysis.mjs";

function sine(frequency: number, sampleRate = 22050, length = 4096) {
  return Float32Array.from({ length }, (_, index) => 0.5 * Math.sin((2 * Math.PI * frequency * index) / sampleRate));
}

describe("offline audio analysis", () => {
  it("keeps silence at zero energy without inventing transients", () => {
    const point = analyzePcmWindow(new Float32Array(4096), 22050, 0);
    expect(point.rms).toBe(0);
    expect(point.low + point.mid + point.high).toBe(0);
    expect(point.transient).toBe(0);
  });

  it("separates low and high frequency energy into the intended bands", () => {
    const low = analyzePcmWindow(sine(110), 22050, 0);
    const high = analyzePcmWindow(sine(6000), 22050, 0);
    expect(low.low).toBeGreaterThan(low.mid);
    expect(low.low).toBeGreaterThan(low.high);
    expect(high.high).toBeGreaterThan(high.low);
    expect(high.high).toBeGreaterThan(high.mid);
  });

  it("builds ordered playback-time points at a fixed window interval", () => {
    const samples = new Float32Array(4096 * 3);
    const timeline = buildAnalysisTimeline(samples, 22050, 4096);
    expect(timeline).toHaveLength(3);
    expect(timeline.map((point) => point.timeSeconds)).toEqual([0, 4096 / 22050, (4096 * 2) / 22050]);
  });
});
