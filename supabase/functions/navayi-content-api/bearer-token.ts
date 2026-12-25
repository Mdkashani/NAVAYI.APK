/**
 * Extract only a signed-in Supabase user's JWT from an Authorization header.
 * Publishable/secret API keys and legacy anon JWTs are not user identities.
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

/** Verify that an Edge Function request carries one of this project's configured public API keys. */
export function isAllowedSupabaseApiKey(candidate: string | null | undefined, allowedKeys: readonly string[]): boolean {
  return typeof candidate === "string" && candidate.length > 0 && allowedKeys.includes(candidate);
}
