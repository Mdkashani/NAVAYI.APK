import { describe, expect, it } from "vitest";
import { isSessionVersionCurrent } from "../server/_core/session-version";

describe("session version revocation", () => {
  it("accepts current sessions and legacy version-zero tokens before any logout", () => {
    expect(isSessionVersionCurrent(0, 0)).toBe(true);
    expect(isSessionVersionCurrent(undefined, 0)).toBe(true);
    expect(isSessionVersionCurrent(3, 3)).toBe(true);
  });

  it("rejects all tokens issued before the account session version was incremented", () => {
    expect(isSessionVersionCurrent(0, 1)).toBe(false);
    expect(isSessionVersionCurrent(2, 3)).toBe(false);
  });

  it("rejects malformed or negative token versions", () => {
    expect(isSessionVersionCurrent(-1, 0)).toBe(false);
    expect(isSessionVersionCurrent("1", 1)).toBe(false);
    expect(isSessionVersionCurrent(1.5, 1)).toBe(false);
  });
});
