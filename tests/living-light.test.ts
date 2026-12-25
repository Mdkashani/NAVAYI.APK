import { describe, expect, it } from "vitest";
import { BASE_INTENSITY, computeLivingLight, smoothIntensity } from "../lib/house/living-light";

describe("living light contract", () => {
  it("is off when not playing", () => {
    expect(computeLivingLight({ playing: false, sample: { level: 1, at: 0 }, now: 0 })).toEqual({ mode: "off", intensity: 0 });
  });
  it("is unavailable (static, not cycling) without a real sample", () => {
    expect(computeLivingLight({ playing: true, sample: null, now: 0 })).toEqual({ mode: "unavailable", intensity: BASE_INTENSITY });
  });
  it("treats a stale sample as unavailable", () => {
    expect(computeLivingLight({ playing: true, sample: { level: 1, at: 0 }, now: 2000 }).mode).toBe("unavailable");
  });
  it("maps a fresh level and clamps bad values", () => {
    expect(computeLivingLight({ playing: true, sample: { level: 1, at: 100 }, now: 120 }).intensity).toBe(1);
    expect(computeLivingLight({ playing: true, sample: { level: 9, at: 100 }, now: 120 }).intensity).toBe(1);
    expect(computeLivingLight({ playing: true, sample: { level: NaN, at: 100 }, now: 120 }).intensity).toBe(BASE_INTENSITY);
  });
  it("smooths toward the target", () => {
    const v = smoothIntensity(0, 1, 120);
    expect(v).toBeGreaterThan(0.5);
    expect(v).toBeLessThan(1);
  });
});
