import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import type { Express, Request, Response } from "express";
import { promisify } from "node:util";

import * as db from "../db";
import { sdk } from "./sdk";

const scrypt = promisify(scryptCallback);

type Credentials = { email?: unknown; password?: unknown; name?: unknown };

function readCredentials(req: Request): { email: string; password: string; name: string } {
  const body = (req.body ?? {}) as Credentials;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" && body.name.trim() ? body.name.trim() : email.split("@")[0] || "NAVAYI listener";
  if (!email || !email.includes("@") || password.length < 8) {
    throw new Error("A valid email and a password with at least 8 characters are required.");
  }
  return { email, password, name };
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [salt, encoded] = stored.split(":");
  if (!salt || !encoded) return false;
  const expected = Buffer.from(encoded, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

function bearerToken(req: Request) {
  const header = req.headers.authorization;
  return typeof header === "string" && header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

function sessionResponse(token: string, user: { id: number; email: string | null; name: string | null; openId: string }) {
  return {
    accessToken: token,
    user: {
      id: user.openId,
      email: user.email,
      displayName: user.name,
      provider: "regional-api" as const,
    },
  };
}

export function registerRegionalAuthRoutes(app: Express) {
  app.get("/api/regional/health", (_req, res) => {
    res.json({ ok: true, provider: "regional-api", region: "regional", timestamp: new Date().toISOString() });
  });

  app.get("/api/regional/auth/session", async (req, res) => {
    const token = bearerToken(req);
    if (!token) return res.json(null);
    try {
      const user = await sdk.authenticateRequest(req);
      return res.json(sessionResponse(token, user));
    } catch {
      return res.json(null);
    }
  });

  app.post("/api/regional/auth/sign-up", async (req, res) => {
    try {
      const { email, password, name } = readCredentials(req);
      if (await db.getUserByEmail(email)) return res.status(409).json({ error: "An account with this email already exists." });
      const user = await db.createRegionalUser({
        openId: `regional_${randomUUID()}`,
        email,
        name,
        passwordHash: await hashPassword(password),
      });
      if (!user) return res.status(500).json({ error: "Regional account could not be created." });
      const token = await sdk.createSessionToken(user.openId, { name: user.name ?? name });
      return res.status(201).json(sessionResponse(token, user));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Regional sign-up failed.";
      return res.status(message.includes("required") ? 400 : 503).json({ error: message });
    }
  });

  app.post("/api/regional/auth/sign-in", async (req, res) => {
    try {
      const { email, password } = readCredentials(req);
      const user = await db.getUserByEmail(email);
      if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
        return res.status(401).json({ error: "Email or password is incorrect." });
      }
      await db.upsertUser({ openId: user.openId, lastSignedIn: new Date() });
      const token = await sdk.createSessionToken(user.openId, { name: user.name ?? email });
      return res.json(sessionResponse(token, user));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Regional sign-in failed.";
      return res.status(message.includes("required") ? 400 : 503).json({ error: message });
    }
  });

  app.post("/api/regional/auth/sign-out", (_req: Request, res: Response) => {
    res.status(204).send();
  });
}
