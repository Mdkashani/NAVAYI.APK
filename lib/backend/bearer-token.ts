/** Resolve a request bearer token without ever preferring the public anon key over a user session. */
export function resolveBearerToken(
  explicitToken: string | null | undefined,
  activeSessionToken: string | null | undefined,
  publicFallbackToken: string,
): string {
  return explicitToken?.trim() || activeSessionToken?.trim() || publicFallbackToken;
}

/** API keys identify the app; only a signed-in user's access token belongs in Authorization. */
export function createSupabaseAuthHeaders(
  publicApiKey: string,
  userAccessToken?: string | null,
): Record<string, string> {
  const headers: Record<string, string> = { apikey: publicApiKey };
  const token = userAccessToken?.trim();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}
