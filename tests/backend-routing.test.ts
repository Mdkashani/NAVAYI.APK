import { describe, expect, it } from "vitest";

import { resolveBackendRegion } from "../lib/backend/routing";

describe("NAVAYI backend routing", () => {
  it("respects an explicit global mode", () => {
    expect(resolveBackendRegion("global", "fa-IR")).toBe("global");
  });

  it("respects an explicit regional mode", () => {
    expect(resolveBackendRegion("regional", "en-US")).toBe("regional");
  });

  it("keeps auto mode global regardless of UI language until network eligibility is verified", () => {
    expect(resolveBackendRegion("auto", "fa-IR")).toBe("global");
    expect(resolveBackendRegion("auto", "fa")).toBe("global");
    expect(resolveBackendRegion("auto", "en-US")).toBe("global");
  });

  it("keeps non-Persian locales on the global provider in auto mode", () => {
    expect(resolveBackendRegion("auto", "en-US")).toBe("global");
    expect(resolveBackendRegion("auto")).toBe("global");
  });
});
