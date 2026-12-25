import { describe, expect, it } from "vitest";
import { ROOMS, resolveRoomState, roomById } from "../lib/house/rooms";

describe("rooms", () => {
  it("has unique ids and routes and returns to the house", () => {
    expect(new Set(ROOMS.map((r) => r.id)).size).toBe(ROOMS.length);
    expect(new Set(ROOMS.map((r) => r.route)).size).toBe(ROOMS.length);
    expect(ROOMS.every((r) => r.backRoute === "/")).toBe(true);
  });
  it("uses POV for immersive rooms only", () => {
    expect(["sleep", "explore", "memory", "voice"].every((i) => roomById(i as never).camera === "pov")).toBe(true);
    expect(roomById("library").camera).toBe("normal");
  });
  it("resolves the four screen states", () => {
    expect(resolveRoomState({ loading: true, error: null, items: null })).toBe("loading");
    expect(resolveRoomState({ loading: false, error: "x", items: null })).toBe("error");
    expect(resolveRoomState({ loading: false, error: null, items: [] })).toBe("empty");
    expect(resolveRoomState({ loading: false, error: null, items: [1] })).toBe("success");
  });
  it("keeps showing data when a refresh fails or reloads", () => {
    expect(resolveRoomState({ loading: true, error: null, items: [1] })).toBe("success");
    expect(resolveRoomState({ loading: false, error: "x", items: [1] })).toBe("success");
  });
});
