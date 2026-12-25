import { boolean, index, int, json, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";

/** Core account table. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  sessionVersion: int("sessionVersion").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const audioContents = mysqlTable("audio_contents", {
  id: varchar("id", { length: 36 }).primaryKey(),
  title: varchar("title", { length: 180 }).notNull(),
  subtitle: varchar("subtitle", { length: 240 }),
  description: text("description"),
  kind: mysqlEnum("kind", ["story", "soundscape", "meditation", "voice"]).default("soundscape").notNull(),
  storageKey: varchar("storageKey", { length: 1024 }).notNull(),
  artworkKey: varchar("artworkKey", { length: 1024 }),
  mimeType: varchar("mimeType", { length: 100 }).default("audio/mpeg").notNull(),
  durationSeconds: int("durationSeconds"),
  analysisTimeline: json("analysisTimeline"),
  isPublished: boolean("isPublished").default(false).notNull(),
  createdBy: int("createdBy").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  publishedKindIdx: index("audio_contents_published_kind_idx").on(table.isPublished, table.kind),
  createdAtIdx: index("audio_contents_created_at_idx").on(table.createdAt),
}));

export const libraryItems = mysqlTable("library_items", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  contentId: varchar("contentId", { length: 36 }).notNull().references(() => audioContents.id, { onDelete: "cascade" }),
  isFavorite: boolean("isFavorite").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userContentUnique: uniqueIndex("library_items_user_content_unique").on(table.userId, table.contentId),
  userCreatedAtIdx: index("library_items_user_created_at_idx").on(table.userId, table.createdAt),
}));

export const listeningHistory = mysqlTable("listening_history", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  contentId: varchar("contentId", { length: 36 }).notNull().references(() => audioContents.id, { onDelete: "cascade" }),
  positionSeconds: int("positionSeconds").default(0).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userContentUnique: uniqueIndex("listening_history_user_content_unique").on(table.userId, table.contentId),
  userUpdatedAtIdx: index("listening_history_user_updated_at_idx").on(table.userId, table.updatedAt),
}));

export const userMemories = mysqlTable("user_memories", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 120 }).notNull(),
  body: text("body").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userCreatedAtIdx: index("user_memories_user_created_at_idx").on(table.userId, table.createdAt),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AudioContent = typeof audioContents.$inferSelect;
export type InsertAudioContent = typeof audioContents.$inferInsert;
export type LibraryItem = typeof libraryItems.$inferSelect;
