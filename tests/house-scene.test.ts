import { describe, expect, it } from "vitest";
import { HOUSE_SCENE, getHouseObject } from "../lib/scene/house-scene";

describe("NAVAYI courtyard house scene specification", () => {
  it("defines one Iranian courtyard floor with a central reflecting pool", () => {
    expect(HOUSE_SCENE.floors).toBe(1);
    expect(HOUSE_SCENE.cutaway).toBe(true);
    expect(getHouseObject("central-pool")?.geometry).toBe("water");
    expect(getHouseObject("courtyard")?.geometry).toBe("floor");
  });

  it("maps every interactive architectural object to a real product destination", () => {
    const features = HOUSE_SCENE.objects.filter((object) => object.feature).map((object) => object.feature);
    expect(features).toEqual(expect.arrayContaining([
      "living-light", "soundscapes", "live-conversation", "sleep", "living-memory",
      "memories-album", "vip", "library", "create",
    ]));
    expect(new Set(HOUSE_SCENE.objects.map((object) => object.id)).size).toBe(HOUSE_SCENE.objects.length);
  });

  it("keeps stained glass as the light source and does not copy a religious floor plan", () => {
    const windows = HOUSE_SCENE.objects.filter((object) => object.material === "stained-glass");
    expect(windows.length).toBeGreaterThanOrEqual(2);
    expect(HOUSE_SCENE.inspiration).toContain("light and color only");
    expect(HOUSE_SCENE.inspiration).not.toContain("floor-plan reproduction");
  });
});
