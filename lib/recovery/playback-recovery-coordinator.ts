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

export function playbackRecoveryStorageKey(ownerId: string, storageKey = DEFAULT_KEY): string {
  return `${storageKey}.account.${ownerNamespace(ownerId)}`;
}

function ownerNamespace(ownerId: string): string {

/**
 * Produces a stable, non-reversible namespace fingerprint for a server-issued account ID.
 * This is an isolation key, not an authentication or cryptographic integrity mechanism.
 * Two independent 32-bit hashes make accidental collisions between random account IDs
 * negligibly likely while keeping the raw account ID out of AsyncStorage keys.
 */
function ownerNamespace(ownerId: string): string {
  let first = 0x811c9dc5;
  let second = 0x9e3779b9;
  for (let index = 0; index < ownerId.length; index += 1) {
    const code = ownerId.charCodeAt(index);
    first = Math.imul(first ^ code, 0x01000193);
    second = Math.imul(second ^ code, 0x85ebca6b);
  }
  return `${(first >>> 0).toString(16).padStart(8, "0")}${(second >>> 0).toString(16).padStart(8, "0")}`;
}

export function createPlaybackRecoveryCoordinator<TRecord>(
  dependencies: PlaybackRecoveryCoordinatorDependencies<TRecord>,
) {
  const now = dependencies.now ?? Date.now;
  const legacyKey = dependencies.storageKey ?? DEFAULT_KEY;
  let activeOwnerId: string | null = null;
  let activeOwnerKey: string | null = null;
  let ownerBindingInvalidated = false;

  const keyForOwner = (ownerId: string) => playbackRecoveryStorageKey(ownerId, legacyKey);

  async function clearLegacy(): Promise<void> {
    await dependencies.storage.removeItem(legacyKey);
  }

  async function clear(): Promise<void> {
    if (activeOwnerKey) await dependencies.storage.removeItem(activeOwnerKey);
    await clearLegacy();
    activeOwnerId = null;
    activeOwnerKey = null;
    ownerBindingInvalidated = false;
  }

  async function bindOwner(ownerId: string): Promise<string> {
    const nextKey = keyForOwner(ownerId);
    if (activeOwnerKey && activeOwnerKey !== nextKey) {
      await dependencies.storage.removeItem(activeOwnerKey);
      dependencies.clearQueue?.();
    }
    activeOwnerId = ownerId;
    activeOwnerKey = nextKey;
    // Legacy v1 snapshots have no durable owner binding and must fail closed.
    await clearLegacy();
    return nextKey;
  }

  async function save(input: Omit<PlaybackRecoveryInput, "savedAt">): Promise<void> {
    const user = await dependencies.getCurrentUser();
    if (!user) {
      dependencies.clearQueue?.();
      await clear();
      ownerBindingInvalidated = true;
      return;
    }
    if (ownerBindingInvalidated || (activeOwnerId !== null && activeOwnerId !== user.id)) {
      const key = keyForOwner(user.id);
      if (activeOwnerKey) await dependencies.storage.removeItem(activeOwnerKey);
      await dependencies.storage.removeItem(key);
      await clearLegacy();
      dependencies.clearQueue?.();
      activeOwnerId = user.id;
      activeOwnerKey = key;
      ownerBindingInvalidated = false;
      return;
    }
    const key = await bindOwner(user.id);
    const snapshot: PlaybackRecoveryInput = { ...input, savedAt: now() };
    await dependencies.storage.setItem(key, serializePlaybackRecovery(snapshot));
  }

  async function prepare(): Promise<PreparedPlaybackRecovery | null> {
    const user = await dependencies.getCurrentUser();
    if (!user) {
      dependencies.clearQueue?.();
      await clear();
      return null;
    }
    const key = await bindOwner(user.id);
    ownerBindingInvalidated = false;
    const serialized = await dependencies.storage.getItem(key);
    if (!serialized) return null;
    const snapshot = parsePlaybackRecovery(serialized, now());
    if (!snapshot) {
      await dependencies.storage.removeItem(key);
      return null;
    }
    const records = await Promise.all(snapshot.trackIds.map((id) => dependencies.getContent(id)));
    if (records.some((record) => record === null)) {
      await dependencies.storage.removeItem(key);
      return null;
    }
    const tracks = records.map((record) => dependencies.toTrack(record as TRecord));
    if (tracks.some((track, index) => !track || track.id !== snapshot.trackIds[index])) {
      await dependencies.storage.removeItem(key);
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
      dependencies.clearQueue?.();
      if (activeOwnerId === prepared.ownerId) await clear();
      ownerBindingInvalidated = true;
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
