import { describe, expect, it } from "vitest";
import { parseContentListOptions, parseDisplayName, parseContentId, parseListeningPosition, parseMemoryInput } from "../server/domain-validation";

describe("regional domain input validation", () => {
  it("uses safe defaults for public content listing", () => {
    expect(parseContentListOptions(undefined)).toEqual({ kind: undefined, limit: 40 });
  });
  it("accepts only supported content kinds and bounded limits", () => {
    expect(parseContentListOptions({ kind: "soundscape", limit: 12 })).toEqual({ kind: "soundscape", limit: 12 });
    expect(() => parseContentListOptions({ kind: "admin" })).toThrow("Unsupported content kind");
    expect(() => parseContentListOptions({ limit: 1000 })).toThrow("between 1 and 100");
  });
  it("rejects malformed list payloads", () => {
    expect(() => parseContentListOptions("soundscape")).toThrow("must be an object");
    expect(() => parseContentListOptions({ limit: "20" })).toThrow("between 1 and 100");
  });
  it("normalizes and bounds profile display names", () => {
    expect(parseDisplayName("  Mostafa  ")).toBe("Mostafa");
    expect(() => parseDisplayName("  ")).toThrow("required");
    expect(() => parseDisplayName("x".repeat(81))).toThrow("80 characters");
    expect(() => parseDisplayName(42)).toThrow("must be text");
  });
  it("validates content IDs without accepting path syntax", () => {
    expect(parseContentId("d8c8d38b-ff25-4bdb-ae58-69d1b3f0b20f")).toBe("d8c8d38b-ff25-4bdb-ae58-69d1b3f0b20f");
    expect(() => parseContentId("../users")).toThrow("invalid");
    expect(() => parseContentId("")).toThrow("required");
  });
  it("validates listening resume positions", () => {
    expect(parseListeningPosition(undefined)).toBe(0);
    expect(parseListeningPosition(42)).toBe(42);
    expect(() => parseListeningPosition(-1)).toThrow("between 0 and 86400");
    expect(() => parseListeningPosition(86401)).toThrow("between 0 and 86400");
  });
  it("validates private memory title and body", () => {
    expect(parseMemoryInput({ title: "  Note  ", body: "  A private note. " })).toEqual({ title: "Note", body: "A private note." });
    expect(() => parseMemoryInput({ title: "", body: "text" })).toThrow("title");
    expect(() => parseMemoryInput({ title: "Title", body: "x".repeat(10001) })).toThrow("body");
  });
});
