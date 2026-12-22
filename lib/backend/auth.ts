import { getSupabaseClient } from "./supabase";
import { createRegionalBackendClient } from "./regional";
import type { Session } from "@supabase/supabase-js";
import type {
  AuthCredentials,
  AuthRepository,
  BackendProvider,
  BackendSession,
  BackendUser,
} from "./types";

function toUser(provider: BackendProvider, user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> }): BackendUser {
  const metadata = user.user_metadata ?? {};
  const displayName = typeof metadata.display_name === "string"
    ? metadata.display_name
    : typeof metadata.name === "string"
      ? metadata.name
      : null;
  return { id: user.id, email: user.email ?? null, displayName, provider, metadata };
}

function requireSupabase() {
  const client = getSupabaseClient();
  if (!client) throw new Error("Supabase is not configured for this environment.");
  return client;
}

export function createSupabaseAuthRepository(): AuthRepository {
  const provider = "supabase" as const;
  const client = () => requireSupabase();
  const mapSession = (session: Session): BackendSession => ({
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at,
    user: toUser(provider, session.user),
  });

  return {
    provider,
    async getSession() {
      const { data, error } = await client().auth.getSession();
      if (error) throw error;
      return data.session ? mapSession(data.session) : null;
    },
    async getCurrentUser() {
      const { data, error } = await client().auth.getUser();
      if (error) {
        if (error.message.toLowerCase().includes("session")) return null;
        throw error;
      }
      return data.user ? toUser(provider, data.user) : null;
    },
    async signIn(credentials) {
      const { data, error } = await client().auth.signInWithPassword(credentials);
      if (error) throw error;
      if (!data.session) throw new Error("Supabase sign-in did not return a session.");
      return mapSession(data.session);
    },
    async signUp(credentials) {
      const { data, error } = await client().auth.signUp(credentials);
      if (error) throw error;
      return data.session ? mapSession(data.session) : null;
    },
    async refreshSession(refreshToken) {
      const { data, error } = await client().auth.refreshSession(
        refreshToken ? { refresh_token: refreshToken } : undefined,
      );
      if (error) throw error;
      return data.session ? mapSession(data.session) : null;
    },
    async signOut() {
      const { error } = await client().auth.signOut();
      if (error) throw error;
    },
  };
}

export function createRegionalAuthRepository(): AuthRepository {
  const backend = createRegionalBackendClient();
  const provider = "regional-api" as const;
  const request = <T>(path: string, init?: Parameters<typeof backend.request>[1]) => backend.request<T>(path, init);

  return {
    provider,
    async getSession() {
      return request<BackendSession | null>("/api/regional/auth/session");
    },
    async getCurrentUser() {
      const session = await request<BackendSession | null>("/api/regional/auth/session");
      return session?.user ?? null;
    },
    async signIn(credentials) {
      return request<BackendSession>("/api/regional/auth/sign-in", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
    },
    async signUp(credentials) {
      return request<BackendSession | null>("/api/regional/auth/sign-up", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
    },
    async refreshSession(refreshToken) {
      if (!refreshToken) return null;
      return request<BackendSession | null>("/api/regional/auth/refresh", {
        method: "POST",
        body: JSON.stringify({ refreshToken }),
      });
    },
    async signOut() {
      await request<void>("/api/regional/auth/sign-out", { method: "POST" });
    },
  };
}

export function createAuthRepository(region: "global" | "regional"): AuthRepository {
  return region === "regional" ? createRegionalAuthRepository() : createSupabaseAuthRepository();
}
