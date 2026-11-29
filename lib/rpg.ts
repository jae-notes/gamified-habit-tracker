import type {
  DailyTimeBudget,
  Difficulty,
  Frequency,
  Hero,
  HeroTier,
  HpStatus,
  LevelUpInfo,
  StatType,
  VerificationMode,
} from "./types";

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  {
    label: string;
    baseXp: number;
    baseStatGain: number;
    hpHeal: number;
    badgeClass: string;
  }
> = {
  easy: {
    label: "EASY",
    baseXp: 30,
    baseStatGain: 1,
    hpHeal: 10,
    badgeClass: "bg-emerald-950/90 text-emerald-300 border-emerald-500/70",
  },
  medium: {
    label: "MEDIUM",
    baseXp: 60,
    baseStatGain: 2,
    hpHeal: 15,
    badgeClass: "bg-amber-950/90 text-amber-300 border-amber-500/70",
  },
  hard: {
    label: "HARD",
    baseXp: 100,
    baseStatGain: 3,
    hpHeal: 20,
    badgeClass: "bg-rose-950/90 text-rose-300 border-rose-500/70",
  },
};

export const STAT_CONFIG: Record<
  StatType,
  {
    label: string;
    fullName: string;
    weaponName: string;
    color: string;
    bgBar: string;
    badgeClass: string;
  }
> = {
  STR: {
    label: "STR",
    fullName: "Strength",
    weaponName: "Pixel Greatsword",
    color: "#fb7185",
    bgBar: "bg-rose-500",
    badgeClass: "bg-rose-950/80 text-rose-300 border-rose-500/60",
  },
  INT: {
    label: "INT",
    fullName: "Intelligence",
    weaponName: "Glowing Arcane Staff",
    color: "#38bdf8",
    bgBar: "bg-sky-400",
    badgeClass: "bg-sky-950/80 text-sky-300 border-sky-400/60",
  },
  WIS: {
    label: "WIS",
    fullName: "Wisdom",
    weaponName: "Floating Mystic Orb",
    color: "#c084fc",
    bgBar: "bg-purple-400",
    badgeClass: "bg-purple-950/80 text-purple-300 border-purple-400/60",
  },
  VIT: {
    label: "VIT",
    fullName: "Vitality",
    weaponName: "Tower Shield",
    color: "#4ade80",
    bgBar: "bg-emerald-400",
    badgeClass: "bg-emerald-950/80 text-emerald-300 border-emerald-400/60",
  },
};

export const VERIFICATION_MODE_CONFIG: Record<
  VerificationMode,
  {
    label: string;
    shortLabel: string;
    description: string;
    badgeClass: string;
  }
> = {
  visual: {
    label: "Visual Proof",
    shortLabel: "VISUAL",
    description: "Upload a photo of your completed habit + optional note.",
    badgeClass: "bg-cyan-950/80 text-cyan-300 border-cyan-500/60",
  },
  grounded: {
    label: "Grounded Study",
    shortLabel: "GROUNDED",
    description:
      "Upload photo proof AND write a 2–3 sentence summary cross-checked by the GM.",
    badgeClass: "bg-indigo-950/80 text-indigo-300 border-indigo-400/60",
  },
  reflection: {
    label: "Reflection",
    shortLabel: "REFLECT",
    description: "Write a concrete personal reflection (no one-word answers).",
    badgeClass: "bg-fuchsia-950/80 text-fuchsia-300 border-fuchsia-400/60",
  },
};

export const TIER_CONFIG: Record<
  HeroTier,
  {
    title: string;
    minLevel: number;
    realm: string;
    armorDesc: string;
    accentColor: string;
    isSecret?: boolean;
  }
> = {
  novice: {
    title: "NOVICE",
    minLevel: 1,
    realm: "Starry Campfire Village",
    armorDesc: "Traveler's Cloth Tunic",
    accentColor: "#fbbf24",
  },
  adventurer: {
    title: "ADVENTURER",
    minLevel: 10,
    realm: "Misty Emerald Forest",
    armorDesc: "Leather Armor & Guild Cloak",
    accentColor: "#34d399",
  },
  vanguard: {
    title: "VANGUARD",
    minLevel: 20,
    realm: "Highland Stone Fortress",
    armorDesc: "Steel Armor & Apprentice Robe",
    accentColor: "#60a5fa",
  },
  champion: {
    title: "CHAMPION",
    minLevel: 30,
    realm: "Twilight Ancient Ruins",
    armorDesc: "Rune-Etched Battle Plate",
    accentColor: "#a78bfa",
  },
  sovereign: {
    title: "SOVEREIGN",
    minLevel: 40,
    realm: "Stormy Snowy Mountain Peak",
    armorDesc: "Obsidian & Gold Royal Regalia",
    accentColor: "#f59e0b",
  },
  legend: {
    title: "LEGEND",
    minLevel: 50,
    realm: "Floating Aurora Citadel",
    armorDesc: "Neon Artifact Armor & Crown",
    accentColor: "#22d3ee",
  },
  ascended: {
    title: "ASCENDED",
    minLevel: 100,
    realm: "Cosmic Deep-Space Nebula",
    armorDesc: "Celestial Prismatic Wings",
    accentColor: "#f472b6",
    isSecret: true,
  },
};

