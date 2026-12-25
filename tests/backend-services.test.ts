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
      "auth", "avatar", "character", "content", "conversation", "history", "library",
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
    await a.library.setFavorite("library-1", true);
    await b.library.setFavorite("library-1", true);
    await a.history.record("track-1", 42);
    await b.history.record("track-1", 42);
    await a.memory.remove("memory-1");
    await b.memory.remove("memory-1");

    expect(global.request.mock.calls).toEqual(regional.request.mock.calls);
    expect(global.request.mock.calls).toEqual([
      ["/api/profile/me"],
      ["/api/library", { method: "POST", body: JSON.stringify({ contentId: "track-1" }) }],
      ["/api/library/library-1", { method: "PATCH", body: JSON.stringify({ isFavorite: true }) }],
      ["/api/history", { method: "POST", body: JSON.stringify({ contentId: "track-1", positionSeconds: 42 }) }],
      ["/api/memory/memory-1", { method: "DELETE" }],
    ]);
  });

  it("keeps auto mode global until a trusted regional network eligibility result exists", () => {
    expect(resolveBackendRegion("auto", "fa-IR")).toBe("global");
    expect(resolveBackendRegion("auto", "fa")).toBe("global");
    expect(resolveBackendRegion("auto", "en-US")).toBe("global");
    expect(resolveBackendRegion("auto", undefined)).toBe("global");
    expect(resolveBackendRegion("global", "fa-IR")).toBe("global");
    expect(resolveBackendRegion("regional", "en-US")).toBe("regional");
  });

  it("uses explicit HTTP verbs and encodes identifiers across every service", async () => {
    const { backend, request } = client("regional-api");
    const services = createBackendServices(backend, auth);

    await services.profile.update({ displayName: "Listener" });
    await services.content.list();
    await services.content.listMine();
    await services.content.get("item/with space");
    await services.library.list();
    await services.library.add("content-1");
    await services.library.setFavorite("library-1", false);
    await services.library.remove("library-1");
    await services.history.list();
    await services.history.record("content-1", 19);
    await services.voice.list();
    await services.voice.create({ name: "Voice" });
    await services.voice.remove("voice-1");
    await services.avatar.update({ avatarId: "avatar-1" });
    await services.character.list();
    await services.character.get("character-1");
    await services.character.save({ name: "Character" });
    await services.subscription.getCurrent();
    await services.subscription.listPlans();
    await services.conversation.list();
    await services.conversation.create({ title: "Conversation" });
    await services.conversation.get("conversation-1");
    await services.memory.list();
    await services.memory.create({ title: "Note", body: "Remember" });
    await services.memory.remove("memory-1");
    await services.soundscape.list({ mood: "calm" });
    await services.soundscape.get("soundscape-1");

    expect(request.mock.calls).toEqual([
      ["/api/profile/me", { method: "PATCH", body: JSON.stringify({ displayName: "Listener" }) }],
      ["/api/content"],
      ["/api/content/mine"],
      ["/api/content/item%2Fwith%20space"],
      ["/api/library"],
      ["/api/library", { method: "POST", body: JSON.stringify({ contentId: "content-1" }) }],
      ["/api/library/library-1", { method: "PATCH", body: JSON.stringify({ isFavorite: false }) }],
      ["/api/library/library-1", { method: "DELETE" }],
      ["/api/history"],
      ["/api/history", { method: "POST", body: JSON.stringify({ contentId: "content-1", positionSeconds: 19 }) }],
      ["/api/voice"],
      ["/api/voice", { method: "POST", body: JSON.stringify({ name: "Voice" }) }],
      ["/api/voice/voice-1", { method: "DELETE" }],
      ["/api/avatar/me", { method: "PUT", body: JSON.stringify({ avatarId: "avatar-1" }) }],
      ["/api/characters"],
      ["/api/characters/character-1"],
      ["/api/characters", { method: "POST", body: JSON.stringify({ name: "Character" }) }],
      ["/api/subscription/me"],
      ["/api/subscription/plans"],
      ["/api/conversations"],
      ["/api/conversations", { method: "POST", body: JSON.stringify({ title: "Conversation" }) }],
      ["/api/conversations/conversation-1"],
      ["/api/memory"],
      ["/api/memory", { method: "POST", body: JSON.stringify({ title: "Note", body: "Remember" }) }],
      ["/api/memory/memory-1", { method: "DELETE" }],
      ["/api/soundscapes", { method: "POST", body: JSON.stringify({ mood: "calm" }) }],
      ["/api/soundscapes/soundscape-1"],
    ]);
  });

});
