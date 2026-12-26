import { describe, expect, it } from "vitest";
import { filterLibraryItems } from "../lib/library/filter";

const items = [
  { title: "Rain" },
  { title: "Moon" },
  { title: "Forest" },
];

describe("filterLibraryItems", () => {
  it("shows all items in the All view", () => {
    expect(filterLibraryItems({ items, filter: "All", savedTitles: [], historyTitles: [], createdTitles: [] })).toEqual(items);
  });

  it("shows only explicitly saved items in Saved", () => {
    expect(filterLibraryItems({ items, filter: "Saved", savedTitles: ["Moon"], historyTitles: [], createdTitles: [] })).toEqual([{ title: "Moon" }]);
  });

  it("shows only items created by the user", () => {
    expect(filterLibraryItems({ items, filter: "Created by me", savedTitles: [], historyTitles: [], createdTitles: ["Forest"] })).toEqual([{ title: "Forest" }]);
  });

  it("keeps separately created items with duplicate titles", () => {
    const duplicates = [{ title: "Same", id: "newer" }, { title: "Same", id: "older" }];
    expect(filterLibraryItems({ items: duplicates, filter: "Created by me", savedTitles: [], historyTitles: [], createdTitles: ["Same"] })).toEqual(duplicates);
  });

  it("preserves most-recent-first history order", () => {
    expect(filterLibraryItems({ items, filter: "History", savedTitles: [], historyTitles: ["Moon", "Rain"], createdTitles: [] })).toEqual([{ title: "Moon" }, { title: "Rain" }]);
  });

  it("does not invent memory audio items", () => {
    expect(filterLibraryItems({ items, filter: "Memories", savedTitles: [], historyTitles: [], createdTitles: [] })).toEqual([]);
  });
});
