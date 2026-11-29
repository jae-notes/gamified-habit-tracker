import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const heroes = pgTable("heroes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),
  currentXp: integer("current_xp").notNull().default(0),
  totalXp: integer("total_xp").notNull().default(0),
  hp: integer("hp").notNull().default(100),
  maxHp: integer("max_hp").notNull().default(100),
  streak: integer("streak").notNull().default(0),
  str: integer("str").notNull().default(5),
  int: integer("int").notNull().default(5),
  wis: integer("wis").notNull().default(5),
  vit: integer("vit").notNull().default(5),
  ascendedSeen: boolean("ascended_seen").notNull().default(false),
  occupation: text("occupation").notNull().default(""),
  guildTitle: text("guild_title").notNull().default("Novice Wanderer"),
  dailyTimeBudget: text("daily_time_budget").notNull().default("1h"),
  focusGoals: text("focus_goals").notNull().default(""),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  lastActiveDate: text("last_active_date"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const quests = pgTable("quests", {
  id: serial("id").primaryKey(),
  heroId: integer("hero_id")
    .notNull()
    .references(() => heroes.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description").notNull(),
  statType: text("stat_type").notNull(), // 'STR' | 'INT' | 'WIS' | 'VIT'
  difficulty: text("difficulty").notNull(), // 'easy' | 'medium' | 'hard'
  frequency: text("frequency").notNull(), // 'daily' | 'weekly'
  verificationMode: text("verification_mode").notNull(), // 'visual' | 'grounded' | 'reflection'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const questLogs = pgTable("quest_logs", {
  id: serial("id").primaryKey(),
  questId: integer("quest_id")
    .notNull()
    .references(() => quests.id, { onDelete: "cascade" }),
  heroId: integer("hero_id")
    .notNull()
    .references(() => heroes.id, { onDelete: "cascade" }),
  proofText: text("proof_text").notNull(),
  hasImage: boolean("has_image").notNull().default(false),
  verified: boolean("verified").notNull().default(false),
  xpAwarded: integer("xp_awarded").notNull().default(0),
  gmComment: text("gm_comment").notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type HeroRow = typeof heroes.$inferSelect;
export type QuestRow = typeof quests.$inferSelect;
export type QuestLogRow = typeof questLogs.$inferSelect;
