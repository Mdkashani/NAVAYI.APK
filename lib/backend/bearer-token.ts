/** Resolve a request bearer token without ever preferring the public anon key over a user session. */
export function resolveBearerToken(
  explicitToken: string | null | undefined,
  activeSessionToken: string | null | undefined,
  publicFallbackToken: string,
): string {
  return explicitToken?.trim() || activeSessionToken?.trim() || publicFallbackToken;
}

/**
 * Return only a signed-in Supabase user's access token.
 * Publishable keys and legacy anon JWTs belong in apikey, not as a user Authorization header.
 */
export function extractAuthenticatedUserToken(authorization: string | null | undefined): string | null {
  const token = authorization?.replace(/^Bearer\s+/i, "").trim() ?? "";
  if (!token || token.startsWith("sb_publishable_") || token.startsWith("sb_secret_")) return null;

  const segments = token.split(".");
  if (segments.length !== 3 || !segments[1]) return null;

  try {
    const base64 = segments[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const claims = JSON.parse(payload) as { role?: unknown; sub?: unknown };
    if (claims.role !== "authenticated" || typeof claims.sub !== "string" || !claims.sub.trim()) return null;
    return token;
  } catch {
    return null;
  }
}
