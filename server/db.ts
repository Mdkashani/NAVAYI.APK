import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { audioContents, type AudioContent, type InsertUser, libraryItems, users } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); }
    catch { console.warn("[Database] Failed to connect"); _db = null; }
  }
  return _db;
}
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = "admin"; updateSet.role = "admin"; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) { console.error("[Database] Failed to upsert user"); throw error; }
}
export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot get user: database not available"); return undefined; }
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}
export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result[0];
}
export async function createRegionalUser(input: { openId: string; email: string; name: string; passwordHash: string }) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.insert(users).values({ ...input, loginMethod: "regional-email", lastSignedIn: new Date() });
  return getUserByOpenId(input.openId);
}
export async function listPublishedAudioContent(kind?: string, limit = 40) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const where = kind
    ? and(eq(audioContents.isPublished, true), eq(audioContents.kind, kind as AudioContent["kind"]))
    : eq(audioContents.isPublished, true);
  return db.select().from(audioContents).where(where).orderBy(desc(audioContents.createdAt)).limit(limit);
}
export async function getPublishedAudioContent(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const result = await db.select().from(audioContents).where(and(eq(audioContents.id, id), eq(audioContents.isPublished, true))).limit(1);
  return result[0] ?? null;
}
export async function listUserLibrary(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  return db.select({
    id: libraryItems.id, contentId: audioContents.id, title: audioContents.title,
    subtitle: audioContents.subtitle, description: audioContents.description, kind: audioContents.kind,
    storageKey: audioContents.storageKey, artworkKey: audioContents.artworkKey,
    mimeType: audioContents.mimeType, durationSeconds: audioContents.durationSeconds,
  }).from(libraryItems).innerJoin(audioContents, eq(libraryItems.contentId, audioContents.id))
    .where(and(eq(libraryItems.userId, userId), eq(audioContents.isPublished, true)))
    .orderBy(desc(libraryItems.createdAt));
}
export async function addUserLibraryItem(userId: number, contentId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const content = await getPublishedAudioContent(contentId);
  if (!content) return null;
  const existing = await db.select().from(libraryItems).where(and(eq(libraryItems.userId, userId), eq(libraryItems.contentId, contentId))).limit(1);
  if (!existing[0]) await db.insert(libraryItems).values({ id: crypto.randomUUID(), userId, contentId });
  const result = await db.select().from(libraryItems).where(and(eq(libraryItems.userId, userId), eq(libraryItems.contentId, contentId))).limit(1);
  return result[0] ?? null;
}
export async function removeUserLibraryItem(userId: number, itemId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.delete(libraryItems).where(and(eq(libraryItems.userId, userId), eq(libraryItems.id, itemId)));
}
export async function updateUserDisplayName(userId: number, displayName: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.update(users).set({ name: displayName }).where(eq(users.id, userId));
  const result = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return result[0] ?? null;
}
