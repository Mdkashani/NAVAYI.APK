import { describe, expect, it } from "vitest";
import { parseRegionalCredentials } from "../server/_core/regionalAuth";

describe("regional authentication input validation", () => {
  it("normalizes email and bounds the display name", () => {
    expect(parseRegionalCredentials({ email: "  User@Example.com ", password: "long-password-123", name: "  Listener " }))
      .toEqual({ email: "user@example.com", password: "long-password-123", name: "Listener" });
  });

  it("rejects malformed or oversized email addresses", () => {
    expect(() => parseRegionalCredentials({ email: "not-an-email", password: "long-password-123" })).toThrow();
    expect(() => parseRegionalCredentials({ email: "a".repeat(321) + "@example.com", password: "long-password-123" })).toThrow();
  });

  it("rejects passwords that are too short or too large for safe password hashing", () => {
    expect(() => parseRegionalCredentials({ email: "user@example.com", password: "short" })).toThrow();
    expect(() => parseRegionalCredentials({ email: "user@example.com", password: "x".repeat(129) })).toThrow();
  });

  it("rejects oversized display names", () => {
    expect(() => parseRegionalCredentials({ email: "user@example.com", password: "long-password-123", name: "x".repeat(81) })).toThrow();
  });
});
