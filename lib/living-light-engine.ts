export type AudioAnalysisFrame = { rms: number; low: number; mid: number; high: number; transient: number };
export type LivingLightSnapshot = { color: string; intensity: number; pulse: number; diffusion: number; energy: number; isSilent: boolean; timerProgress: number };

type RGB = { r: number; g: number; b: number };
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));
const parseColor = (value: string): RGB => {
  const match = /^#?([0-9a-f]{6})$/i.exec(value);
  if (!match) throw new Error("Living Light base color must be a six-digit hex color.");
  const hex = match[1];
  return { r: Number.parseInt(hex.slice(0, 2), 16), g: Number.parseInt(hex.slice(2, 4), 16), b: Number.parseInt(hex.slice(4, 6), 16) };
};
const toHex = ({ r, g, b }: RGB) => "#" + [r, g, b].map((channel) => Math.round(clamp(channel, 0, 255)).toString(16).padStart(2, "0")).join("").toUpperCase();
const mix = (a: RGB, b: RGB, amount: number): RGB => ({
  r: a.r + (b.r - a.r) * amount,
  g: a.g + (b.g - a.g) * amount,
  b: a.b + (b.b - a.b) * amount,
});
const smooth = (current: number, target: number, alpha: number) => current + (target - current) * alpha;

export class LivingLightEngine {
  private baseColor: RGB;
  private baseColorHex: string;
  private snapshot: LivingLightSnapshot;
  constructor(baseColor: string) {
    this.baseColor = parseColor(baseColor);
    this.baseColorHex = toHex(this.baseColor);
    this.snapshot = { color: this.baseColorHex, intensity: 0.12, pulse: 0, diffusion: 0.18, energy: 0, isSilent: true, timerProgress: 0 };
  }
  getSnapshot = (): LivingLightSnapshot => this.snapshot;
  setBaseColor(color: string): void {
    this.baseColor = parseColor(color);
    this.baseColorHex = toHex(this.baseColor);
    if (this.snapshot.isSilent) this.snapshot = { ...this.snapshot, color: this.baseColorHex };
  }
  process(frame: AudioAnalysisFrame, timerProgress = 0, deltaMs = 16): LivingLightSnapshot {
    const low = clamp(frame.low), mid = clamp(frame.mid), high = clamp(frame.high), transient = clamp(frame.transient);
    const rms = clamp(frame.rms);
    const energy = clamp(rms * 2.2 + transient * 0.2);
    let isSilent = this.snapshot.isSilent;
    if (energy > 0.035) isSilent = false;
    else if (energy < 0.02) isSilent = true;
    const timer = clamp(timerProgress);
    const timerFactor = 1 - timer * 0.85;
    const targetIntensity = (isSilent ? 0.12 : clamp(0.18 + energy * 0.72, 0.12, 1)) * timerFactor;
    const targetPulse = isSilent ? 0 : clamp(transient * 0.9 + high * 0.18);
    const targetDiffusion = isSilent ? 0.18 : clamp(0.2 + low * 0.32 + mid * 0.38 + high * 0.12, 0.18, 1);
    let targetColor = this.baseColor;
    if (!isSilent) {
      const total = Math.max(0.001, low + mid + high);
      const spectral = {
        r: (59 * low + 66 * mid + 214 * high) / total,
        g: (130 * low + 198 * mid + 179 * high) / total,
        b: (246 * low + 195 * mid + 106 * high) / total,
      };
      targetColor = mix(this.baseColor, spectral, 0.56);
    }
    const alpha = 1 - Math.exp(-Math.max(1, deltaMs) / 180);
    const currentColor = parseColor(this.snapshot.color);
    this.snapshot = {
      color: isSilent ? (this.snapshot.isSilent ? this.baseColorHex : toHex(mix(currentColor, this.baseColor, alpha))) : toHex(mix(currentColor, targetColor, alpha)),
      intensity: smooth(this.snapshot.intensity, targetIntensity, alpha),
      pulse: smooth(this.snapshot.pulse, targetPulse, alpha),
      diffusion: smooth(this.snapshot.diffusion, targetDiffusion, alpha),
      energy,
      isSilent,
      timerProgress: timer,
    };
    return this.snapshot;
  }
}

export type AnalysisTimelinePoint = { timeSeconds: number; rms: number; low: number; mid: number; high: number; transient: number };
export function getAnalysisFrameAtTime(timeline: AnalysisTimelinePoint[] | undefined, timeSeconds: number) {
  if (!timeline?.length || !Number.isFinite(timeSeconds)) return null;
  if (timeSeconds <= timeline[0].timeSeconds) {
    const { rms, low, mid, high, transient } = timeline[0];
    return { rms, low, mid, high, transient };
  }
  const last = timeline[timeline.length - 1];
  if (timeSeconds >= last.timeSeconds) {
    const { rms, low, mid, high, transient } = last;
    return { rms, low, mid, high, transient };
  }
  let right = 1;
  while (right < timeline.length && timeline[right].timeSeconds < timeSeconds) right += 1;
  const a = timeline[right - 1], b = timeline[right];
  const span = Math.max(0.001, b.timeSeconds - a.timeSeconds);
  const t = clamp((timeSeconds - a.timeSeconds) / span);
  return {
    rms: a.rms + (b.rms - a.rms) * t,
    low: a.low + (b.low - a.low) * t,
    mid: a.mid + (b.mid - a.mid) * t,
    high: a.high + (b.high - a.high) * t,
    transient: a.transient + (b.transient - a.transient) * t,
  };
}
