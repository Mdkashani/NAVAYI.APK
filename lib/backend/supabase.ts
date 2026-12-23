import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getBackendConfig } from "./config";
import type { BackendClient, BackendHealth, BackendRequestInit } from "./types";
import { createRequestExecutor } from "./transport";
import { resolveBearerToken } from "./bearer-token";
import { mergeRequestHeaders } from "./request-headers";

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  const config = getBackendConfig();
  if (!config.supabaseUrl || !config.supabaseAnonKey) return null;
  if (!supabaseClient) {
    supabaseClient = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return supabaseClient;
}

async function requestSupabase<T>(path: string, init: BackendRequestInit = {}): Promise<T> {
  const config = getBackendConfig();
  if (!config.supabaseUrl || !config.supabaseAnonKey) {
    throw new Error("Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or the legacy anon key).");
  }
  const { accessToken, headers, ...requestInit } = init;
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error("Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or the legacy anon key).");
  }
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  const bearerToken = resolveBearerToken(accessToken, sessionData.session?.access_token, config.supabaseAnonKey);
  const request = createRequestExecutor();
  return request<T>(`${config.supabaseUrl.replace(/\/$/, "")}/functions/v1/navayi-content-api/${path.replace(/^\//, "")}`, {
    ...requestInit,
    headers: mergeRequestHeaders({
      apikey: config.supabaseAnonKey,
      Authorization: `Bearer ${bearerToken}`,
      "Content-Type": "application/json",
    }, headers),
  });
}


export function createSupabaseBackendClient(): BackendClient {
  const config = getBackendConfig();
  const isConfigured = Boolean(config.supabaseUrl && config.supabaseAnonKey);
  const health = async (): Promise<BackendHealth> => ({
    ok: isConfigured,
    provider: "supabase",
    region: "global",
    configured: isConfigured,
    checkedAt: new Date().toISOString(),
  });

  return {
    provider: "supabase",
    region: "global",
    baseUrl: config.supabaseUrl,
    isConfigured,
    request: requestSupabase,
    health,
  };
}
