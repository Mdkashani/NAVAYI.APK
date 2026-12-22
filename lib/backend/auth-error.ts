export function isMissingAuthSessionError(error: unknown): boolean {
  return typeof error === "object"
    && error !== null
    && "name" in error
    && error.name === "AuthSessionMissingError";
}
