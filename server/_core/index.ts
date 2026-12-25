import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { createCorsMiddleware } from "./cors";
import { clearLegacySessionCookie } from "./cookies";
import { registerRegionalAuthRoutes } from "./regionalAuth";
import { registerDomainRoutes } from "./domainRoutes";
import { ENV, validateServerEnvironment } from "./env";
import { createSecurityHeadersMiddleware } from "./security-headers";

async function startServer() {
  const invalidEnvironment = validateServerEnvironment(ENV);
  if (invalidEnvironment.length > 0) {
    throw new Error("Invalid production server configuration: " + invalidEnvironment.join(", "));
  }
  const app = express();
  const server = createServer(app);
  app.disable("x-powered-by");
  // Trust only the explicitly configured ingress hop count; production validation requires it.
  app.set("trust proxy", ENV.trustProxyHops ? Number(ENV.trustProxyHops) : false);

  app.use(createSecurityHeadersMiddleware(ENV.isProduction));
  app.use(createCorsMiddleware());
  app.use(clearLegacySessionCookie());

  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "100kb", extended: true, parameterLimit: 100 }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);
  registerRegionalAuthRoutes(app);
  registerDomainRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const port = parseInt(process.env.PORT || "3000");
  server.listen(port, () => {
    console.log("[api] server listening");
  });
}

startServer().catch(() => {
  console.error("[api] server failed to start");
});
