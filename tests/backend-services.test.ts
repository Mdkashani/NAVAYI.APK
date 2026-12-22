import { describe, expect, it, vi } from "vitest";

import { createBackendServices } from "../lib/backend/services";
import { resolveBackendRegion } from "../lib/backend/routing";
import type { AuthRepository, BackendClient } from "../lib/backend/types";

const auth = {
  provider: "supabase",
  getSession: vi.fn(),
  getCurrentUser: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
  refreshSession: vi.fn(),
  signOut: vi.fn(),
} as unknown as AuthRepository;

function client(provider: "supabase" | "regional-api") {
  const request = vi.fn().mockResolvedValue([]);
  const backend = {
    provider,
    region: provider === "supabase" ? "global" : "regional",
    baseUrl: "https://backend.example.test",
    isConfigured: true,
    request,
    health: vi.fn(),
  } as unknown as BackendClient;
  return { backend, request };
}

describe("shared domain service contract", () => {
  it("exposes all required service boundaries", () => {
    const { backend } = client("supabase");
    const services = createBackendServices(backend, auth);
    expect(Object.keys(services).sort()).toEqual([
      "auth", "avatar", "character", "content", "conversation", "library",
      "memory", "profile", "soundscape", "subscription", "voice",
    ]);
  });

  it("uses identical domain paths and verbs for either adapter", async () => {
    const global = client("supabase");
    const regional = client("regional-api");
    const a = createBackendServices(global.backend, auth);
    const b = createBackendServices(regional.backend, auth);

    await a.profile.getCurrent();
    await b.profile.getCurrent();
    await a.library.add("track-1");
    await b.library.add("track-1");
    await a.memory.remove("memory-1");
    await b.memory.remove("memory-1");

    expect(global.request.mock.calls).toEqual(regional.request.mock.calls);
    expect(global.request.mock.calls).toEqual([
      ["/api/profile/me"],
      ["/api/library", { method: "POST", body: JSON.stringify({ contentId: "track-1" }) }],
      ["/api/memory/memory-1", { method: "DELETE" }],
    ]);
  });

  it("selects regional only from Persian locale, never IP", () => {
    expect(resolveBackendRegion("auto", "fa-IR")).toBe("regional");
    expect(resolveBackendRegion("auto", "fa")).toBe("regional");
    expect(resolveBackendRegion("auto", "en-US")).toBe("global");
    expect(resolveBackendRegion("auto", undefined)).toBe("global");
    expect(resolveBackendRegion("global", "fa-IR")).toBe("global");
    expect(resolveBackendRegion("regional", "en-US")).toBe("regional");
  });
});
