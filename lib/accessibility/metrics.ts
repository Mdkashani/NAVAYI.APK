const MIN_TOUCH_TARGET_DP = 48;

function parseHexColor(color: string): [number, number, number] {
  if (typeof color !== "string" || !/^#(?:[0-9a-fA-F]{6})$/.test(color)) {
    throw new TypeError("Color must be a six-digit hexadecimal value.");
  }
  return [1, 3, 5].map((offset) => Number.parseInt(color.slice(offset, offset + 2), 16) / 255) as [number, number, number];
}

function linearize(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(color: string): number {
  const [red, green, blue] = parseHexColor(color).map(linearize);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

export function contrastRatio(foreground: string, background: string): number {
  const first = relativeLuminance(foreground);
  const second = relativeLuminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function meetsMinimumTouchTarget(widthDp: number, heightDp: number): boolean {
  return Number.isFinite(widthDp) && Number.isFinite(heightDp) &&
    widthDp >= MIN_TOUCH_TARGET_DP && heightDp >= MIN_TOUCH_TARGET_DP;
}

export function hitSlopForTarget(widthDp: number, heightDp: number, minimumDp = MIN_TOUCH_TARGET_DP): number {
  if (!Number.isFinite(widthDp) || !Number.isFinite(heightDp) || !Number.isFinite(minimumDp) || minimumDp <= 0) return 0;
  return Math.max(0, (minimumDp - Math.min(widthDp, heightDp)) / 2);
}

export const ACCESSIBILITY_BASELINES = {
  minimumTouchTargetDp: MIN_TOUCH_TARGET_DP,
  minimumNormalTextContrast: 4.5,
  minimumLargeTextContrast: 3,
} as const;
