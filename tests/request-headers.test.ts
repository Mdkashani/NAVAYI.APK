import { describe, expect, it } from "vitest";

import { mergeRequestHeaders } from "../lib/backend/request-headers";

describe("request header merging", () => {
  it("preserves defaults and applies object overrides case-insensitively", () => {
    const headers = mergeRequestHeaders(
      { Accept: "application/json", Authorization: "Bearer session" },
      { authorization: "Bearer explicit" },
    );
    expect(headers.get("accept")).toBe("application/json");
    expect(headers.get("authorization")).toBe("Bearer explicit");
  });

  it("supports Headers instances and tuple-array overrides", () => {
    const fromHeaders = mergeRequestHeaders(
      { Accept: "application/json" },
      new Headers([["X-Request-Id", "abc"]]),
    );
    const fromTuples = mergeRequestHeaders(
      { Accept: "application/json" },
      [["X-Request-Id", "def"]],
    );
    expect(fromHeaders.get("x-request-id")).toBe("abc");
    expect(fromTuples.get("x-request-id")).toBe("def");
  });
});
