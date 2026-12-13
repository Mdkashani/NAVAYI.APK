import { getBackendConfig } from "./config";
import type { BackendClient, BackendHealth, BackendRequestInit } from "./types";

async function requestRegional<T>(path: string, init: BackendRequestInit = {}): Promise<T> {
  const config = getBackendConfig();
  if (!config.regionalApiBaseUrl) {
    throw new Error("Regional API is not configured. Set EXPO_PUBLIC_REGIONAL_API_BASE_URL.");
  }

  const { accessToken, headers, ...requestInit } = init;
  const response = await fetch(`${config.regionalApiBaseUrl}/${path.replace(/^\//, "")}`, {
    ...requestInit,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
  });
  if (!response.ok) throw new Error(`Regional API request failed (${response.status})`);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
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
