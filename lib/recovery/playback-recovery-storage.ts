import { parsePlaybackRecovery, serializePlaybackRecovery, type PlaybackRecoveryInput } from "./playback-recovery";

export type RecoveryKeyValueStore = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

const DEFAULT_STORAGE_KEY = "navayi.playback-recovery.v1";

export function createPlaybackRecoveryStorage(
  storage: RecoveryKeyValueStore,
  now: () => number = Date.now,
  key = DEFAULT_STORAGE_KEY,
) {
  return {
    async save(snapshot: PlaybackRecoveryInput): Promise<void> {
      await storage.setItem(key, serializePlaybackRecovery(snapshot));
    },
    async restore() {
      const serialized = await storage.getItem(key);
      if (serialized === null) return null;
      const snapshot = parsePlaybackRecovery(serialized, now());
      if (!snapshot) await storage.removeItem(key);
      return snapshot;
    },
    async clear(): Promise<void> {
      await storage.removeItem(key);
    },
  };
}
