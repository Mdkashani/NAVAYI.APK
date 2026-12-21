/**
 * Camera transition controller (pure logic, no React Native imports so it can be unit-tested).
 * PROTOTYPE: the visual treatment is a dark veil; the final camera move is not built yet.
 * Guarantees: while a transition is running further requests are ignored,
 * and cancel() (call on unmount) prevents a late navigation.
 */
export type CameraTransitionOptions = {
  durationMs: number;
  onStart?: () => void;
  onFinish?: () => void;
  onCancel?: () => void;
};

export function createCameraTransition(options: CameraTransitionOptions) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running = false;

  return {
    isRunning: () => running,
    /** Returns false (and does nothing) if a transition is already running. */
    start(navigate: () => void): boolean {
      if (running) return false;
      running = true;
      options.onStart?.();
      timer = setTimeout(() => {
        timer = null;
        running = false;
        navigate();
        options.onFinish?.();
      }, options.durationMs);
      return true;
    },
    cancel() {
      if (timer) clearTimeout(timer);
      timer = null;
      if (running) {
        running = false;
        options.onCancel?.();
      }
    },
  };
}
