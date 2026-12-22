import { describe, expect, it } from "vitest";

import { isMissingAuthSessionError } from "../lib/backend/auth-error";

describe("Supabase auth error classification", () => {
  it("treats only the explicit missing-session error as signed out", () => {
    expect(isMissingAuthSessionError({ name: "AuthSessionMissingError", message: "Auth session missing!" })).toBe(true);
    expect(isMissingAuthSessionError({ name: "AuthRetryableFetchError", message: "session endpoint unavailable" })).toBe(false);
    expect(isMissingAuthSessionError({ name: "AuthApiError", message: "Invalid credentials" })).toBe(false);
    expect(isMissingAuthSessionError(null)).toBe(false);
    expect(isMissingAuthSessionError("session unavailable")).toBe(false);
  });
});
