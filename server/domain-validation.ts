const CONTENT_KINDS = ["story", "soundscape", "meditation", "voice"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];
export type ContentListOptions = { kind?: ContentKind; limit: number };

export function parseContentListOptions(input: unknown): ContentListOptions {
  if (input === undefined || input === null) return { kind: undefined, limit: 40 };
  if (typeof input !== "object" || Array.isArray(input)) throw new Error("Content list input must be an object.");
  const value = input as Record<string, unknown>;
  let kind: ContentKind | undefined;
  if (value.kind !== undefined && value.kind !== null && value.kind !== "") {
    if (typeof value.kind !== "string" || !CONTENT_KINDS.includes(value.kind as ContentKind)) throw new Error("Unsupported content kind.");
    kind = value.kind as ContentKind;
  }
  const limit = value.limit === undefined ? 40 : value.limit;
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > 100) throw new Error("Content limit must be between 1 and 100.");
  return { kind, limit };
}
export function parseDisplayName(value: unknown): string {
  if (typeof value !== "string") throw new Error("Display name must be text.");
  const normalized = value.trim();
  if (!normalized) throw new Error("Display name is required.");
  if (normalized.length > 80) throw new Error("Display name must be 80 characters or fewer.");
  return normalized;
}
export function parseContentId(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Content ID is required.");
  const normalized = value.trim();
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(normalized)) throw new Error("Content ID is invalid.");
  return normalized;
}

export function parseListeningPosition(value: unknown): number {
  const position = value === undefined ? 0 : value;
  if (typeof position !== "number" || !Number.isInteger(position) || position < 0 || position > 86400) {
    throw new Error("Listening position must be between 0 and 86400 seconds.");
  }
  return position;
}
export function parseMemoryInput(input: unknown): { title: string; body: string } {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Memory input must be an object.");
  const value = input as Record<string, unknown>;
  if (typeof value.title !== "string" || !value.title.trim() || value.title.trim().length > 180) throw new Error("Memory title must contain 1 to 180 characters.");
  if (typeof value.body !== "string" || !value.body.trim() || value.body.trim().length > 10000) throw new Error("Memory body must contain 1 to 10000 characters.");
  return { title: value.title.trim(), body: value.body.trim() };
}
