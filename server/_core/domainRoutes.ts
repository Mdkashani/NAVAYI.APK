import type { Express, Request, Response } from "express";
import * as db from "../db";
import { storageGetSignedUrl } from "../storage";
import { sdk } from "./sdk";
import { parseContentId, parseContentListOptions, parseDisplayName } from "../domain-validation";

async function signedUrl(key: string | null | undefined): Promise<string | null> {
  if (!key) return null;
  try { return await storageGetSignedUrl(key); } catch { return null; }
}
async function presentContent(item: {
  id: string; contentId?: string; title: string; subtitle: string | null; description?: string | null; kind: string;
  storageKey: string; artworkKey: string | null; mimeType: string; durationSeconds: number | null;
}) {
  const [audioUrl, artworkUrl] = await Promise.all([signedUrl(item.storageKey), signedUrl(item.artworkKey)]);
  return { id: item.id, contentId: item.contentId ?? item.id, title: item.title, subtitle: item.subtitle, description: item.description ?? null,
    kind: item.kind, audioUrl, artworkUrl, mimeType: item.mimeType, durationSeconds: item.durationSeconds };
}
async function requireUser(req: Request, res: Response) {
  try { return await sdk.authenticateRequest(req); }
  catch { res.status(401).json({ error: "Authentication required." }); return null; }
}
function unavailable(res: Response) {
  return res.status(503).json({ error: "NAVAYI domain service is unavailable. Check database and storage configuration." });
}
export function registerDomainRoutes(app: Express) {
  const listContent = async (req: Request, res: Response, fixedKind?: "soundscape") => {
    try {
      const input = req.method === "POST" ? req.body : { kind: req.query.kind, limit: req.query.limit === undefined ? undefined : Number(req.query.limit) };
      const options = parseContentListOptions(fixedKind ? { ...(input ?? {}), kind: fixedKind } : input);
      const rows = await db.listPublishedAudioContent(options.kind, options.limit);
      return res.json(await Promise.all(rows.map(presentContent)));
    } catch (error) {
      if (error instanceof Error && /input|kind|limit/i.test(error.message)) return res.status(400).json({ error: error.message });
      return unavailable(res);
    }
  };
  app.get("/api/content", (req, res) => listContent(req, res));
  app.post("/api/content", (req, res) => listContent(req, res));
  app.get("/api/content/:id", async (req, res) => {
    try {
      const item = await db.getPublishedAudioContent(parseContentId(req.params.id));
      return item ? res.json(await presentContent(item)) : res.status(404).json({ error: "Content not found." });
    } catch (error) {
      if (error instanceof Error && /invalid|required/i.test(error.message)) return res.status(400).json({ error: error.message });
      return unavailable(res);
    }
  });
  app.get("/api/soundscapes", (req, res) => listContent(req, res, "soundscape"));
  app.post("/api/soundscapes", (req, res) => listContent(req, res, "soundscape"));
  app.get("/api/soundscapes/:id", async (req, res) => {
    try {
      const item = await db.getPublishedAudioContent(parseContentId(req.params.id));
      if (!item || item.kind !== "soundscape") return res.status(404).json({ error: "Soundscape not found." });
      return res.json(await presentContent(item));
    } catch (error) {
      if (error instanceof Error && /invalid|required/i.test(error.message)) return res.status(400).json({ error: error.message });
      return unavailable(res);
    }
  });
  app.get("/api/library", async (req, res) => {
    const user = await requireUser(req, res); if (!user) return;
    try { const items = await db.listUserLibrary(user.id); return res.json(await Promise.all(items.map(presentContent))); }
    catch { return unavailable(res); }
  });
  app.post("/api/library", async (req, res) => {
    const user = await requireUser(req, res); if (!user) return;
    try {
      const contentId = parseContentId(req.body?.contentId);
      const item = await db.addUserLibraryItem(user.id, contentId);
      if (!item) return res.status(404).json({ error: "Published content not found." });
      return res.status(201).json({ id: item.id, contentId: item.contentId });
    } catch (error) {
      if (error instanceof Error && /invalid|required/i.test(error.message)) return res.status(400).json({ error: error.message });
      return unavailable(res);
    }
  });
  app.delete("/api/library/:id", async (req, res) => {
    const user = await requireUser(req, res); if (!user) return;
    try { await db.removeUserLibraryItem(user.id, parseContentId(req.params.id)); return res.status(204).send(); }
    catch (error) {
      if (error instanceof Error && /invalid|required/i.test(error.message)) return res.status(400).json({ error: error.message });
      return unavailable(res);
    }
  });
  app.get("/api/profile/me", async (req, res) => {
    const user = await requireUser(req, res); if (!user) return;
    return res.json({ id: user.openId, email: user.email, displayName: user.name, provider: "regional-api" });
  });
  app.patch("/api/profile/me", async (req, res) => {
    const user = await requireUser(req, res); if (!user) return;
    try {
      const updated = await db.updateUserDisplayName(user.id, parseDisplayName(req.body?.displayName));
      if (!updated) return res.status(404).json({ error: "Profile not found." });
      return res.json({ id: updated.openId, email: updated.email, displayName: updated.name, provider: "regional-api" });
    } catch (error) {
      if (error instanceof Error && /text|required|characters/i.test(error.message)) return res.status(400).json({ error: error.message });
      return unavailable(res);
    }
  });
}
