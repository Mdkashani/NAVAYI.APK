export type AudioAnalysisPoint = {
  timeSeconds: number;
  rms: number;
  low: number;
  mid: number;
  high: number;
  transient: number;
};
export function analyzePcmWindow(samples: Float32Array, sampleRate?: number, timeSeconds?: number): AudioAnalysisPoint;
export function buildAnalysisTimeline(samples: Float32Array, sampleRate?: number, windowSize?: number): AudioAnalysisPoint[];
