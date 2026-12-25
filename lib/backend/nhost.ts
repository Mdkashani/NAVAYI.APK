import { createClient, type NhostClient } from "@nhost/nhost-js";
import type { Session as NhostSession, User as NhostUser } from "@nhost/nhost-js/auth";

import { getBackendConfig } from "./config";
import { getNhostStorage, hydrateNhostStorage } from "./nhost-storage";
import type {
  AuthCredentials,
  AuthRepository,
  BackendSession,
  BackendUser,
} from "./types";

let client: NhostClient | null = null;

function requireNhostConfig() {
  const config = getBackendConfig();
  if (!config.nhostSubdomain || !config.nhostRegion) {
    throw new Error("Nhost is not configured for this environment.");
  }
  return config;
}

export function getNhostClient(): NhostClient {
  if (!client) {
    const config = requireNhostConfig();
    client = createClient({
      subdomain: config.nhostSubdomain,
      region: config.nhostRegion,
      storage: getNhostStorage(),
    });
  }
  return client;
}

function toUser(user: NhostUser): BackendUser {
  const metadata = user.metadata ?? {};
  const displayName = user.displayName || (typeof metadata.name === "string" ? metadata.name : null);
  return {
    id: user.id,
    email: user.email ?? null,
    displayName,
    provider: "nhost",
    metadata,
  };
}

function mapSession(session: NhostSession | null | undefined): BackendSession | null {
  if (!session?.user) return null;
  return {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    expiresAt: Math.floor(Date.now() / 1000) + session.accessTokenExpiresIn,
    user: toUser(session.user),
  };
}

async function ensureHydrated() {
  await hydrateNhostStorage();
  return getNhostClient();
}

export function createNhostAuthRepository(): AuthRepository {
  const provider = "nhost" as const;

  return {
    provider,
    async getSession() {
      const nhost = await ensureHydrated();
      return mapSession(nhost.getUserSession());
    },
    async getCurrentUser() {
      const session = await this.getSession();
      return session?.user ?? null;
    },
    async signIn(credentials: AuthCredentials) {
      const nhost = await ensureHydrated();
      const response = await nhost.auth.signInEmailPassword(credentials);
      return mapSession(response.body.session ?? nhost.getUserSession()) ??
        (() => { throw new Error("Nhost sign-in did not return a session."); })();
    },
    async signUp(credentials: AuthCredentials) {
      const nhost = await ensureHydrated();
      const response = await nhost.auth.signUpEmailPassword(credentials);
      return mapSession(response.body.session ?? nhost.getUserSession());
    },
    async signOut() {
      const nhost = await ensureHydrated();
      await nhost.auth.signOut({});
    },
  };
}
