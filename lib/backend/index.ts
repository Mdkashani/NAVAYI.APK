import { getBackendConfig, resolveBackendRegion } from "./config";
import { createRegionalBackendClient } from "./regional";
import { createSupabaseBackendClient } from "./supabase";
import type { BackendClient, BackendMode } from "./types";

export * from "./config";
export * from "./types";
export { getSupabaseClient } from "./supabase";

export function createBackendClient(options: { mode?: BackendMode; preferredLocale?: string } = {}): BackendClient {
  const config = getBackendConfig();
  const mode = options.mode ?? config.mode;
  const region = resolveBackendRegion(mode, options.preferredLocale);
  return region === "regional" ? createRegionalBackendClient() : createSupabaseBackendClient();
}
