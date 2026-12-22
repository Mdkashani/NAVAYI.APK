import { getBackendConfig } from "./config";
import type { BackendClient, BackendHealth, BackendRequestInit } from "./types";
import { createRequestExecutor } from "./transport";

async function requestRegional<T>(path: string, init: BackendRequestInit = {}): Promise<T> {
  const config = getBackendConfig();
  if (!config.regionalApiBaseUrl) {
    throw new Error("Regional API is not configured. Set EXPO_PUBLIC_REGIONAL_API_BASE_URL.");
  }
  const { accessToken, headers, ...requestInit } = init;
  const request = createRequestExecutor();
  return request<T>(`${config.regionalApiBaseUrl}/${path.replace(/^\\//, "")}`, {
    ...requestInit,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
  });
}
