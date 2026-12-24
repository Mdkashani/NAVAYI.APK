export type PlaybackRepeatMode = "off" | "track" | "queue";

export type PlaybackRecoveryInput = {
  trackIds: string[];
  currentIndex: number;
  positionSeconds: number;
  volume: number;
  repeat: PlaybackRepeatMode;
  savedAt: number;
};

export type PlaybackRecoverySnapshot = PlaybackRecoveryInput & { version: 1 };

const MAX_TRACKS = 100;
const MAX_TRACK_ID_LENGTH = 128;
const DEFAULT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function validate(input: PlaybackRecoveryInput): void {
  if (!Array.isArray(input.trackIds) || input.trackIds.length > MAX_TRACKS) {
    throw new TypeError("Recovery queue is invalid or too large.");
  }
  const ids = new Set<string>();
  for (const id of input.trackIds) {
    if (typeof id !== "string" || id.length === 0 || id.length > MAX_TRACK_ID_LENGTH || ids.has(id)) {
      throw new TypeError("Recovery track IDs must be unique, non-empty stable identifiers.");
    }
    ids.add(id);
  }
  const validIndex = input.trackIds.length === 0
    ? input.currentIndex === -1
    : Number.isInteger(input.currentIndex) && input.currentIndex >= 0 && input.currentIndex < input.trackIds.length;
  if (!validIndex) throw new TypeError("Recovery queue index is out of range.");
  if (!Number.isFinite(input.positionSeconds) || input.positionSeconds < 0 || input.positionSeconds > 7 * 24 * 60 * 60) {
    throw new TypeError("Recovery playback position is invalid.");
  }
  if (!Number.isFinite(input.volume) || input.volume < 0 || input.volume > 1) {
    throw new TypeError("Recovery volume must be between zero and one.");
  }
  if (!["off", "track", "queue"].includes(input.repeat)) throw new TypeError("Recovery repeat mode is invalid.");
  if (!Number.isFinite(input.savedAt) || input.savedAt < 0) throw new TypeError("Recovery timestamp is invalid.");
}

export function serializePlaybackRecovery(input: PlaybackRecoveryInput): string {
  validate(input);
  const safeSnapshot: PlaybackRecoverySnapshot = {
    version: 1,
    trackIds: [...input.trackIds],
    currentIndex: input.currentIndex,
    positionSeconds: input.positionSeconds,
    volume: input.volume,
    repeat: input.repeat,
    savedAt: input.savedAt,
  };
  return JSON.stringify(safeSnapshot);
}

export function parsePlaybackRecovery(
  serialized: string,
  now = Date.now(),
  maxAgeMs = DEFAULT_MAX_AGE_MS,
): PlaybackRecoverySnapshot | null {
  try {
    const parsed: unknown = JSON.parse(serialized);
    if (!parsed || typeof parsed !== "object" || (parsed as { version?: unknown }).version !== 1) return null;
    const candidate = parsed as Record<string, unknown>;
    const input: PlaybackRecoveryInput = {
      trackIds: candidate.trackIds as string[],
      currentIndex: candidate.currentIndex as number,
      positionSeconds: candidate.positionSeconds as number,
      volume: candidate.volume as number,
      repeat: candidate.repeat as PlaybackRepeatMode,
      savedAt: candidate.savedAt as number,
    };
    validate(input);
    if (!Number.isFinite(now) || !Number.isFinite(maxAgeMs) || maxAgeMs < 0) return null;
    const age = now - input.savedAt;
    if (age < 0 || age > maxAgeMs) return null;
    return {
      version: 1,
      trackIds: [...input.trackIds],
      currentIndex: input.currentIndex,
      positionSeconds: input.positionSeconds,
      volume: input.volume,
      repeat: input.repeat,
      savedAt: input.savedAt,
    };
  } catch {
    return null;
  }
}
