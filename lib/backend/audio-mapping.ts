import type { AudioItem, Accent, IconName } from "@/constants/navayi";
import type { AudioAnalysisPoint, AudioTrack } from "@/lib/audio-engine-core";
import type { EntityRecord } from "./services";
const KIND_PRESENTATION: Record<string, { accent: Accent; icon: IconName }> = {
  story: { accent: "lavender", icon: "book-outline" }, soundscape: { accent: "teal", icon: "leaf-outline" },
  meditation: { accent: "blue", icon: "moon-outline" }, voice: { accent: "warm", icon: "mic-outline" },
};
function text(value: unknown): string | null { return typeof value === "string" && value.trim() ? value.trim() : null; }
function formatDuration(value: unknown): string {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return "--:--";
  const seconds = Math.floor(value);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
function analysisTimeline(value: unknown): AudioAnalysisPoint[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const points = value.flatMap((item): AudioAnalysisPoint[] => {
    if (!item || typeof item !== "object") return [];
    const point = item as Record<string, unknown>;
    const keys = ["timeSeconds", "rms", "low", "mid", "high", "transient"] as const;
    if (!keys.every((key) => typeof point[key] === "number" && Number.isFinite(point[key]))) return [];
    return [{ timeSeconds: point.timeSeconds as number, rms: point.rms as number, low: point.low as number, mid: point.mid as number, high: point.high as number, transient: point.transient as number }];
  });
  return points.length ? points.sort((a, b) => a.timeSeconds - b.timeSeconds) : undefined;
}
export function toPlayableTrack(record: EntityRecord): AudioTrack | null {
  const audioUrl = text(record.audioUrl), id = text(record.contentId) ?? text(record.id), title = text(record.title);
  if (!audioUrl || !/^https:\/\//i.test(audioUrl) || !id || !title) return null;
  return { id, title, artist: text(record.subtitle) ?? undefined, artworkUrl: text(record.artworkUrl) ?? undefined, source: audioUrl, analysisTimeline: analysisTimeline(record.analysisTimeline) };
}
export function toAudioItem(record: EntityRecord): AudioItem {
  const kind = text(record.kind) ?? "story", presentation = KIND_PRESENTATION[kind] ?? KIND_PRESENTATION.story;
  return { title: text(record.title) ?? "Untitled audio", subtitle: text(record.subtitle) ?? kind,
    duration: formatDuration(record.durationSeconds), accent: presentation.accent, icon: presentation.icon, type: kind };
}