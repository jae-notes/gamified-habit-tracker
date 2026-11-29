import type {
  DailyTimeBudget,
  Difficulty,
  Frequency,
  StatType,
  VerificationMode,
} from "@/lib/types";

/**
 * Calibrated linear XP curve:
 * Lv 1->2 = 100 XP, Lv 2->3 = 130 XP, Lv 3->4 = 160 XP.
 * Fresh hero starts at Lv 1 (onboardingCompleted = false) so the 30-second
 * Guild Registration flow immediately personalizes their Guild Title and quests.
 */
export const DEFAULT_HERO_SEED = {
  name: "Aria",
  level: 1,
  currentXp: 0,
  totalXp: 0,
  hp: 100,
  maxHp: 100,
  streak: 0,
  str: 5,
  int: 5,
  wis: 5,
  vit: 5,
  ascendedSeen: false,
  occupation: "",
  guildTitle: "Novice Wanderer",
  dailyTimeBudget: "1h" as DailyTimeBudget,
  focusGoals: "",
  onboardingCompleted: false,
};

export interface SeedQuestInput {
  title: string;
  description: string;
  statType: StatType;
  difficulty: Difficulty;
  frequency: Frequency;
  verificationMode: VerificationMode;
}

/**
 * Neutral fallback quests used before Guild Registration is submitted.
 */
export const DEFAULT_QUESTS_SEED: SeedQuestInput[] = [
  {
    title: "Dawn Mobility Warmup",
    description:
      "Move your body for 15 minutes with stretching, a brisk walk, or bodyweight exercises.",
    statType: "STR",
    difficulty: "easy",
    frequency: "daily",
    verificationMode: "visual",
  },
  {
    title: "Focused Craft Study",
    description:
      "Spend 20 minutes learning something valuable for your craft and summarize your top takeaway.",
    statType: "INT",
    difficulty: "medium",
    frequency: "daily",
    verificationMode: "grounded",
  },
  {
    title: "Campfire Reflection",
    description:
      "Take 10 quiet minutes to reflect on one win and one focus priority for tomorrow.",
    statType: "WIS",
    difficulty: "easy",
    frequency: "daily",
    verificationMode: "reflection",
  },
  {
    title: "Nourishing Fuel",
    description:
      "Prepare a balanced, energizing meal or hydration routine to keep your vitality high.",
    statType: "VIT",
    difficulty: "easy",
    frequency: "daily",
    verificationMode: "visual",
  },
];

export const DEFAULT_LOG_SEED = null;
