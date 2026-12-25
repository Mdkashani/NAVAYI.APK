import { and, desc, eq, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { audioContents, type AudioContent, type InsertUser, libraryItems, listeningHistory, userMemories, users } from "../drizzle/schema";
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
export async function listUserCreatedAudioContent(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  return db.select().from(audioContents).where(and(eq(audioContents.createdBy, userId), eq(audioContents.isPublished, true)))
    .orderBy(desc(audioContents.createdAt)).limit(100);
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
    id: libraryItems.id, contentId: audioContents.id, isFavorite: libraryItems.isFavorite, title: audioContents.title,
    subtitle: audioContents.subtitle, description: audioContents.description, kind: audioContents.kind,
    storageKey: audioContents.storageKey, artworkKey: audioContents.artworkKey,
    mimeType: audioContents.mimeType, durationSeconds: audioContents.durationSeconds, analysisTimeline: audioContents.analysisTimeline,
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
export async function setUserLibraryFavorite(userId: number, itemId: string, isFavorite: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.update(libraryItems).set({ isFavorite }).where(and(eq(libraryItems.userId, userId), eq(libraryItems.id, itemId)));
  const result = await db.select({ id: libraryItems.id, isFavorite: libraryItems.isFavorite }).from(libraryItems)
    .where(and(eq(libraryItems.userId, userId), eq(libraryItems.id, itemId))).limit(1);
  return result[0] ?? null;
}
export async function listUserListeningHistory(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  return db.select({
    id: audioContents.id, contentId: audioContents.id, positionSeconds: listeningHistory.positionSeconds,
    updatedAt: listeningHistory.updatedAt, title: audioContents.title, subtitle: audioContents.subtitle,
    description: audioContents.description, kind: audioContents.kind, storageKey: audioContents.storageKey,
    artworkKey: audioContents.artworkKey, mimeType: audioContents.mimeType, durationSeconds: audioContents.durationSeconds, analysisTimeline: audioContents.analysisTimeline,
  }).from(listeningHistory).innerJoin(audioContents, eq(listeningHistory.contentId, audioContents.id))
    .where(and(eq(listeningHistory.userId, userId), eq(audioContents.isPublished, true)))
    .orderBy(desc(listeningHistory.updatedAt)).limit(100);
}
export async function recordUserListeningHistory(userId: number, contentId: string, positionSeconds: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const content = await getPublishedAudioContent(contentId);
  if (!content) return null;
  await db.insert(listeningHistory).values({ id: crypto.randomUUID(), userId, contentId, positionSeconds })
    .onDuplicateKeyUpdate({ set: { positionSeconds, updatedAt: new Date() } });
  return { contentId, positionSeconds };
}
export async function listUserMemories(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  return db.select({ id: userMemories.id, title: userMemories.title, body: userMemories.body, createdAt: userMemories.createdAt })
    .from(userMemories).where(eq(userMemories.userId, userId)).orderBy(desc(userMemories.createdAt)).limit(100);
}
export async function createUserMemory(userId: number, title: string, body: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const id = crypto.randomUUID();
  await db.insert(userMemories).values({ id, userId, title, body });
  return { id, title, body };
}
export async function removeUserMemory(userId: number, memoryId: string): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  await db.delete(userMemories).where(and(eq(userMemories.userId, userId), eq(userMemories.id, memoryId)));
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


/** Only published catalog assets or assets owned by the authenticated user may be signed. */
export async function canAccessStorageKey(userId: number, key: string): Promise<boolean> {
  const database = await getDb();
  if (!database) throw new Error("Database is not configured");
  const result = await database.select({ id: audioContents.id }).from(audioContents)
    .where(and(
      or(eq(audioContents.storageKey, key), eq(audioContents.artworkKey, key)),
      or(eq(audioContents.isPublished, true), eq(audioContents.createdBy, userId)),
    ))
    .limit(1);
  return result.length > 0;
}


/** Invalidate all previously issued server JWTs for this account. */
export async function incrementUserSessionVersion(openId: string): Promise<number> {
  const database = await getDb();
  if (!database) throw new Error("Database is not configured");
  await database.update(users)
    .set({ sessionVersion: sql`${users.sessionVersion} + 1` })
    .where(eq(users.openId, openId));
  const result = await database.select({ sessionVersion: users.sessionVersion })
    .from(users).where(eq(users.openId, openId)).limit(1);
  if (!result[0]) throw new Error("User not found while revoking sessions");
  return result[0].sessionVersion;
}
