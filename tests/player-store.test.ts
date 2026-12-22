import { beforeEach, describe, expect, it } from "vitest";

import { miniPlayerPlacement } from "../lib/mini-player-placement";
import { getPlayerState, resetPlayerForTests, setPlaying, startPlayback, stopPlayback, togglePlaying } from "../lib/player-store";

describe("player store", () => {
  beforeEach(() => resetPlayerForTests());

  it("starts playing when an item starts", () => {
    startPlayback({ title: "A", subtitle: "x" });
    expect(getPlayerState()).toEqual({ current: { title: "A", subtitle: "x" }, playing: true });
  });

  it("keeps paused state when the same item is started again", () => {
    startPlayback({ title: "A", subtitle: "x" });
    setPlaying(false);
    startPlayback({ title: "A", subtitle: "x" });
    expect(getPlayerState().playing).toBe(false);
  });

  it("switching to another item plays it", () => {
    startPlayback({ title: "A", subtitle: "x" });
    setPlaying(false);
    startPlayback({ title: "B", subtitle: "y" });
    expect(getPlayerState().playing).toBe(true);
  });

  it("ignores play controls with nothing loaded", () => {
    togglePlaying();
    expect(getPlayerState()).toEqual({ current: null, playing: false });
  });

  it("stop clears the item", () => {
    startPlayback({ title: "A", subtitle: "x" });
    stopPlayback();
    expect(getPlayerState().current).toBeNull();
  });
});

describe("mini player placement", () => {
  it("sits above the tab bar on tab routes", () => {
    for (const p of ["/", "/explore", "/create", "/library", "/profile", "/library/"]) expect(miniPlayerPlacement(p)).toBe("tabs");
  });
  it("sits at the bottom on routes without a tab bar", () => {
    expect(miniPlayerPlacement("/vip")).toBe("bottom");
    expect(miniPlayerPlacement("/settings")).toBe("bottom");
  });
  it("is hidden in immersive and full-screen routes", () => {
    for (const p of ["/player", "/sleep", "/voice", "/memory", "/oauth/callback", "/dev/theme-lab"]) expect(miniPlayerPlacement(p)).toBe("hidden");
  });
});
