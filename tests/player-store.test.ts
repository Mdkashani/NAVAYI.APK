import { describe, expect, it } from "vitest";
import { miniPlayerPlacement } from "../lib/mini-player-placement";
describe("mini player placement", () => {
  it("sits above the tab bar on tab routes", () => { for (const path of ["/", "/explore", "/create", "/library", "/profile", "/library/"]) expect(miniPlayerPlacement(path)).toBe("tabs"); });
  it("sits at the bottom on routes without a tab bar", () => { expect(miniPlayerPlacement("/vip")).toBe("bottom"); expect(miniPlayerPlacement("/settings")).toBe("bottom"); });
  it("is hidden in immersive and full-screen routes", () => { for (const path of ["/player", "/sleep", "/voice", "/memory", "/oauth/callback", "/dev/theme-lab"]) expect(miniPlayerPlacement(path)).toBe("hidden"); });
});
