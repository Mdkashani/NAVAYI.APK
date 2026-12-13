import { useMemo } from "react";

import { createBackendClient } from "@/lib/backend";
import type { BackendMode } from "@/lib/backend";

export function useBackend(options: { mode?: BackendMode; preferredLocale?: string } = {}) {
  return useMemo(
    () => createBackendClient(options),
    [options.mode, options.preferredLocale],
  );
}
