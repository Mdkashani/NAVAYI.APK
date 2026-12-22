/** Merge Fetch RequestInit headers without losing Headers or tuple-array inputs. */
export function mergeRequestHeaders(defaults: HeadersInit, overrides?: HeadersInit): Headers {
  const merged = new Headers(defaults);
  if (overrides) {
    new Headers(overrides).forEach((value, key) => merged.set(key, value));
  }
  return merged;
}
