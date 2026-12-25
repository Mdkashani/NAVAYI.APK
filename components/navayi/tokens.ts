import { COLORS, type Accent } from "@/constants/navayi";

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const RADII = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 28,
  pill: 999,
} as const;

export const TYPE = {
  eyebrow: { fontSize: 11, lineHeight: 16, fontWeight: "700" as const, letterSpacing: 1.6 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: "700" as const, letterSpacing: -0.7 },
  section: { fontSize: 20, lineHeight: 26, fontWeight: "700" as const, letterSpacing: -0.2 },
  body: { fontSize: 14, lineHeight: 21, fontWeight: "400" as const },
  label: { fontSize: 13, lineHeight: 18, fontWeight: "700" as const },
  caption: { fontSize: 11, lineHeight: 16, fontWeight: "400" as const },
} as const;

export const accentColor = (accent: Accent = "lavender"): string => COLORS[accent];

/** Use two hexadecimal characters for opacity, e.g. alpha("lavender", "18"). */
export const alpha = (accent: Accent, opacityHex: string): string => `${accentColor(accent)}${opacityHex}`;

export const MOTION = {
  fast: 160,
  base: 280,
  slow: 600,
  camera: 700,
} as const;

/** Camera languages of the Home house (see docs: normal vs POV). */
export type CameraMode = "normal" | "pov";
