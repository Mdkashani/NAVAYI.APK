import { errorReporter } from "./observability/error-reporter";

export type AudioSource = string | number | null | { uri: string; headers?: Record<string, string>; name?: string };
export type RepeatMode = "off" | "track" | "queue";
export type AudioAnalysisPoint = { timeSeconds: number; rms: number; low: number; mid: number; high: number; transient: number };
export type AudioTrack = { id: string; title: string; artist?: string; albumTitle?: string; artworkUrl?: string; source: AudioSource; analysisTimeline?: AudioAnalysisPoint[] };
export type EngineStatus = "idle" | "loading" | "buffering" | "playing" | "paused" | "ended" | "error";
export type PlaylistStatus = { currentIndex: number; currentTime: number; duration: number; didJustFinish: boolean; isBuffering: boolean; isLoaded: boolean; playing: boolean };
export type PlaylistPort = {
  currentIndex: number; currentTime: number; duration: number; playing: boolean; volume: number; loop: "none" | "single" | "all";
  addListener(event: "playlistStatusUpdate", listener: (status: PlaylistStatus) => void): { remove(): void };
  addListener(event: "trackChanged", listener: (event: { currentIndex: number; previousIndex: number }) => void): { remove(): void };
  add(source: AudioSource): void; clear(): void; play(): void; pause(): void; next(): void; previous(): void; skipTo(index: number): void;
  seekTo(seconds: number): Promise<void>;
  setActiveForLockScreen(active: boolean, metadata?: { title?: string; artist?: string; albumTitle?: string; artworkUrl?: string }): void;
  clearLockScreenControls(): void; destroy(): void;
};
export type EngineSnapshot = { queue: AudioTrack[]; currentIndex: number; status: EngineStatus; playing: boolean; currentTime: number; duration: number; volume: number; repeat: RepeatMode; error: string | null; sleepTimerRemainingMs: number | null; sleepTimerFadeDurationMs: number };
type PlaylistFactory = () => PlaylistPort;
type AudioModeSetter = () => Promise<void>;
const EMPTY: EngineSnapshot = { queue: [], currentIndex: -1, status: "idle", playing: false, currentTime: 0, duration: 0, volume: 1, repeat: "off", error: null, sleepTimerRemainingMs: null, sleepTimerFadeDurationMs: 0 };

