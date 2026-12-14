import { useEffect, useMemo, useState } from "react";

import { createBackendClient, getBackendModeOverride } from "@/lib/backend";
import type { BackendMode } from "@/lib/backend";

export function useBackend(options: { mode?: BackendMode; preferredLocale?: string } = {}) {
  const [storedOverride, setStoredOverride] = useState<BackendMode | null>(null);

  useEffect(() => {
    getBackendModeOverride().then(setStoredOverride).catch(() => setStoredOverride(null));
  }, []);

  const mode = options.mode ?? storedOverride ?? undefined;
  return useMemo(
    () => createBackendClient({ ...options, mode }),
    [mode, options.preferredLocale],
  );
}
