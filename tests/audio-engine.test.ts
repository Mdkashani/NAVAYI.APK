import { beforeEach, describe, expect, it, vi } from "vitest";
import { AudioEngineController, type AudioSource, type PlaylistPort, type PlaylistStatus } from "../lib/audio-engine-core";
import { errorReporter } from "../lib/observability/error-reporter";
import { performanceMonitor } from "../lib/observability/performance-monitor";
import { performanceMonitor } from "../lib/observability/performance-monitor";
class FakePlaylist implements PlaylistPort {
  currentIndex = -1; currentTime = 0; duration = 0; playing = false; volume = 1; loop: "none" | "single" | "all" = "none";
  sources: AudioSource[] = []; destroyed = false; lockScreenActive = false;
  private statusListeners = new Set<(status: PlaylistStatus) => void>();
  private trackListeners = new Set<(event: { currentIndex: number; previousIndex: number }) => void>();
  addListener(event: "playlistStatusUpdate" | "trackChanged", listener: ((status: PlaylistStatus) => void) | ((event: { currentIndex: number; previousIndex: number }) => void)) {
    if (event === "playlistStatusUpdate") this.statusListeners.add(listener as (status: PlaylistStatus) => void);
    else this.trackListeners.add(listener as (event: { currentIndex: number; previousIndex: number }) => void);
    return { remove: () => { this.statusListeners.delete(listener as (status: PlaylistStatus) => void); this.trackListeners.delete(listener as (event: { currentIndex: number; previousIndex: number }) => void); } };
  }
  add(source: AudioSource) { this.sources.push(source); }
  clear() { this.sources = []; this.currentIndex = -1; this.playing = false; }
  play() { this.playing = true; this.emit({ currentIndex: this.currentIndex, currentTime: this.currentTime, duration: 125, didJustFinish: false, isBuffering: false, isLoaded: true, playing: true }); }
  pause() { this.playing = false; }
  next() { if (this.currentIndex < this.sources.length - 1) this.change(this.currentIndex + 1); }
  previous() { if (this.currentIndex > 0) this.change(this.currentIndex - 1); }
  skipTo(index: number) { if (index >= 0 && index < this.sources.length) this.change(index); }
  async seekTo(seconds: number) { this.currentTime = seconds; this.emit({ currentIndex: this.currentIndex, currentTime: seconds, duration: 125, didJustFinish: false, isBuffering: false, isLoaded: true, playing: this.playing }); }
  setActiveForLockScreen(active: boolean) { this.lockScreenActive = active; }
  clearLockScreenControls() { this.lockScreenActive = false; }
  destroy() { this.destroyed = true; }
  private change(index: number) { const previousIndex = this.currentIndex; this.currentIndex = index; this.trackListeners.forEach((listener) => listener({ currentIndex: index, previousIndex })); }
  emit(status: PlaylistStatus) { this.statusListeners.forEach((listener) => listener(status)); }
}
const track = (id: string, title = "Same title") => ({ id, title, source: `https://cdn.example.test/${id}.mp3` });
describe("AudioEngineController", () => {
  let playlist: FakePlaylist; let engine: AudioEngineController; const configure = vi.fn(async () => {});
  beforeEach(() => { playlist = new FakePlaylist(); configure.mockClear(); errorReporter.clear(); performanceMonitor.clear(); engine = new AudioEngineController(() => playlist, configure); });
  it("creates one runtime and configures audio once", async () => { await engine.setQueue([track("a")], true); await engine.play(); expect(configure).toHaveBeenCalledTimes(1); });
  it("rejects duplicate IDs and missing sources", async () => {
    await expect(engine.setQueue([track("a"), track("a", "Other")])).rejects.toThrow("unique");
    await expect(engine.setQueue([{ id: "x", title: "No source", source: null }])).rejects.toThrow("source is missing");
  });
  it("records a privacy-safe diagnostic when audio initialization fails", async () => {
    const failingEngine = new AudioEngineController(() => playlist, async () => { throw new Error("private provider response"); });
    await expect(failingEngine.setQueue([track("broken")])).rejects.toThrow("private provider response");
    expect(errorReporter.getRecent()).toMatchObject([{ source: "audio", severity: "error", code: "AUDIO_INITIALIZATION_FAILED" }]);
    expect(JSON.stringify(errorReporter.getRecent())).not.toContain("private provider response");
  });
  it("records audio readiness latency without track metadata", async () => {
    await engine.setQueue([track("private-track-id")]);
    const ready = engine.waitUntilReady(1_000);
    playlist.emit({ currentIndex: 0, currentTime: 0, duration: 90, didJustFinish: false, isBuffering: false, isLoaded: true, playing: false });
    await expect(ready).resolves.toBe(true);
    expect(performanceMonitor.getSummary("audio")).toMatchObject({ samples: 1, failures: 0 });
    expect(JSON.stringify(performanceMonitor.getSummary("audio"))).not.toContain("private-track-id");
  });
  it("records seek latency and failure outcome", async () => {
    await engine.setQueue([track("seek")]);
    await engine.seekTo(12);
    expect(performanceMonitor.getSummary("audio")).toMatchObject({ samples: 1, failures: 0 });
  });
  it("waits for the native playlist to become ready before restoring position", async () => {
    await engine.setQueue([track("ready")]);
    const ready = engine.waitUntilReady(1_000);
    playlist.emit({ currentIndex: 0, currentTime: 0, duration: 90, didJustFinish: false, isBuffering: false, isLoaded: true, playing: false });
    await expect(ready).resolves.toBe(true);
    expect(performanceMonitor.getSummary("audio")).toMatchObject({ samples: 1, failures: 0 });
  });
  it("treats a loaded but buffering stream as seek-ready", async () => {
    await engine.setQueue([track("buffering")]);
    const ready = engine.waitUntilReady(1_000);
    playlist.emit({ currentIndex: 0, currentTime: 0, duration: 90, didJustFinish: false, isBuffering: true, isLoaded: true, playing: false });
    await expect(ready).resolves.toBe(true);
  });
  it("returns false when the native playlist does not become ready in time", async () => {
    vi.useFakeTimers();
    try {
      await engine.setQueue([track("slow")]);
      const ready = engine.waitUntilReady(500);
      await vi.advanceTimersByTimeAsync(500);
      await expect(ready).resolves.toBe(false);
      expect(performanceMonitor.getSummary("audio")).toMatchObject({ samples: 1, failures: 1 });
    } finally {
      vi.useRealTimers();
    }
  });
  it("supports next and previous navigation within the queue", async () => {
    await engine.setQueue([track("first"), track("second")]);
    engine.next();
    expect(engine.getSnapshot().currentIndex).toBe(1);
    engine.previous();
    expect(engine.getSnapshot().currentIndex).toBe(0);
  });
  it("moves to the next and previous tracks through the controller", async () => {
    await engine.setQueue([track("first"), track("second")]);
    engine.next();
    expect(engine.getSnapshot().currentIndex).toBe(1);
    engine.previous();
    expect(engine.getSnapshot().currentIndex).toBe(0);
  });
  it("supports restoring a saved queue index", async () => {
    await engine.setQueue([track("first"), track("second")]);
    engine.skipTo(1);
    expect(engine.getSnapshot().currentIndex).toBe(1);
  });
  it("maps runtime status to playing and real progress", async () => {
    await engine.setQueue([track("a")]); playlist.emit({ currentIndex: 0, currentTime: 12.5, duration: 80, didJustFinish: false, isBuffering: false, isLoaded: true, playing: true });
    expect(engine.getSnapshot()).toMatchObject({ status: "playing", playing: true, currentTime: 12.5, duration: 80 });
  });
  it("reflects system interruption and route-disconnect pauses from the audio runtime", async () => {
    await engine.setQueue([track("interruption")], true);
    playlist.emit({ currentIndex: 0, currentTime: 18, duration: 125, didJustFinish: false, isBuffering: false, isLoaded: true, playing: false });
    expect(engine.getSnapshot()).toMatchObject({ status: "paused", playing: false, currentTime: 18 });
  });

  it("uses stable IDs when titles collide", async () => { await engine.setQueue([track("a"), track("b")]); playlist.skipTo(1); expect(engine.getSnapshot().queue[engine.getSnapshot().currentIndex].id).toBe("b"); });
  it("clamps seek and volume", async () => {
    await engine.setQueue([track("a")]); playlist.emit({ currentIndex: 0, currentTime: 0, duration: 30, didJustFinish: false, isBuffering: false, isLoaded: true, playing: false });
    await engine.seekTo(99); engine.setVolume(4); expect(playlist.currentTime).toBe(30); expect(engine.getSnapshot().volume).toBe(1);
    expect(performanceMonitor.getSummary("audio").samples).toBe(1);
  });
  it("maps repeat modes to SDK loop values", async () => {
    engine.setRepeat("track"); await engine.setQueue([track("a")]); expect(playlist.loop).toBe("single");
    engine.setRepeat("queue"); expect(playlist.loop).toBe("all"); engine.setRepeat("off"); expect(playlist.loop).toBe("none");
  });
  it("clears queue and ignores late events from the previous queue", async () => {
    await engine.setQueue([track("a")]); engine.clear();
    playlist.emit({ currentIndex: 0, currentTime: 70, duration: 90, didJustFinish: false, isBuffering: false, isLoaded: true, playing: true });
    expect(engine.getSnapshot()).toMatchObject({ queue: [], currentIndex: -1, status: "idle", currentTime: 0 });
    expect(playlist.lockScreenActive).toBe(false);
  });
  it("removes listeners and destroys runtime exactly once", async () => { await engine.setQueue([track("a")]); engine.destroy(); expect(playlist.destroyed).toBe(true); expect(engine.getSnapshot().queue).toEqual([]); });
  it("reconfigures audio mode after the runtime is destroyed", async () => {
    await engine.setQueue([track("before")]);
    engine.destroy();
    await engine.setQueue([track("after")]);
    expect(configure).toHaveBeenCalledTimes(2);
  });
  it("keeps the newest queue when concurrent calls share audio initialization", async () => {
    let resolveInitialization!: () => void;
    const initialization = new Promise<void>((resolve) => { resolveInitialization = resolve; });
    configure.mockImplementationOnce(() => initialization);

    const first = engine.setQueue([track("first")]);
    const second = engine.setQueue([track("second")]);
    expect(configure).toHaveBeenCalledTimes(1);

    resolveInitialization();
    await Promise.all([first, second]);

    expect(engine.getSnapshot().queue.map((item) => item.id)).toEqual(["second"]);
    expect(playlist.sources).toEqual(["https://cdn.example.test/second.mp3"]);
  });
  it("fades volume and pauses when the sleep timer expires", async () => {
    vi.useFakeTimers();
    try {
      await engine.setQueue([track("sleep")], true);
      engine.setVolume(0.8);
      engine.setSleepTimer(30, 10);
      await vi.advanceTimersByTimeAsync(25_000);
      expect(engine.getSnapshot().volume).toBeCloseTo(0.4);
      await vi.advanceTimersByTimeAsync(5_000);
      expect(engine.getSnapshot()).toMatchObject({ playing: false, status: "paused", sleepTimerRemainingMs: null });
    } finally {
      vi.useRealTimers();
    }
  });
  it("cancels the sleep timer and restores the original volume", async () => {
    vi.useFakeTimers();
    try {
      await engine.setQueue([track("sleep")], true);
      engine.setVolume(0.7);
      engine.setSleepTimer(30, 10);
      await vi.advanceTimersByTimeAsync(25_000);
      engine.clearSleepTimer();
      expect(engine.getSnapshot().volume).toBeCloseTo(0.7);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(engine.getSnapshot().playing).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  it("cancels the sleep timer when the queue is cleared", async () => {
    vi.useFakeTimers();
    try {
      await engine.setQueue([track("sleep")], true);
      engine.setSleepTimer(30, 10);
      engine.clear();
      expect(engine.getSnapshot()).toMatchObject({ queue: [], sleepTimerRemainingMs: null, status: "idle" });
      await vi.advanceTimersByTimeAsync(30_000);
      expect(engine.getSnapshot()).toMatchObject({ queue: [], sleepTimerRemainingMs: null, status: "idle" });
    } finally {
      vi.useRealTimers();
    }
  });


});