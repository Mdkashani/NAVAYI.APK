import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCameraTransition } from "../components/navayi/camera-transition";

describe("camera transition", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("navigates once after the duration", () => {
    const navigate = vi.fn();
    const t = createCameraTransition({ durationMs: 700 });
    expect(t.start(navigate)).toBe(true);
    vi.advanceTimersByTime(699);
    expect(navigate).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(t.isRunning()).toBe(false);
  });

  it("ignores rapid repeated taps while running", () => {
    const navigate = vi.fn();
    const t = createCameraTransition({ durationMs: 700 });
    expect(t.start(navigate)).toBe(true);
    expect(t.start(navigate)).toBe(false);
    expect(t.start(navigate)).toBe(false);
    vi.advanceTimersByTime(1000);
    expect(navigate).toHaveBeenCalledTimes(1);
  });

  it("does not navigate if cancelled (unmount during transition)", () => {
    const navigate = vi.fn();
    const onCancel = vi.fn();
    const t = createCameraTransition({ durationMs: 700, onCancel });
    t.start(navigate);
    vi.advanceTimersByTime(300);
    t.cancel();
    vi.advanceTimersByTime(1000);
    expect(navigate).not.toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(t.isRunning()).toBe(false);
  });

  it("can run again after finishing or cancelling", () => {
    const navigate = vi.fn();
    const t = createCameraTransition({ durationMs: 100 });
    t.start(navigate);
    vi.advanceTimersByTime(100);
    expect(t.start(navigate)).toBe(true);
    t.cancel();
    expect(t.start(navigate)).toBe(true);
    vi.advanceTimersByTime(100);
    expect(navigate).toHaveBeenCalledTimes(2);
  });
});
