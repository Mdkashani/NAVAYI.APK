export const ENV = {
  appId: process.env.MANUS_PROJECT_ID ?? process.env.VITE_APP_ID ?? "",
  cookieSecret: process.env.MANUS_JWT_SECRET ?? process.env.JWT_SECRET ?? "",
  databaseUrl: process.env.DATABASE_URL ?? "",
  oAuthServerUrl: process.env.MANUS_OAUTH_API_URL ?? process.env.OAUTH_SERVER_URL ?? "",
  ownerOpenId: process.env.OWNER_OPEN_ID ?? "",
  isProduction: process.env.NODE_ENV === "production",
  trustProxyHops: process.env.TRUST_PROXY_HOPS ?? "",
  forgeApiUrl: process.env.BUILT_IN_FORGE_API_URL ?? "",
  forgeApiKey: process.env.BUILT_IN_FORGE_API_KEY ?? "",
};


export type ServerEnvironmentValidationInput = {
  isProduction: boolean;
  cookieSecret: string;
  databaseUrl: string;
  appId: string;
  forgeApiUrl: string;
  forgeApiKey: string;
  oAuthServerUrl?: string;
  trustProxyHops: string;
};

/** Validate only configuration that can be proven from process environment at startup. */
export function validateServerEnvironment(config: ServerEnvironmentValidationInput): string[] {
  if (!config.isProduction) return [];
  const invalid: string[] = [];
  if (config.cookieSecret.trim().length < 32) invalid.push("cookieSecret");
  if (!config.databaseUrl.trim()) invalid.push("databaseUrl");
  if (!config.appId.trim()) invalid.push("appId");
  const proxyHops = Number(config.trustProxyHops);
  if (!Number.isInteger(proxyHops) || proxyHops < 1 || proxyHops > 5) invalid.push("trustProxyHops");

  const validateHttpsUrl = (value: string, field: string) => {
    if (!value) return;
    try {
      if (new URL(value).protocol !== "https:") invalid.push(field);
    } catch {
      invalid.push(field);
    }
  };
  validateHttpsUrl(config.forgeApiUrl, "forgeApiUrl");
  validateHttpsUrl(config.oAuthServerUrl ?? "", "oAuthServerUrl");
  if (Boolean(config.forgeApiUrl.trim()) !== Boolean(config.forgeApiKey.trim())) {
    invalid.push(config.forgeApiUrl.trim() ? "forgeApiKey" : "forgeApiUrl");
  }
  return [...new Set(invalid)];
}
