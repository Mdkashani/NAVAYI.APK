import { getBackendConfig } from "./config";
import type { BackendClient, BackendHealth, BackendRequestInit } from "./types";
import { createRequestExecutor } from "./transport";
import { regionalSessionTokens } from "./regional-session";
import { mergeRequestHeaders } from "./request-headers";

async function requestRegional<T>(path: string, init: BackendRequestInit = {}): Promise<T> {
  const config = getBackendConfig();
  if (!config.regionalApiBaseUrl) {
    throw new Error("Regional API is not configured. Set EXPO_PUBLIC_REGIONAL_API_BASE_URL.");
  }
  const { accessToken, headers, ...requestInit } = init;
  const sessionToken = accessToken ?? await regionalSessionTokens.get();
  const request = createRequestExecutor();
  return request<T>(`${config.regionalApiBaseUrl}/${path.replace(/^\//, "")}`, {
    ...requestInit,
    headers: mergeRequestHeaders({
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
    }, headers),
  });
}


export function createRegionalBackendClient(): BackendClient {
  const config = getBackendConfig();
  const isConfigured = Boolean(config.regionalApiBaseUrl);
  const health = async (): Promise<BackendHealth> => ({
    ok: isConfigured,
    provider: "regional-api",
    region: "regional",
    configured: isConfigured,
    checkedAt: new Date().toISOString(),
  });

  return {
    provider: "regional-api",
    region: "regional",
    baseUrl: config.regionalApiBaseUrl,
    isConfigured,
    request: requestRegional,
    health,
  };
}
