import { getBackendConfig, resolveBackendRegion } from "./config";
import { createAuthRepository } from "./auth";
import { createRegionalBackendClient } from "./regional";
import { createSupabaseBackendClient } from "./supabase";
import type { BackendClient, BackendMode } from "./types";

export * from "./config";
export * from "./auth";
export * from "./preferences";
export * from "./types";
export * from "./services";
export * from "./transport";
export { getSupabaseClient } from "./supabase";

export function createBackendClient(options: { mode?: BackendMode; preferredLocale?: string } = {}): BackendClient {
  const config = getBackendConfig();
  const mode = options.mode ?? config.mode;
  const region = resolveBackendRegion(mode, options.preferredLocale);
  return region === "regional" ? createRegionalBackendClient() : createSupabaseBackendClient();
}

export function createBackendAuthRepository(options: { mode?: BackendMode; preferredLocale?: string } = {}) {
  const config = getBackendConfig();
  const mode = options.mode ?? config.mode;
  const region = resolveBackendRegion(mode, options.preferredLocale);
  return createAuthRepository(region);
}
