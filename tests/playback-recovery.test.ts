import { describe, expect, it } from "vitest";
import { parsePlaybackRecovery, serializePlaybackRecovery, type PlaybackRecoveryInput } from "../lib/recovery/playback-recovery";

const valid = (overrides: Partial<PlaybackRecoveryInput> = {}): PlaybackRecoveryInput => ({
  trackIds: ["track-a", "track-b"],
  currentIndex: 1,
  positionSeconds: 42.5,
  volume: 0.7,
  repeat: "queue",
  savedAt: 10_000,
  ...overrides,
});

describe("playback recovery snapshot", () => {
  it("round-trips only stable track IDs and playback controls", () => {
    const serialized = serializePlaybackRecovery({ ...valid(), source: "https://signed.example/token" } as PlaybackRecoveryInput & { source: string });
    const restored = parsePlaybackRecovery(serialized, 10_500);
    expect(restored).toEqual({ version: 1, ...valid() });
    expect(serialized).not.toContain("signed.example");
  });

  it("rejects malformed, duplicate or oversized track identifiers", () => {
    expect(() => serializePlaybackRecovery(valid({ trackIds: ["same", "same"] }))).toThrow();
    expect(() => serializePlaybackRecovery(valid({ trackIds: ["x".repeat(129)] }))).toThrow();
    expect(() => serializePlaybackRecovery(valid({ trackIds: Array.from({ length: 101 }, (_, i) => "t" + i) }))).toThrow();
  });

  it("rejects an out-of-range queue index and invalid playback values", () => {
    expect(() => serializePlaybackRecovery(valid({ currentIndex: 2 }))).toThrow();
    expect(() => serializePlaybackRecovery(valid({ positionSeconds: -1 }))).toThrow();
    expect(() => serializePlaybackRecovery(valid({ volume: 1.5 }))).toThrow();
  });

  it("rejects expired snapshots and timestamps in the future", () => {
    const serialized = serializePlaybackRecovery(valid());
    expect(parsePlaybackRecovery(serialized, 10_000 + 8 * 24 * 60 * 60 * 1000)).toBeNull();
    expect(parsePlaybackRecovery(serialized, 9_000)).toBeNull();
  });

  it("returns null for malformed or unsupported versions", () => {
    expect(parsePlaybackRecovery("{", 10_000)).toBeNull();
    expect(parsePlaybackRecovery(JSON.stringify({ version: 99 }), 10_000)).toBeNull();
  });
});
