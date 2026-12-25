import type { Express, Request, RequestHandler } from "express";
import * as db from "../db";
import { storageGetSignedUrl } from "../storage";
import { sdk } from "./sdk";

export type StorageProxyDependencies = {
  authenticate(req: Request): Promise<{ id: number }>;
  canAccess(userId: number, key: string): Promise<boolean>;
  getSignedUrl(key: string): Promise<string>;
};

export function createStorageProxyHandler(dependencies: StorageProxyDependencies): RequestHandler {
  return async (req, res) => {
    const key = (req.params as Record<string, string>)[0];
    if (!key || key.length > 1024 || key.startsWith("/") || key.includes("\\") ||
      key.split("/").some((part) => !part || part === "." || part === "..")) {
      res.status(400).send("Invalid storage key");
      return;
    }

    let user: { id: number };
    try {
      user = await dependencies.authenticate(req);
    } catch {
      res.status(401).send("Authentication required");
      return;
    }

    let allowed = false;
    try {
      allowed = await dependencies.canAccess(user.id, key);
    } catch {
      res.status(503).send("Storage authorization unavailable");
      return;
    }
    if (!allowed) {
      // Use 404 to avoid confirming whether a private object exists.
      res.status(404).send("Storage object not found");
      return;
    }

    try {
      const url = await dependencies.getSignedUrl(key);
      if (!url) {
        res.status(502).send("Empty signed URL from backend");
        return;
      }
      res.set("Cache-Control", "no-store");
      res.redirect(307, url);
    } catch {
      console.error("[StorageProxy] failed");
      res.status(502).send("Storage proxy error");
    }
  };
}

export function registerStorageProxy(app: Express, overrides?: StorageProxyDependencies) {
  const dependencies: StorageProxyDependencies = overrides ?? {
    authenticate: (req) => sdk.authenticateRequest(req),
    canAccess: (userId, key) => db.canAccessStorageKey(userId, key),
    getSignedUrl: (key) => storageGetSignedUrl(key),
  };
  app.get("/manus-storage/*", createStorageProxyHandler(dependencies));
}
