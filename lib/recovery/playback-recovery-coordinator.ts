import {
  parsePlaybackRecovery,
  serializePlaybackRecovery,
  type PlaybackRecoveryInput,
  type PlaybackRecoverySnapshot,
} from "./playback-recovery";
import type { RecoveryKeyValueStore } from "./playback-recovery-storage";
import type { AudioTrack, RepeatMode } from "../audio-engine-core";

export type PreparedPlaybackRecovery = {
  ownerId: string;
  snapshot: PlaybackRecoverySnapshot;
  tracks: AudioTrack[];
};

export type PlaybackRecoveryCoordinatorDependencies<TRecord> = {
  storage: RecoveryKeyValueStore;
  getCurrentUser(): Promise<{ id: string } | null>;
  getContent(id: string): Promise<TRecord | null>;
  toTrack(record: TRecord): AudioTrack | null;
  setQueue(queue: AudioTrack[], autoplay?: boolean): Promise<void>;
  setVolume(volume: number): void;
  setRepeat(mode: RepeatMode): void;
  skipTo(index: number): void;
  waitUntilReady(): Promise<boolean>;
  seekTo(seconds: number): Promise<void>;
  play(): Promise<void>;
  clearQueue?(): void;
  now?: () => number;
  storageKey?: string;
};

const DEFAULT_KEY = "navayi.playback-recovery.v1";

export function createPlaybackRecoveryCoordinator<TRecord>(
  dependencies: PlaybackRecoveryCoordinatorDependencies<TRecord>,
) {
  const now = dependencies.now ?? Date.now;
  const key = dependencies.storageKey ?? DEFAULT_KEY;
  let activeOwnerId: string | null = null;
  let ownerBindingInitialized = false;
  let ownerBindingInvalidated = false;

  async function clear(): Promise<void> {
    await dependencies.storage.removeItem(key);
  }

  async function save(input: Omit<PlaybackRecoveryInput, "savedAt">): Promise<void> {
    const user = await dependencies.getCurrentUser();
    if (!user) {
      activeOwnerId = null;
      ownerBindingInitialized = true;
      ownerBindingInvalidated = true;
      dependencies.clearQueue?.();
      await clear();
      return;
    }
    if (ownerBindingInvalidated || (ownerBindingInitialized && activeOwnerId !== user.id)) {
      const previousOwnerId = activeOwnerId;
      activeOwnerId = user.id;
      ownerBindingInitialized = true;
      ownerBindingInvalidated = false;
      if (previousOwnerId !== null && previousOwnerId !== user.id) dependencies.clearQueue?.();
      await clear();
      return;
    }
    if (!ownerBindingInitialized) {
      activeOwnerId = user.id;
      ownerBindingInitialized = true;
    }
    const snapshot: PlaybackRecoveryInput = { ...input, savedAt: now() };
    await dependencies.storage.setItem(key, serializePlaybackRecovery(snapshot));
  }

  async function prepare(): Promise<PreparedPlaybackRecovery | null> {
    const user = await dependencies.getCurrentUser();
    if (!user) {
      activeOwnerId = null;
      ownerBindingInitialized = true;
      ownerBindingInvalidated = true;
      dependencies.clearQueue?.();
      await clear();
      return null;
    }
    activeOwnerId = user.id;
    ownerBindingInitialized = true;
    ownerBindingInvalidated = false;
    const serialized = await dependencies.storage.getItem(key);
    if (!serialized) return null;
    const snapshot = parsePlaybackRecovery(serialized, now());
    if (!snapshot) {
      await clear();
      return null;
    }
    const records = await Promise.all(snapshot.trackIds.map((id) => dependencies.getContent(id)));
    if (records.some((record) => record === null)) {
      await clear();
      return null;
    }
    const tracks = records.map((record) => dependencies.toTrack(record as TRecord));
    if (tracks.some((track, index) => !track || track.id !== snapshot.trackIds[index])) {
      await clear();
      return null;
    }
    return { snapshot, tracks: tracks as AudioTrack[], ownerId: user.id };
  }

  async function resume(prepared: PreparedPlaybackRecovery): Promise<boolean> {
    if (!prepared) return false;
    if (prepared.tracks.length !== prepared.snapshot.trackIds.length ||
      prepared.tracks.some((track, index) => track.id !== prepared.snapshot.trackIds[index])) {
      return false;
    }
    const user = await dependencies.getCurrentUser();
    if (!user || user.id !== prepared.ownerId) {
      ownerBindingInvalidated = true;
      dependencies.clearQueue?.();
      await clear();
      return false;
    }
    await dependencies.setQueue(prepared.tracks, false);
    dependencies.setVolume(prepared.snapshot.volume);
    dependencies.setRepeat(prepared.snapshot.repeat);
    dependencies.skipTo(prepared.snapshot.currentIndex);
    if (!(await dependencies.waitUntilReady())) return false;
    await dependencies.seekTo(prepared.snapshot.positionSeconds);
    await dependencies.play();
    await clear();
    return true;
  }

  return { save, prepare, resume, clear };
}
