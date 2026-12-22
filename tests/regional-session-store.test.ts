import { describe, expect, it, vi } from "vitest";

import { createSessionTokenStore } from "../lib/backend/session-token-store";

describe("regional session token storage", () => {
  it("persists, reads, and clears a regional access token", async () => {
    let stored: string | null = null;
    const storage = {
      getItem: vi.fn(async () => stored),
      setItem: vi.fn(async (_key: string, value: string) => { stored = value; }),
      removeItem: vi.fn(async () => { stored = null; }),
    };
    const tokens = createSessionTokenStore(storage, "navayi.regional.access-token");

    await tokens.set("signed-access-token");
    await expect(tokens.get()).resolves.toBe("signed-access-token");
    await tokens.clear();

    expect(storage.setItem).toHaveBeenCalledWith("navayi.regional.access-token", "signed-access-token");
    expect(storage.removeItem).toHaveBeenCalledWith("navayi.regional.access-token");
    await expect(tokens.get()).resolves.toBeNull();
  });

  it("rejects empty or whitespace-only tokens instead of persisting them", async () => {
    const storage = {
      getItem: vi.fn(async () => null),
      setItem: vi.fn(async () => undefined),
      removeItem: vi.fn(async () => undefined),
    };
    const tokens = createSessionTokenStore(storage, "navayi.regional.access-token");

    await expect(tokens.set("   ")).rejects.toThrow("A non-empty session token is required");
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it("treats a blank stored value as no session", async () => {
    const storage = {
      getItem: vi.fn(async () => "  "),
      setItem: vi.fn(async () => undefined),
      removeItem: vi.fn(async () => undefined),
    };
    const tokens = createSessionTokenStore(storage, "navayi.regional.access-token");

    await expect(tokens.get()).resolves.toBeNull();
  });
});
