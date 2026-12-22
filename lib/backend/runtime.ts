import { createBackendAuthRepository, createBackendClient, createBackendServices, getBackendConfig, getBackendModeOverride } from "./index";
import type { BackendServices } from "./services";
export async function getAppBackendServices(): Promise<BackendServices> {
  const override = await getBackendModeOverride();
  const mode = override ?? getBackendConfig().mode;
  const preferredLocale = Intl.DateTimeFormat().resolvedOptions().locale || "en-US";
  return createBackendServices(createBackendClient({ mode, preferredLocale }), createBackendAuthRepository({ mode, preferredLocale }));
}