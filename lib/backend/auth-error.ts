export function isMissingAuthSessionError(error: { name?: string }): boolean {
  return error.name === "AuthSessionMissingError";
}
