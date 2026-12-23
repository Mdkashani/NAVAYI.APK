import type { BackendMode, BackendRegion } from "./types";

/**
 * Resolve provider selection without conflating UI language with network eligibility.
 * Auto mode stays global until a trusted server-side regional eligibility result exists.
 * An explicit regional mode is reserved for controlled testing/deployment configuration.
 */
export function resolveBackendRegion(mode: BackendMode, _preferredLocale?: string): BackendRegion {
  if (mode === "regional") return "regional";
  return "global";
}
