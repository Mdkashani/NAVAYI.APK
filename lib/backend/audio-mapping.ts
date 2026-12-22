import type { AudioItem, Accent, IconName } from "@/constants/navayi";
import type { AudioTrack } from "@/lib/audio-engine-core";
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
export function toPlayableTrack(record: EntityRecord): AudioTrack | null {
  const audioUrl = text(record.audioUrl), id = text(record.contentId) ?? text(record.id), title = text(record.title);
  if (!audioUrl || !/^https:\/\//i.test(audioUrl) || !id || !title) return null;
  return { id, title, artist: text(record.subtitle) ?? undefined, artworkUrl: text(record.artworkUrl) ?? undefined, source: audioUrl };
}
export function toAudioItem(record: EntityRecord): AudioItem {
  const kind = text(record.kind) ?? "story", presentation = KIND_PRESENTATION[kind] ?? KIND_PRESENTATION.story;
  return { title: text(record.title) ?? "Untitled audio", subtitle: text(record.subtitle) ?? kind,
    duration: formatDuration(record.durationSeconds), accent: presentation.accent, icon: presentation.icon, type: kind };
}