export class AudioEngineController {
  private playlist: PlaylistPort | null = null;
  private subscriptions: Array<{ remove(): void }> = [];
  private listeners = new Set<() => void>();
  private snapshot: EngineSnapshot = EMPTY;
  private audioModeReady = false;
  private audioModePromise: Promise<void> | null = null;
  private generation = 0;
  private sleepTimerHandle: ReturnType<typeof setInterval> | null = null;
  private sleepTimerEndAt = 0;
  private sleepTimerFadeMs = 0;
  private sleepTimerOriginalVolume = 1;
  constructor(private readonly createPlaylist: PlaylistFactory, private readonly configureAudioMode: AudioModeSetter) {}
  getSnapshot = (): EngineSnapshot => this.snapshot;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener); };
  private publish(patch: Partial<EngineSnapshot>) { this.snapshot = { ...this.snapshot, ...patch }; this.listeners.forEach((listener) => listener()); }
  private removePlaylistListeners() { this.subscriptions.forEach((subscription) => subscription.remove()); this.subscriptions = []; }
  private ensurePlaylist(): PlaylistPort {
    if (this.playlist) return this.playlist;
    const playlist = this.createPlaylist();
    playlist.loop = this.snapshot.repeat === "track" ? "single" : this.snapshot.repeat === "queue" ? "all" : "none";
    playlist.volume = this.snapshot.volume;
    this.playlist = playlist;
    return playlist;
  }
  private bindPlaylistListeners(generation: number) {
    if (!this.playlist) return;
    this.removePlaylistListeners();
    this.subscriptions = [
      this.playlist.addListener("playlistStatusUpdate", (status) => {
        if (generation === this.generation) this.onStatus(status);
      }),
      this.playlist.addListener("trackChanged", ({ currentIndex }) => {
        if (generation !== this.generation || currentIndex < 0 || currentIndex >= this.snapshot.queue.length) return;
        this.publish({ currentIndex, currentTime: 0, duration: 0, error: null });
        this.activateLockScreenFor(this.snapshot.queue[currentIndex]);
      }),
    ];
  }
  private ensureAudioMode(): Promise<void> {
    if (this.audioModeReady) return Promise.resolve();
    if (!this.audioModePromise) {
      this.audioModePromise = this.configureAudioMode().then(() => {
        this.audioModeReady = true;
      }).catch((error: unknown) => {
        this.audioModePromise = null;
        throw error;
      });
    }
    return this.audioModePromise;
  }
  private activateLockScreenFor(track?: AudioTrack) {
    if (!this.playlist || !track) return;
    this.playlist.setActiveForLockScreen(true, { title: track.title, artist: track.artist, albumTitle: track.albumTitle, artworkUrl: track.artworkUrl });
  }
  private onStatus(status: PlaylistStatus) {
    const currentIndex = status.currentIndex >= 0 && status.currentIndex < this.snapshot.queue.length ? status.currentIndex : this.snapshot.currentIndex;
    const mapped: EngineStatus = status.isBuffering ? "buffering" : !status.isLoaded ? "loading" : status.didJustFinish && !status.playing ? "ended" : status.playing ? "playing" : "paused";
    this.publish({ currentIndex, currentTime: Math.max(0, status.currentTime || 0), duration: Math.max(0, status.duration || 0), playing: status.playing, status: mapped, error: null });
  }
  async setQueue(queue: AudioTrack[], autoplay = false): Promise<void> {
    const ids = new Set<string>();
    for (const track of queue) {
      if (!track.id || ids.has(track.id)) throw new Error("Audio queue requires unique, non-empty track IDs.");
      if (track.source == null || track.source === "") throw new Error(`Audio source is missing for track: ${track.id}`);
      ids.add(track.id);
    }
    const generation = ++this.generation;
    try {
      await this.ensureAudioMode();
      if (generation !== this.generation) return;
      const playlist = this.ensurePlaylist();
      this.removePlaylistListeners();
      playlist.pause(); playlist.clear();
      queue.forEach((track) => playlist.add(track.source));
      this.publish({ queue: [...queue], currentIndex: queue.length ? 0 : -1, status: queue.length ? "loading" : "idle", playing: false, currentTime: 0, duration: 0, error: null });
      if (!queue.length) { playlist.clearLockScreenControls(); return; }
      this.bindPlaylistListeners(generation);
      playlist.skipTo(0); this.activateLockScreenFor(queue[0]);
      if (autoplay && generation === this.generation) playlist.play();
    } catch (error) {
      if (generation !== this.generation) return;
      this.publish({ status: "error", playing: false, error: error instanceof Error ? error.message : "Audio initialization failed." });
      errorReporter.record({ source: "audio", severity: "error", code: "AUDIO_INITIALIZATION_FAILED" });
      throw error;
    }
  }
  async play(): Promise<void> {
    if (!this.snapshot.queue.length) return;
    try { await this.ensureAudioMode(); const playlist = this.ensurePlaylist(); this.activateLockScreenFor(this.snapshot.queue[this.snapshot.currentIndex]); playlist.play(); }
    catch (error) {
      this.publish({ status: "error", playing: false, error: error instanceof Error ? error.message : "Audio playback failed." });
      errorReporter.record({ source: "audio", severity: "error", code: "AUDIO_PLAYBACK_FAILED" });
      throw error;
    }
  }
  pause(): void { this.playlist?.pause(); this.publish({ playing: false, status: this.snapshot.queue.length ? "paused" : "idle" }); }
  toggle(): Promise<void> { return this.snapshot.playing ? Promise.resolve(this.pause()) : this.play(); }
  skipTo(index: number): void {
    if (!this.playlist || !Number.isInteger(index) || index < 0 || index >= this.snapshot.queue.length) return;
    this.playlist.skipTo(index);
  }
  waitUntilReady(timeoutMs = 10_000): Promise<boolean> {
    if (this.snapshot.status === "error") return Promise.resolve(false);
    if (this.snapshot.status === "paused" || this.snapshot.status === "playing" || this.snapshot.status === "ended") return Promise.resolve(true);
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      let timeout: ReturnType<typeof setTimeout> | null = null;
      let unsubscribe: (() => void) | null = null;
      const finish = (ready: boolean) => {
        if (settled) return;
        settled = true;
        if (timeout) clearTimeout(timeout);
        unsubscribe?.();
        resolve(ready);
      };
      unsubscribe = this.subscribe(() => {
        if (this.snapshot.status === "error") finish(false);
        else if (this.snapshot.status === "paused" || this.snapshot.status === "playing" || this.snapshot.status === "ended") finish(true);
      });
      timeout = setTimeout(() => finish(false), timeoutMs);
      if (this.snapshot.status === "error") finish(false);
      else if (this.snapshot.status === "paused" || this.snapshot.status === "playing" || this.snapshot.status === "ended") finish(true);
    });
  }
  next(): void { this.playlist?.next(); }
  previous(): void { this.playlist?.previous(); }
  skipTo(index: number): void {
    if (!this.playlist || !Number.isInteger(index) || index < 0 || index >= this.snapshot.queue.length) return;
    this.playlist.skipTo(index);
    this.publish({ currentIndex: index, currentTime: 0, duration: 0, error: null });
    this.activateLockScreenFor(this.snapshot.queue[index]);
  }
  waitUntilReady(timeoutMs = 8_000): Promise<boolean> {
    const isReady = () => {
      const status = this.snapshot.status;
      return this.snapshot.currentIndex >= 0 && (status === "playing" || status === "paused" || status === "buffering");
    };
    if (isReady()) return Promise.resolve(true);
    if (this.snapshot.status === "error" || !this.snapshot.queue.length) return Promise.resolve(false);
    return new Promise((resolve) => {
      let settled = false;
      const finish = (ready: boolean) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);
        unsubscribe();
        resolve(ready);
      };
      const unsubscribe = this.subscribe(() => {
        if (isReady()) finish(true);
        else if (this.snapshot.status === "error" || !this.snapshot.queue.length) finish(false);
      });
      const timeout = setTimeout(() => finish(isReady()), Math.max(0, timeoutMs));
      if (isReady()) finish(true);
    });
  }
  async seekTo(seconds: number): Promise<void> {
    if (!this.playlist || !Number.isFinite(seconds)) return;
    const upperBound = this.snapshot.duration > 0 ? this.snapshot.duration : Math.max(0, seconds);
    await this.playlist.seekTo(Math.min(Math.max(0, seconds), upperBound));
  }
  setVolume(volume: number): void {
    if (!Number.isFinite(volume)) return;
    const safeVolume = Math.min(1, Math.max(0, volume));
    if (this.sleepTimerHandle) this.sleepTimerOriginalVolume = safeVolume;
    if (this.playlist) this.playlist.volume = safeVolume;
    this.publish({ volume: safeVolume });
  }
  setSleepTimer(durationSeconds: number, fadeOutSeconds = 10): void {
    if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) throw new Error("Sleep timer duration must be greater than zero.");
    if (!Number.isFinite(fadeOutSeconds) || fadeOutSeconds < 0) throw new Error("Sleep timer fade duration cannot be negative.");
    this.clearSleepTimer();
    const durationMs = Math.floor(durationSeconds * 1000);
    this.sleepTimerEndAt = Date.now() + durationMs;
    this.sleepTimerFadeMs = Math.min(durationMs, Math.floor(fadeOutSeconds * 1000));
    this.sleepTimerOriginalVolume = this.snapshot.volume;
    this.publish({ sleepTimerRemainingMs: durationMs, sleepTimerFadeDurationMs: this.sleepTimerFadeMs });
    this.sleepTimerHandle = setInterval(() => {
      const remaining = Math.max(0, this.sleepTimerEndAt - Date.now());
      if (this.sleepTimerFadeMs > 0 && remaining <= this.sleepTimerFadeMs) {
        const fadeProgress = 1 - remaining / this.sleepTimerFadeMs;
        const volume = this.sleepTimerOriginalVolume * (1 - fadeProgress);
        if (this.playlist) this.playlist.volume = volume;
        this.publish({ volume, sleepTimerRemainingMs: remaining });
      } else {
        this.publish({ sleepTimerRemainingMs: remaining });
      }
      if (remaining === 0) {
        if (this.sleepTimerHandle) clearInterval(this.sleepTimerHandle);
        this.sleepTimerHandle = null;
        this.playlist?.pause();
        if (this.playlist) this.playlist.volume = this.sleepTimerOriginalVolume;
        this.publish({ volume: this.sleepTimerOriginalVolume, playing: false, status: this.snapshot.queue.length ? "paused" : "idle", sleepTimerRemainingMs: null, sleepTimerFadeDurationMs: 0 });
      }
    }, 1000);
  }
  clearSleepTimer(): void {
    if (!this.sleepTimerHandle) return;
    clearInterval(this.sleepTimerHandle);
    this.sleepTimerHandle = null;
    if (this.playlist) this.playlist.volume = this.sleepTimerOriginalVolume;
    this.publish({ volume: this.sleepTimerOriginalVolume, sleepTimerRemainingMs: null, sleepTimerFadeDurationMs: 0 });
  }
  setRepeat(mode: RepeatMode): void {
    if (this.playlist) this.playlist.loop = mode === "track" ? "single" : mode === "queue" ? "all" : "none";
    this.publish({ repeat: mode });
  }
  clear(): void {
    this.clearSleepTimer();
    this.generation += 1; this.removePlaylistListeners(); this.playlist?.pause(); this.playlist?.clear(); this.playlist?.clearLockScreenControls();
    this.publish({ ...EMPTY, repeat: this.snapshot.repeat, volume: this.snapshot.volume });
  }
  destroy(): void {
    this.clearSleepTimer();
    this.generation += 1; this.removePlaylistListeners();
    if (this.playlist) { this.playlist.clearLockScreenControls(); this.playlist.destroy(); this.playlist = null; }
    this.audioModeReady = false; this.audioModePromise = null; this.snapshot = { ...EMPTY, repeat: this.snapshot.repeat, volume: this.snapshot.volume };
    this.listeners.forEach((listener) => listener());
  }
}
