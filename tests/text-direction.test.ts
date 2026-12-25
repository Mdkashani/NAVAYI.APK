import { describe, expect, it } from "vitest";

import { detectDirection } from "../lib/text-direction";

describe("detectDirection", () => {
  it("detects Persian as rtl", () => expect(detectDirection("خانه‌ی نوایی")).toBe("rtl"));
  it("detects Latin as ltr", () => expect(detectDirection("Navayi house")).toBe("ltr"));
  it("uses the first strong letter in mixed text", () => {
    expect(detectDirection("123 نوایی Navayi")).toBe("rtl");
    expect(detectDirection("Navayi نوایی")).toBe("ltr");
  });
  it("falls back for empty or neutral text", () => {
    expect(detectDirection("")).toBe("ltr");
    expect(detectDirection("123 !?", "rtl")).toBe("rtl");
  });
});
