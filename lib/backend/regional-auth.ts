import { createRegionalBackendClient } from "./regional";
import { regionalSessionTokens } from "./regional-session";
import { createRegionalAuthRepositoryWithDependencies } from "./regional-auth-core";
import type { AuthRepository } from "./types";

export function createRegionalAuthRepository(): AuthRepository {
  return createRegionalAuthRepositoryWithDependencies(createRegionalBackendClient(), regionalSessionTokens);
}
