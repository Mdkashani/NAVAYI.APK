import type { AuthRepository, BackendClient, BackendSession } from "./types";

export type RegionalTokenStore = {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
};

export function createRegionalAuthRepositoryWithDependencies(
  backend: BackendClient,
  tokens: RegionalTokenStore,
): AuthRepository {
  const request = <T>(path: string, init?: Parameters<typeof backend.request>[1]) => backend.request<T>(path, init);

  const getSession = async (): Promise<BackendSession | null> => {
    const accessToken = await tokens.get();
    if (!accessToken) return null;
    const session = await request<BackendSession | null>("/api/regional/auth/session", { accessToken });
    if (!session) await tokens.clear();
    return session;
  };

  return {
    provider: "regional-api",
    getSession,
    async getCurrentUser() {
      const session = await getSession();
      return session?.user ?? null;
    },
    async signIn(credentials) {
      const session = await request<BackendSession>("/api/regional/auth/sign-in", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      await tokens.set(session.accessToken);
      return session;
    },
    async signUp(credentials) {
      const session = await request<BackendSession | null>("/api/regional/auth/sign-up", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      if (session?.accessToken) await tokens.set(session.accessToken);
      return session;
    },
    async refreshSession(_refreshToken) {
      // The Regional API currently issues a long-lived JWT and exposes a session
      // validation endpoint, but no refresh-token rotation endpoint.
      return getSession();
    },
    async signOut() {
      try {
        await request<void>("/api/regional/auth/sign-out", { method: "POST" });
      } finally {
        await tokens.clear();
      }
    },
  };
}
