/**
 * Living Light contract (Cloud-owned, display side).
 * Input MUST be real audio analysis from the Audio Engine. There is no colour-cycle fallback:
 * when no real level is provided the light stays in a calm static state ("unavailable").
 * Engine side (ChatGPT, PR #8) currently exposes NO level/metering: see docs/house/LIVING_LIGHT_CONTRACT.md.
 */
export type AudioLevelSample = {
  /** Normalised 0..1 loudness measured from the audio actually playing. */
  level: number;
  /** Monotonic timestamp in ms of the measurement. */
  at: number;
};

export type LivingLightInput = {
  playing: boolean;
  sample: AudioLevelSample | null;
  now: number;
};

export type LivingLightState = {
  mode: "off" | "unavailable" | "live";
  /** 0..1 glow intensity to render. */
  intensity: number;
};

export const LEVEL_STALE_MS = 500;
export const BASE_INTENSITY = 0.25;

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);

export function computeLivingLight(input: LivingLightInput): LivingLightState {
  if (!input.playing) return { mode: "off", intensity: 0 };
  const s = input.sample;
  if (!s || input.now - s.at > LEVEL_STALE_MS) return { mode: "unavailable", intensity: BASE_INTENSITY };
  return { mode: "live", intensity: BASE_INTENSITY + (1 - BASE_INTENSITY) * clamp01(s.level) };
}

/** Exponential smoothing so the glow breathes instead of flickering. */
export function smoothIntensity(prev: number, next: number, dtMs: number, tauMs = 120): number {
  const a = 1 - Math.exp(-Math.max(0, dtMs) / tauMs);
  return prev + (next - prev) * a;
}
