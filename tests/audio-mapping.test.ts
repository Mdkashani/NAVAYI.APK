import { describe, expect, it } from "vitest";
import { toAudioItem, toPlayableTrack } from "../lib/backend/audio-mapping";
describe("backend audio mapping", () => {
  it("maps signed media to a stable playable track", () => {
    expect(toPlayableTrack({ id: "library-row", contentId: "content-1", title: "Rain", subtitle: "Nature", audioUrl: "https://cdn.example.test/rain.mp3" }))
      .toEqual({ id: "content-1", title: "Rain", artist: "Nature", artworkUrl: undefined, source: "https://cdn.example.test/rain.mp3", analysisTimeline: undefined });
  });
  it("maps only valid precomputed analysis points in playback order", () => {
    const track = toPlayableTrack({ id: "1", title: "Rain", audioUrl: "https://cdn.example.test/rain.mp3", analysisTimeline: [
      { timeSeconds: 10, rms: 0.5, low: 0.4, mid: 0.3, high: 0.2, transient: 0.1 },
      { timeSeconds: 0, rms: 0.1, low: 0.2, mid: 0.3, high: 0.4, transient: 0 },
      { timeSeconds: "bad", rms: 0, low: 0, mid: 0, high: 0, transient: 0 },
    ] });
    expect(track?.analysisTimeline?.map((point) => point.timeSeconds)).toEqual([0, 10]);
  });
  it("rejects records without secure real media", () => {
    expect(toPlayableTrack({ id: "1", title: "No file", audioUrl: null })).toBeNull();
    expect(toPlayableTrack({ id: "1", title: "Insecure", audioUrl: "http://example.test/a.mp3" })).toBeNull();
    expect(toPlayableTrack({ id: "1", audioUrl: "https://example.test/a.mp3" })).toBeNull();
  });
  it("maps duration and content kind without inventing media", () => {
    expect(toAudioItem({ id: "1", title: "Forest", kind: "soundscape", durationSeconds: 95 })).toMatchObject({ title: "Forest", duration: "01:35", accent: "teal", type: "soundscape" });
    expect(toAudioItem({ id: "2", title: "No duration" }).duration).toBe("--:--");
  });
});