import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";

export const oauthTokens = sqliteTable("oauth_tokens", {
  provider: text("provider").primaryKey(),
  accessToken: text("access_token").notNull(),
  refreshToken: text("refresh_token"),
  expiresAt: integer("expires_at"),
  scope: text("scope"),
});

export const groceries = sqliteTable("groceries", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  purchased: integer("purchased").notNull().default(0),
  createdAt: integer("created_at")
    .notNull()
    .$defaultFn(() => Date.now()),
});

export const calendarChannels = sqliteTable("calendar_channels", {
  channelId: text("channel_id").primaryKey(),
  resourceId: text("resource_id").notNull(),
  calendarId: text("calendar_id").notNull(),
  expiresAt: integer("expires_at").notNull(),
});

export const voiceLog = sqliteTable("voice_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  transcript: text("transcript").notNull(),
  response: text("response").notNull(),
  latencyMs: integer("latency_ms").notNull(),
  createdAt: integer("created_at")
    .notNull()
    .$defaultFn(() => Date.now()),
});

export const ambientCache = sqliteTable("ambient_cache", {
  path: text("path").primaryKey(),
  shownAt: integer("shown_at").notNull().default(0),
});
