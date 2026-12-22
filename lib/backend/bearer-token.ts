/** Resolve a request bearer token without ever preferring the public anon key over a user session. */
export function resolveBearerToken(
  explicitToken: string | null | undefined,
  activeSessionToken: string | null | undefined,
  publicFallbackToken: string,
): string {
  return explicitToken?.trim() || activeSessionToken?.trim() || publicFallbackToken;
}
