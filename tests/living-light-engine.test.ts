import { describe, expect, it } from "vitest";
import { getAnalysisFrameAtTime, LivingLightEngine } from "../lib/living-light-engine";

describe("LivingLightEngine", () => {
  it("keeps stained-glass base color calm during silence", () => {
    const engine = new LivingLightEngine("#42C6C3");
    const state = engine.process({ rms: 0.001, low: 0, mid: 0, high: 0, transient: 0 }, 0, 1000);
    expect(state.isSilent).toBe(true);
    expect(state.pulse).toBe(0);
    expect(state.intensity).toBeCloseTo(0.12, 1);
    expect(state.color).toBe("#42C6C3");
  });

  it("maps frequency bands to distinct light colors", () => {
    const lowEngine = new LivingLightEngine("#42C6C3");
    const highEngine = new LivingLightEngine("#42C6C3");
    let low = lowEngine.getSnapshot();
    let high = highEngine.getSnapshot();
    for (let i = 0; i < 12; i++) {
      low = lowEngine.process({ rms: 0.35, low: 0.9, mid: 0.1, high: 0.05, transient: 0.1 }, 0, 100);
      high = highEngine.process({ rms: 0.35, low: 0.05, mid: 0.1, high: 0.9, transient: 0.8 }, 0, 100);
    }
    expect(low.color).not.toBe(high.color);
    expect(high.pulse).toBeGreaterThan(low.pulse);
  });

  it("smooths intensity and applies timer dimming as a separate signal", () => {
    const engine = new LivingLightEngine("#42C6C3");
    const frame = { rms: 0.5, low: 0.4, mid: 0.4, high: 0.2, transient: 0.1 };
    const first = engine.process(frame, 0, 16);
    let settled = first;
    for (let i = 0; i < 20; i++) settled = engine.process(frame, 0, 100);
    const dimmed = engine.process(frame, 0.8, 100);
    expect(settled.intensity).toBeGreaterThan(first.intensity);
    expect(dimmed.intensity).toBeLessThan(settled.intensity);
  });

  it("clamps malformed audio and timer inputs to safe output", () => {
    const engine = new LivingLightEngine("#42C6C3");
    const state = engine.process({ rms: Number.NaN, low: 10, mid: -5, high: 3, transient: 4 }, 2, 100);
    expect(state.intensity).toBeGreaterThanOrEqual(0);
    expect(state.intensity).toBeLessThanOrEqual(1);
    expect(state.pulse).toBeGreaterThanOrEqual(0);
    expect(state.pulse).toBeLessThanOrEqual(1);
  });
  it("interpolates precomputed analysis frames at the current playback time", async () => {
    const timeline = [
      { timeSeconds: 0, rms: 0.1, low: 0.8, mid: 0.1, high: 0.1, transient: 0 },
      { timeSeconds: 10, rms: 0.5, low: 0.1, mid: 0.2, high: 0.9, transient: 0.8 },
    ];
    const frame = getAnalysisFrameAtTime(timeline, 5);
    expect(frame?.rms).toBeCloseTo(0.3);
    expect(frame?.low).toBeCloseTo(0.45);
    expect(frame?.mid).toBeCloseTo(0.15);
    expect(frame?.high).toBeCloseTo(0.5);
    expect(frame?.transient).toBeCloseTo(0.4);
    expect(getAnalysisFrameAtTime([], 5)).toBeNull();
  });

});
