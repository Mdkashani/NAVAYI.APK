import { describe, expect, it, vi } from "vitest";

import { createRegionalAuthRepositoryWithDependencies } from "../lib/backend/regional-auth-core";
import type { BackendClient } from "../lib/backend/types";

function createHarness() {
  let token: string | null = null;
  const tokens = {
    get: vi.fn(async () => token),
    set: vi.fn(async (value: string) => { token = value; }),
    clear: vi.fn(async () => { token = null; }),
  };
  const request = vi.fn();
  const backend = { request } as unknown as BackendClient;
  return { tokens, request, createAuth: () => createRegionalAuthRepositoryWithDependencies(backend, tokens) };
}

describe("regional authentication persistence", () => {
  it("does not call the session endpoint when no local token exists", async () => {
    const h = createHarness();
    await expect(h.createAuth().getSession()).resolves.toBeNull();
    expect(h.request).not.toHaveBeenCalled();
  });

  it("clears a stale token when the server reports no valid session", async () => {
    const h = createHarness();
    await h.tokens.set("expired-token");
    h.request.mockResolvedValue(null);

    await expect(h.createAuth().getSession()).resolves.toBeNull();

    expect(h.tokens.clear).toHaveBeenCalledTimes(1);
  });

  it("sends the stored bearer token when restoring a session", async () => {
    const h = createHarness();
    await h.tokens.set("stored-token");
    h.request.mockResolvedValue({ accessToken: "stored-token", user: { id: "u1" } });

    await h.createAuth().getSession();

    expect(h.request).toHaveBeenCalledWith("/api/regional/auth/session", { accessToken: "stored-token" });
  });

  it("persists the access token returned by sign-in", async () => {
    const h = createHarness();
    const session = { accessToken: "new-token", user: { id: "u1" } };
    h.request.mockResolvedValue(session);

    await expect(h.createAuth().signIn({ email: "a@example.test", password: "password123" })).resolves.toEqual(session);
    expect(h.tokens.set).toHaveBeenCalledWith("new-token");
  });

  it("clears the local token even when remote sign-out fails", async () => {
    const h = createHarness();
    await h.tokens.set("stored-token");
    h.request.mockRejectedValue(new Error("network down"));

    await expect(h.createAuth().signOut()).rejects.toThrow("network down");
    expect(h.tokens.clear).toHaveBeenCalledTimes(1);
  });

  it("revalidates the long-lived regional JWT without calling a missing refresh endpoint", async () => {
    const h = createHarness();
    await h.tokens.set("stored-token");
    h.request.mockResolvedValue({ accessToken: "stored-token", user: { id: "u1" } });

    await h.createAuth().refreshSession();

    expect(h.request).toHaveBeenCalledTimes(1);
    expect(h.request).toHaveBeenCalledWith("/api/regional/auth/session", { accessToken: "stored-token" });
  });
});
