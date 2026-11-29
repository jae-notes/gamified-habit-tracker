export type StatType = "STR" | "INT" | "WIS" | "VIT";
export type Difficulty = "easy" | "medium" | "hard";
export type Frequency = "daily" | "weekly";
export type VerificationMode = "visual" | "grounded" | "reflection";
export type DailyTimeBudget = "30m" | "1h" | "2h+";
export type HpStatus = "healthy" | "fatigued" | "exhausted";
export type HeroTier =
  | "novice"
  | "adventurer"
  | "vanguard"
  | "champion"
  | "sovereign"
  | "legend"
  | "ascended";

export interface Hero {
  id: number;
  name: string;
  level: number;
  currentXp: number;
  totalXp: number;
  hp: number;
  maxHp: number;
  streak: number;
  str: number;
  int: number;
  wis: number;
  vit: number;
  ascendedSeen: boolean;
  occupation: string;
  guildTitle: string;
  dailyTimeBudget: DailyTimeBudget;
  focusGoals: string;
  onboardingCompleted: boolean;
  lastActiveDate: string | null;
  createdAt: string;
}

export interface Quest {
  id: number;
  heroId: number;
  title: string;
  description: string;
  statType: StatType;
  difficulty: Difficulty;
  frequency: Frequency;
  verificationMode: VerificationMode;
  isActive: boolean;
  createdAt: string;
  completedThisPeriod?: boolean;
  lastCompletedAt?: string | null;
}

export interface QuestDraft {
  title: string;
  description: string;
  statType: StatType;
  difficulty: Difficulty;
  frequency: Frequency;
  verificationMode: VerificationMode;
}

export interface QuestLog {
  id: number;
  questId: number;
  heroId: number;
  questTitle?: string;
  statType?: StatType;
  difficulty?: Difficulty;
  proofText: string;
  hasImage: boolean;
  verified: boolean;
  xpAwarded: number;
  gmComment: string;
  completedAt: string;
}

export interface AppConfigFlags {
  storageMode: "neon" | "local";
  hasGeminiApiKey: boolean;
  geminiModel: string;
}

export interface AppStateResponse {
  hero: Hero;
  quests: Quest[];
  logs: QuestLog[];
  config: AppConfigFlags;
  missedDayPenalty?: {
    missedDays: number;
    hpLost: number;
    streakReset: boolean;
  } | null;
}

export interface GmVerificationResult {
  verified: boolean;
  quality_score: number;
  xp_awarded: number;
  stat_gain: number;
  gm_comment: string;
  rejection_tip: string;
}

export interface LevelUpInfo {
  oldLevel: number;
  newLevel: number;
  oldTier: HeroTier;
  newTier: HeroTier;
  tierChanged: boolean;
  newMaxHp: number;
  secretAscensionUnlocked: boolean;
}

export interface VerifyQuestApiResponse {
  result: GmVerificationResult;
  usedMockGm: boolean;
  hpChange: number;
  streakMultiplier: number;
  recoveredFromExhaustion: boolean;
  hero: Hero;
  quests: Quest[];
  logs: QuestLog[];
  levelUp: LevelUpInfo | null;
}

export interface OnboardingApiResponse {
  guildTitle: string;
  gmWelcome: string;
  usedMockGm: boolean;
  state: AppStateResponse;
}

export interface AppraiseQuestApiResponse {
  statType: StatType;
  difficulty: Difficulty;
  verificationMode: VerificationMode;
  gmNote: string;
  usedMockGm: boolean;
}

export interface GenerateQuestsApiResponse {
  drafts: QuestDraft[];
  gmSummary: string;
  usedMockGm: boolean;
}
