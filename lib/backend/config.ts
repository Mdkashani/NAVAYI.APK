import Constants from "expo-constants";

import type { BackendMode } from "./types";
export { resolveBackendRegion } from "./routing";

type PublicRuntime = {
  backendMode?: BackendMode;
  globalProvider?: "supabase" | "nhost";
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  nhostSubdomain?: string;
  nhostRegion?: string;
  regionalApiBaseUrl?: string;
  apiBaseUrl?: string;
};

const runtime = (Constants.expoConfig?.extra ?? {}) as PublicRuntime;

const readPublic = (runtimeValue: string | undefined, envValue: string | undefined): string =>
  runtimeValue?.trim() || envValue?.trim() || "";

export function getBackendConfig() {
  const mode = (runtime.backendMode ?? process.env.EXPO_PUBLIC_BACKEND_MODE ?? "auto") as BackendMode;
  return {
    mode: ["auto", "global", "regional"].includes(mode) ? mode : "auto",
    globalProvider: runtime.globalProvider === "nhost" || process.env.EXPO_PUBLIC_GLOBAL_PROVIDER === "nhost"
      ? "nhost"
      : "supabase",
    supabaseUrl: readPublic(runtime.supabaseUrl, process.env.EXPO_PUBLIC_SUPABASE_URL),
    supabaseAnonKey: readPublic(runtime.supabaseAnonKey, process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
    nhostSubdomain: readPublic(runtime.nhostSubdomain, process.env.EXPO_PUBLIC_NHOST_SUBDOMAIN),
    nhostRegion: readPublic(runtime.nhostRegion, process.env.EXPO_PUBLIC_NHOST_REGION),
    regionalApiBaseUrl: readPublic(
      runtime.regionalApiBaseUrl ?? runtime.apiBaseUrl,
      process.env.EXPO_PUBLIC_REGIONAL_API_BASE_URL ?? process.env.EXPO_PUBLIC_API_BASE_URL,
    ).replace(/\/$/, ""),
  } as const;
}