const VALID_TIME_BUDGETS: DailyTimeBudget[] = ["30m", "1h", "2h+"];

export function normalizeTimeBudget(value: unknown): DailyTimeBudget {
  if (typeof value === "string" && VALID_TIME_BUDGETS.includes(value as DailyTimeBudget)) {
    return value as DailyTimeBudget;
  }
  return "1h";
}

/**
 * Calibrated linear XP curve:
 * Lv 1->2 = 100, Lv 2->3 = 130, Lv 3->4 = 160, ...
 */
export function xpForNextLevel(level: number): number {
  return 100 + 30 * (Math.max(1, level) - 1);
}

export function maxHpForLevel(level: number): number {
  return 100 + (Math.max(1, level) - 1) * 15;
}

export function getStreakMultiplier(streak: number): number {
  const safeStreak = Math.max(0, streak);
  return Math.min(2.0, Number((1 + safeStreak * 0.1).toFixed(2)));
}

export function getHpPercent(hp: number, maxHp: number): number {
  const safeMax = Math.max(1, maxHp);
  return Math.max(0, Math.min(100, Math.round((hp / safeMax) * 100)));
}

/**
 * 3-state HP thresholds calibrated around 20% missed-day penalty:
 * - healthy:   hpPct > 40%
 * - fatigued:  20% < hpPct <= 40% (1 missed day away from Exhausted)
 * - exhausted: hpPct <= 20% (pauses streak XP multiplier to 1.0x until recovered)
 */
export function getHpStatus(hp: number, maxHp: number): HpStatus {
  const ratio = hp / Math.max(1, maxHp);
  if (ratio <= 0.2) return "exhausted";
  if (ratio <= 0.4) return "fatigued";
  return "healthy";
}

/**
 * Effective XP streak multiplier: pauses to 1.0x while Exhausted without wiping streak count.
 */
export function getEffectiveStreakMultiplier(
  streak: number,
  hp: number,
  maxHp: number
): number {
  if (getHpStatus(hp, maxHp) === "exhausted") {
    return 1.0;
  }
  return getStreakMultiplier(streak);
}

/**
 * Standardized 20% maxHp missed-day damage, floored at 10% maxHp (min 10)
 * so HP cleanly reaches <= 20% (Exhausted) at every level.
 */
export function getMissedDayHpDamage(maxHp: number, missedDays: number): number {
  const perDay = Math.round(Math.max(1, maxHp) * 0.2);
  return perDay * Math.max(0, Math.min(missedDays, 5));
}

export function getMinHpFloor(maxHp: number): number {
  return Math.max(10, Math.round(Math.max(1, maxHp) * 0.1));
}

/**
 * Scales quest HP recovery with maxHp so completing any single verified quest
 * reliably lifts an Exhausted hero above 20% HP at every level.
 */
export function getQuestHpHeal(difficulty: Difficulty, maxHp: number): number {
  const base = DIFFICULTY_CONFIG[difficulty].hpHeal;
  const pct =
    difficulty === "hard" ? 0.25 : difficulty === "medium" ? 0.18 : 0.12;
  return Math.max(base, Math.round(Math.max(1, maxHp) * pct));
}

export function getLevelTier(level: number): HeroTier {
  if (level >= 100) return "ascended";
  if (level >= 50) return "legend";
  if (level >= 40) return "sovereign";
  if (level >= 30) return "champion";
  if (level >= 20) return "vanguard";
  if (level >= 10) return "adventurer";
  return "novice";
}

