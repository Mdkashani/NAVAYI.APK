import { describe, expect, it } from "vitest";
import { createPlaybackRecoveryStorage } from "../lib/recovery/playback-recovery-storage";
import type { PlaybackRecoveryInput } from "../lib/recovery/playback-recovery";
function createMemoryStorage() {
  const values = new Map<string, string>();
  return { values, async getItem(key: string) { return values.get(key) ?? null; }, async setItem(key: string, value: string) { values.set(key, value); }, async removeItem(key: string) { values.delete(key); } };
}
describe("playback recovery storage", () => {
  it("persists and restores a validated recovery snapshot", async () => {
    const storage = createMemoryStorage(), recovery = createPlaybackRecoveryStorage(storage, () => 10_500);
    await recovery.save({ trackIds: ["a"], currentIndex: 0, positionSeconds: 12, volume: 0.6, repeat: "off", savedAt: 10_000 });
    await expect(recovery.restore()).resolves.toMatchObject({ version: 1, trackIds: ["a"], positionSeconds: 12 });
  });
  it("removes invalid or expired snapshots instead of returning them", async () => {
    const storage = createMemoryStorage(), recovery = createPlaybackRecoveryStorage(storage, () => 10_000 + 8 * 24 * 60 * 60 * 1000);
    await recovery.save({ trackIds: ["a"], currentIndex: 0, positionSeconds: 12, volume: 0.6, repeat: "off", savedAt: 10_000 });
    await expect(recovery.restore()).resolves.toBeNull();
    expect(storage.values.size).toBe(0);
  });
  it("clears the stored recovery state", async () => {
    const storage = createMemoryStorage(), recovery = createPlaybackRecoveryStorage(storage);
    await recovery.save({ trackIds: ["a"], currentIndex: 0, positionSeconds: 12, volume: 0.6, repeat: "off", savedAt: 10_000 });
    await recovery.clear();
    expect(storage.values.size).toBe(0);
  });
});
