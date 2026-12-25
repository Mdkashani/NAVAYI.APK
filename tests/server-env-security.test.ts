import { describe, expect, it } from "vitest";
import { validateServerEnvironment } from "../server/_core/env";

const validProduction = {
  isProduction: true,
  cookieSecret: "a-production-secret-with-at-least-32-characters",
  databaseUrl: "mysql://navayi:secret@db.example.test/navayi",
  appId: "navayi-production",
  trustProxyHops: "1",
  forgeApiUrl: "https://forge.example.test",
  forgeApiKey: "server-only-key",
};

describe("production server environment validation", () => {
  it("accepts a complete production configuration", () => {
    expect(validateServerEnvironment(validProduction)).toEqual([]);
  });

  it("rejects missing or weak JWT signing secrets", () => {
    expect(validateServerEnvironment({ ...validProduction, cookieSecret: "" })).toContain("cookieSecret");
    expect(validateServerEnvironment({ ...validProduction, cookieSecret: "short" })).toContain("cookieSecret");
  });

  it("rejects missing or invalid trusted proxy hop configuration", () => {
    expect(validateServerEnvironment({ ...validProduction, trustProxyHops: "" })).toContain("trustProxyHops");
    expect(validateServerEnvironment({ ...validProduction, trustProxyHops: "not-a-number" })).toContain("trustProxyHops");
  });

  it("rejects missing database and project identity configuration", () => {
    expect(validateServerEnvironment({ ...validProduction, databaseUrl: "" })).toContain("databaseUrl");
    expect(validateServerEnvironment({ ...validProduction, appId: "" })).toContain("appId");
  });

  it("requires HTTPS for configured storage endpoints and paired storage credentials", () => {
    expect(validateServerEnvironment({ ...validProduction, forgeApiUrl: "http://forge.example.test" })).toContain("forgeApiUrl");
    expect(validateServerEnvironment({ ...validProduction, forgeApiKey: "" })).toContain("forgeApiKey");
  });

  it("does not block local development configuration", () => {
    expect(validateServerEnvironment({ ...validProduction, isProduction: false, cookieSecret: "", databaseUrl: "", appId: "" })).toEqual([]);
  });
});
