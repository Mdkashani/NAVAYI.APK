import type { BackendMode, BackendRegion } from "./types";

/** Resolve the backend route without using network or device geolocation. */
export function resolveBackendRegion(mode: BackendMode, preferredLocale?: string): BackendRegion {
  if (mode === "global") return "global";
  if (mode === "regional") return "regional";

  // Auto mode uses language as a conservative default, not IP geolocation.
  // Users can later override this explicitly from Settings.
  return /^fa(?:-|$)/i.test(preferredLocale ?? "") ? "regional" : "global";
}