export function getDominantStat(stats: {
  str: number;
  int: number;
  wis: number;
  vit: number;
}): StatType {
  const entries: Array<[StatType, number]> = [
    ["STR", stats.str],
    ["INT", stats.int],
    ["WIS", stats.wis],
    ["VIT", stats.vit],
  ];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

/**
 * Safely hydrates legacy hero records (e.g., existing .data/local-db.json saves)
 * so new fields (ascendedSeen, occupation, guildTitle, dailyTimeBudget, focusGoals,
 * onboardingCompleted) default cleanly and currentXp stays within the linear cap.
 */
export function normalizeHeroRecord(raw: Partial<Hero> & { id: number }): Hero {
  const level = Math.max(1, Number(raw.level) || 1);
  const nextReq = xpForNextLevel(level);
  const safeCurrentXp = Math.max(
    0,
    Math.min(Math.floor(Number(raw.currentXp) || 0), nextReq - 1)
  );
  const expectedMaxHp = maxHpForLevel(level);
  const maxHp = Math.max(expectedMaxHp, Number(raw.maxHp) || expectedMaxHp);
  const hp = Math.max(10, Math.min(maxHp, Number(raw.hp) || maxHp));

  return {
    id: raw.id,
    name: raw.name || "Aria the Seeker",
    level,
    currentXp: safeCurrentXp,
    totalXp: Math.max(safeCurrentXp, Math.floor(Number(raw.totalXp) || 0)),
    hp,
    maxHp,
    streak: Math.max(0, Math.floor(Number(raw.streak) || 0)),
    str: Math.max(1, Math.floor(Number(raw.str) || 5)),
    int: Math.max(1, Math.floor(Number(raw.int) || 5)),
    wis: Math.max(1, Math.floor(Number(raw.wis) || 5)),
    vit: Math.max(1, Math.floor(Number(raw.vit) || 5)),
    ascendedSeen: Boolean(raw.ascendedSeen),
    occupation: typeof raw.occupation === "string" ? raw.occupation : "",
    guildTitle:
      typeof raw.guildTitle === "string" && raw.guildTitle.trim().length > 0
        ? raw.guildTitle.trim()
        : "Novice Wanderer",
    dailyTimeBudget: normalizeTimeBudget(raw.dailyTimeBudget),
    focusGoals: typeof raw.focusGoals === "string" ? raw.focusGoals : "",
    onboardingCompleted: Boolean(raw.onboardingCompleted),
    lastActiveDate: raw.lastActiveDate ?? null,
    createdAt: raw.createdAt || new Date().toISOString(),
  };
}

export function getTodayDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const [fy, fm, fd] = fromDateStr.split("-").map(Number);
  const [ty, tm, td] = toDateStr.split("-").map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.floor((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}

export function getIsoWeekKey(date: Date): string {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function isSamePeriod(
  completedAtIso: string,
  frequency: Frequency,
  now = new Date()
): boolean {
  const completedDate = new Date(completedAtIso);
  if (Number.isNaN(completedDate.getTime())) return false;
  if (frequency === "daily") {
    return getTodayDateString(completedDate) === getTodayDateString(now);
  }
  return getIsoWeekKey(completedDate) === getIsoWeekKey(now);
}

export function computeNextStreak(
  lastActiveDate: string | null,
  currentStreak: number,
  todayStr = getTodayDateString()
): number {
  if (!lastActiveDate) return Math.max(1, currentStreak + 1);
  const delta = diffDays(lastActiveDate, todayStr);
  if (delta <= 0) {
    return Math.max(1, currentStreak);
  }
  if (delta === 1) {
    return currentStreak + 1;
  }
  return 1;
}

export function applyXpAndLevelUp(
  hero: Hero,
  xpGained: number
): {
  level: number;
  currentXp: number;
  totalXp: number;
  maxHp: number;
  leveledUp: LevelUpInfo | null;
} {
  let level = hero.level;
  let currentXp = hero.currentXp + xpGained;
  const totalXp = hero.totalXp + xpGained;
  const oldLevel = hero.level;
  const oldTier = getLevelTier(oldLevel);

  while (currentXp >= xpForNextLevel(level)) {
    currentXp -= xpForNextLevel(level);
    level += 1;
  }

  const newMaxHp = maxHpForLevel(level);
  const newTier = getLevelTier(level);
  const secretAscensionUnlocked = level >= 100 && !hero.ascendedSeen;

  const leveledUp: LevelUpInfo | null =
    level > oldLevel
      ? {
          oldLevel,
          newLevel: level,
          oldTier,
          newTier,
          tierChanged: oldTier !== newTier,
          newMaxHp,
          secretAscensionUnlocked,
        }
      : null;

  return {
    level,
    currentXp,
    totalXp,
    maxHp: newMaxHp,
    leveledUp,
  };
}
