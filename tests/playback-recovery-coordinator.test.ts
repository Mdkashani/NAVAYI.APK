import { describe, expect, it, vi } from "vitest";
import { createPlaybackRecoveryCoordinator, playbackRecoveryStorageKey } from "../lib/recovery/playback-recovery-coordinator";
import type { PlaybackRecoveryInput } from "../lib/recovery/playback-recovery";

const snapshot: PlaybackRecoveryInput = {
  trackIds: ["track-a", "track-b"],
  currentIndex: 1,
  positionSeconds: 42,
  volume: 0.65,
  repeat: "queue",
  savedAt: 10_000,
};
function memoryStore() {
  const values = new Map<string, string>();
  return {
    values,
    async getItem(key: string) { return values.get(key) ?? null; },
    async setItem(key: string, value: string) { values.set(key, value); },
    async removeItem(key: string) { values.delete(key); },
  };
}
const track = (id: string) => ({ id, title: id, source: "https://cdn.example.test/" + id + ".mp3" });

describe("playback recovery coordinator", () => {
  it("starts a fresh recovery binding after logout or account switching", async () => {
    const storage = memoryStore();
    let user: { id: string } | null = { id: "user-a" };
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => user,
      getContent: vi.fn(),
      toTrack: () => null,
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: vi.fn(async () => true), seekTo: vi.fn(), play: vi.fn(),
      now: () => 10_500,
    });
    await coordinator.prepare();
    user = null;
    await coordinator.save({ trackIds: ["a"], currentIndex: 0, positionSeconds: 10, volume: 1, repeat: "off" });
    expect(storage.values.size).toBe(0);
    user = { id: "user-b" };
    await coordinator.save({ trackIds: ["b"], currentIndex: 0, positionSeconds: 20, volume: 1, repeat: "off" });
    expect(storage.values.size).toBe(0);
    await coordinator.save({ trackIds: ["b"], currentIndex: 0, positionSeconds: 25, volume: 1, repeat: "off" });
    expect(storage.values.size).toBe(1);
  });

  it("clears the active audio queue when the authenticated session expires", async () => {
    const storage = memoryStore();
    let user: { id: string } | null = { id: "user-a" };
    const clearQueue = vi.fn();
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => user,
      getContent: vi.fn(),
      toTrack: () => null,
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: vi.fn(), seekTo: vi.fn(), play: vi.fn(), clearQueue,
      now: () => 10_500,
    });
    await coordinator.prepare();
    user = null;
    await coordinator.save({ trackIds: ["private-track"], currentIndex: 0, positionSeconds: 15, volume: 0.8, repeat: "off" });
    expect(clearQueue).toHaveBeenCalledTimes(1);
    expect(storage.values.size).toBe(0);
  });

  it("does not offer recovery when the user is signed out", async () => {
    const storage = memoryStore();
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => null,
      getContent: vi.fn(),
      toTrack: () => null,
      setQueue: vi.fn(),
      setVolume: vi.fn(),
      setRepeat: vi.fn(),
      skipTo: vi.fn(),
      waitUntilReady: vi.fn(),
      seekTo: vi.fn(),
      play: vi.fn(),
      now: () => 10_500,
    });
    await expect(coordinator.prepare()).resolves.toBeNull();
    expect(storage.values.size).toBe(0);
  });

  it("does not restore a previous account's persisted queue after process restart", async () => {
    const storage = memoryStore();
    await storage.setItem("navayi.playback-recovery.v1", JSON.stringify({ version: 1, ...snapshot }));

    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => ({ id: "user-b" }),
      getContent: async (id: string) => ({ id }),
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(),
      setVolume: vi.fn(),
      setRepeat: vi.fn(),
      skipTo: vi.fn(),
      waitUntilReady: vi.fn(async () => true),
      seekTo: vi.fn(),
      play: vi.fn(),
      now: () => 10_500,
    });

    await expect(coordinator.prepare()).resolves.toBeNull();
  });

  it("isolates persisted recovery snapshots between accounts across coordinator instances", async () => {
    const storage = memoryStore();
    const makeCoordinator = (userId: string) => createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => ({ id: userId }),
      getContent: async (id: string) => ({ id }),
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: vi.fn(async () => true), seekTo: vi.fn(), play: vi.fn(),
      now: () => 10_500,
    });
    await makeCoordinator("user-a").save({
      trackIds: ["private-a"], currentIndex: 0, positionSeconds: 12, volume: 0.7, repeat: "off",
    });
    await expect(makeCoordinator("user-b").prepare()).resolves.toBeNull();
    await expect(makeCoordinator("user-a").prepare()).resolves.toMatchObject({
      snapshot: { trackIds: ["private-a"] },
    });
  });

  it("resolves all saved stable IDs before offering a resume action", async () => {
    const storage = memoryStore();
    await storage.setItem(playbackRecoveryStorageKey("user-a"), JSON.stringify({ version: 1, ...snapshot }));
    const getContent = vi.fn(async (id: string) => ({ id }));
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => ({ id: "user-a" }),
      getContent,
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: vi.fn(async () => true), seekTo: vi.fn(), play: vi.fn(),
      now: () => 10_500,
    });
    const prepared = await coordinator.prepare();
    expect(getContent).toHaveBeenCalledTimes(2);
    expect(prepared?.tracks.map((item) => item.id)).toEqual(["track-a", "track-b"]);
    expect(prepared?.snapshot.currentIndex).toBe(1);
  });

  it("clears recovery if any saved item is no longer available", async () => {
    const storage = memoryStore();
    await storage.setItem(playbackRecoveryStorageKey("user-a"), JSON.stringify({ version: 1, ...snapshot }));
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => ({ id: "user-a" }),
      getContent: async (id: string) => id === "track-a" ? { id } : null,
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: vi.fn(async () => true), seekTo: vi.fn(), play: vi.fn(),
      now: () => 10_500,
    });
    await expect(coordinator.prepare()).resolves.toBeNull();
    expect(storage.values.size).toBe(0);
  });

  it("refuses to resume a snapshot after the authenticated account changes", async () => {
    const storage = memoryStore();
    let userId = "user-a";
    const play = vi.fn();
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => ({ id: userId }),
      getContent: async (id: string) => ({ id }),
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: async () => true, seekTo: vi.fn(), play,
      now: () => 10_500,
    });
    const prepared = await coordinator.prepare();
    userId = "user-b";
    await expect(coordinator.resume(prepared!)).resolves.toBe(false);
    expect(play).not.toHaveBeenCalled();
  });

  it("resumes only after explicit invocation and applies saved state before play", async () => {
    const storage = memoryStore();
    await storage.setItem(playbackRecoveryStorageKey("user-a"), JSON.stringify({ version: 1, ...snapshot }));
    const calls: string[] = [];
    const coordinator = createPlaybackRecoveryCoordinator({
      storage,
      getCurrentUser: async () => ({ id: "user-a" }),
      getContent: async (id: string) => ({ id }),
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: async (_tracks, autoplay) => { calls.push("queue:" + String(autoplay)); },
      setVolume: (value) => { calls.push("volume:" + value); },
      setRepeat: (value) => { calls.push("repeat:" + value); },
      skipTo: (index) => { calls.push("index:" + index); },
      waitUntilReady: async () => { calls.push("ready"); return true; },
      seekTo: async (seconds) => { calls.push("seek:" + seconds); },
      play: async () => { calls.push("play"); },
      now: () => 10_500,
    });
    const prepared = await coordinator.prepare();
    expect(calls).toEqual([]);
    expect(await coordinator.resume(prepared!)).toBe(true);
    expect(calls).toEqual(["queue:false", "volume:0.65", "repeat:queue", "index:1", "ready", "seek:42", "play"]);
  });

  it("refuses a resume after the signed-in account changes", async () => {
    const play = vi.fn();
    const coordinator = createPlaybackRecoveryCoordinator({
      storage: memoryStore(),
      getCurrentUser: async () => ({ id: "different-user" }),
      getContent: async (id: string) => ({ id }),
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: vi.fn(async () => true), seekTo: vi.fn(), play,
      now: () => 10_500,
    });
    const prepared = { ownerId: "user-a", snapshot: { version: 1 as const, ...snapshot }, tracks: [track("track-a"), track("track-b")] };
    await expect(coordinator.resume(prepared)).resolves.toBe(false);
    expect(play).not.toHaveBeenCalled();
  });

  it("does not play if the audio runtime is not ready", async () => {
    const play = vi.fn();
    const coordinator = createPlaybackRecoveryCoordinator({
      storage: memoryStore(),
      getCurrentUser: async () => ({ id: "user-a" }),
      getContent: async (id: string) => ({ id }),
      toTrack: (record: { id: string }) => track(record.id),
      setQueue: vi.fn(), setVolume: vi.fn(), setRepeat: vi.fn(), skipTo: vi.fn(),
      waitUntilReady: async () => false, seekTo: vi.fn(), play,
      now: () => 10_500,
    });
    const prepared = { ownerId: "user-a", snapshot: { version: 1 as const, ...snapshot }, tracks: [track("track-a"), track("track-b")] };
    await expect(coordinator.resume(prepared)).resolves.toBe(false);
    expect(play).not.toHaveBeenCalled();
  });
});
