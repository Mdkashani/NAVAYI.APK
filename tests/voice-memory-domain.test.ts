import { describe, expect, it } from "vitest";

import {
  BUILT_IN_NARRATORS,
  assignNextCustomFrame,
  groupSavedItemsIntoWeeklyAlbums,
} from "../lib/voice-memory/domain";

describe("built-in narrator contract", () => {
  it("defines the four approved narrator directions with stable keys", () => {
    expect(BUILT_IN_NARRATORS.map((voice) => voice.key)).toEqual([
      "mother",
      "father",
      "young_man",
      "young_woman",
    ]);
    expect(BUILT_IN_NARRATORS[0].description).toMatch(/maternal|mother/i);
    expect(BUILT_IN_NARRATORS[1].description).toMatch(/paternal|father/i);
    expect(BUILT_IN_NARRATORS[2].description).toMatch(/husky|raspy/i);
    expect(BUILT_IN_NARRATORS[3].description).toMatch(/clear|warm/i);
  });
});

describe("custom voice portrait frames", () => {
  it("fills the first two free frames without overwriting existing assignments", () => {
    const first = assignNextCustomFrame([], "voice-a");
    expect(first).toEqual({ slot: 1, voiceProfileId: "voice-a" });

    const second = assignNextCustomFrame([first!], "voice-b");
    expect(second).toEqual({ slot: 2, voiceProfileId: "voice-b" });

    const third = assignNextCustomFrame([first!, second!], "voice-c");
    expect(third).toBeNull();
  });

  it("does not assign a profile that already occupies a frame", () => {
    const current = [{ slot: 1 as const, voiceProfileId: "voice-a" }];
    expect(assignNextCustomFrame(current, "voice-a")).toBeNull();
  });
});

describe("weekly memory albums", () => {
  const item = (id: string, savedAt: string, isSaved = true) => ({
    id,
    title: id,
    savedAt,
    isSaved,
    contentType: "story" as const,
  });

  it("groups only saved items by the user's local week", () => {
    const albums = groupSavedItemsIntoWeeklyAlbums(
      [
        item("monday", "2026-12-21T00:30:00.000Z"),
        item("sunday", "2026-12-27T18:00:00.000Z"),
        item("unsaved", "2026-12-23T12:00:00.000Z", false),
        item("next-week-local", "2026-12-27T21:00:00.000Z"),
      ],
      "Asia/Tehran",
    );

    expect(albums).toHaveLength(2);
    expect(albums[0].itemIds).toEqual(["monday", "sunday"]);
    expect(albums[0].weekStart).toBe("2026-12-21");
    expect(albums[1].itemIds).toEqual(["next-week-local"]);
    expect(albums[1].weekStart).toBe("2026-12-28");
  });

  it("returns no empty albums and rejects invalid time zones", () => {
    expect(groupSavedItemsIntoWeeklyAlbums([], "UTC")).toEqual([]);
    expect(() => groupSavedItemsIntoWeeklyAlbums([item("x", "2026-12-21T00:00:00Z")], "Not/AZone")).toThrow();
  });
});
