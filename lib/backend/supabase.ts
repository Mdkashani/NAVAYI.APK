import "react-native-url-polyfill/auto";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getBackendConfig } from "./config";
import type { BackendClient, BackendHealth, BackendRequestInit } from "./types";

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
    throw new Error("Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY.");
  }

  const { accessToken, headers, ...requestInit } = init;
  const response = await fetch(`${config.supabaseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`, {
    ...requestInit,
    headers: {
      apikey: config.supabaseAnonKey,
      Authorization: `Bearer ${accessToken ?? config.supabaseAnonKey}`,
      "Content-Type": "application/json",
      ...headers,
    },
  });
  if (!response.ok) throw new Error(`Supabase request failed (${response.status})`);
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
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
