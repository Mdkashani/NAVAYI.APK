import { describe, expect, it } from "vitest";
import { meetsMinimumTouchTarget, contrastRatio, hitSlopForTarget } from "../lib/accessibility/metrics";
import { COLORS } from "../constants/navayi";

describe("accessibility metrics", () => {
  it("uses the Android 48dp minimum in both dimensions", () => {
    expect(meetsMinimumTouchTarget(48, 48)).toBe(true);
    expect(meetsMinimumTouchTarget(48, 40)).toBe(false);
    expect(meetsMinimumTouchTarget(40, 48)).toBe(false);
  });

  it("calculates invisible hit slop without changing visual control size", () => {
    expect(hitSlopForTarget(34, 34)).toBe(7);
    expect(hitSlopForTarget(42, 42)).toBe(3);
    expect(hitSlopForTarget(48, 48)).toBe(0);
    expect(hitSlopForTarget(60, 60)).toBe(0);
  });

  it("rejects invalid touch-target dimensions", () => {
    expect(meetsMinimumTouchTarget(0, 48)).toBe(false);
    expect(meetsMinimumTouchTarget(Number.NaN, 48)).toBe(false);
  });

  it("meets WCAG AA normal-text contrast for the NAVAYI dark-surface palette", () => {
    const foregrounds = [COLORS.text, COLORS.textStrong, COLORS.muted, COLORS.dim, COLORS.primary, COLORS.gold, COLORS.lavender, COLORS.blue, COLORS.warm, COLORS.danger];
    for (const foreground of foregrounds) {
      expect(contrastRatio(foreground, COLORS.ink)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(foreground, COLORS.navy)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("rejects malformed color values", () => {
    expect(() => contrastRatio("red", "#000000")).toThrow();
  });
});
