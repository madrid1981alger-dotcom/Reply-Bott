import { pgTable, text, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guildsTable = pgTable("guilds", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon"),
  ownerId: text("owner_id").notNull(),
  prefix: text("prefix").notNull().default("!"),
  language: text("language").notNull().default("en"),
  welcomeChannelId: text("welcome_channel_id"),
  welcomeMessage: text("welcome_message"),
  leaveChannelId: text("leave_channel_id"),
  leaveMessage: text("leave_message"),
  logChannelId: text("log_channel_id"),
  modLogChannelId: text("mod_log_channel_id"),
  autoRoleId: text("auto_role_id"),
  antiSpam: boolean("anti_spam").notNull().default(false),
  antiLinks: boolean("anti_links").notNull().default(false),
  antiProfanity: boolean("anti_profanity").notNull().default(false),
  ticketCategoryId: text("ticket_category_id"),
  ticketLogChannelId: text("ticket_log_channel_id"),
  levelingEnabled: boolean("leveling_enabled").notNull().default(true),
  economyEnabled: boolean("economy_enabled").notNull().default(true),
  musicEnabled: boolean("music_enabled").notNull().default(true),
  settings: jsonb("settings").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertGuildSchema = createInsertSchema(guildsTable).omit({ createdAt: true, updatedAt: true });
export type InsertGuild = z.infer<typeof insertGuildSchema>;
export type Guild = typeof guildsTable.$inferSelect;
