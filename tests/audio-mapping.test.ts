import { describe, expect, it } from "vitest";
import { toAudioItem, toPlayableTrack } from "../lib/backend/audio-mapping";
describe("backend audio mapping", () => {
  it("maps signed media to a stable playable track", () => {
    expect(toPlayableTrack({ id: "library-row", contentId: "content-1", title: "Rain", subtitle: "Nature", audioUrl: "https://cdn.example.test/rain.mp3" }))
      .toEqual({ id: "content-1", title: "Rain", artist: "Nature", artworkUrl: undefined, source: "https://cdn.example.test/rain.mp3" });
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