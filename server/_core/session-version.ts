/**
 * Legacy tokens without a sessionVersion are treated as version zero.
 * Incrementing the account's stored version invalidates all previously issued tokens.
 */
export function isSessionVersionCurrent(tokenVersion: unknown, userVersion: number): boolean {
  const version = tokenVersion === undefined ? 0 : tokenVersion;
  return Number.isInteger(version) && typeof version === "number" && version >= 0 &&
    Number.isInteger(userVersion) && userVersion >= 0 && version === userVersion;
}
