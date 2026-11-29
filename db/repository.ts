import path from "path";
import { and, desc, eq } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "./index";
import { heroes, questLogs, quests } from "./schema";
import { DEFAULT_HERO_SEED, DEFAULT_QUESTS_SEED } from "./seed-data";
import {
  applyXpAndLevelUp,
  computeNextStreak,
  diffDays,
  getHpStatus,
  getMinHpFloor,
  getMissedDayHpDamage,
  getQuestHpHeal,
  getTodayDateString,
  isSamePeriod,
  normalizeHeroRecord,
  normalizeTimeBudget,
} from "@/lib/rpg";
import type {
  AppConfigFlags,
  AppStateResponse,
  DailyTimeBudget,
  Difficulty,
  Frequency,
  GmVerificationResult,
  Hero,
  LevelUpInfo,
  Quest,
  QuestDraft,
  QuestLog,
  StatType,
  VerificationMode,
} from "@/lib/types";

interface LocalStore {
  nextHeroId: number;
  nextQuestId: number;
  nextLogId: number;
  heroes: Hero[];
  quests: Quest[];
  questLogs: QuestLog[];
}

const LOCAL_DB_DIR = path.join(process.cwd(), ".data");
const LOCAL_DB_PATH = path.join(LOCAL_DB_DIR, "local-db.json");

export function getAppConfigFlags(): AppConfigFlags {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  return {
    storageMode: hasDatabaseUrl() ? "neon" : "local",
    hasGeminiApiKey: Boolean(apiKey && apiKey.length > 5),
    geminiModel: process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash",
  };
}

function createInitialLocalStore(): LocalStore {
  const nowIso = new Date().toISOString();

  const hero: Hero = {
    id: 1,
    ...DEFAULT_HERO_SEED,
    lastActiveDate: null,
    createdAt: nowIso,
  };

  const seededQuests: Quest[] = DEFAULT_QUESTS_SEED.map((q, idx) => ({
    id: idx + 1,
    heroId: hero.id,
    title: q.title,
    description: q.description,
    statType: q.statType,
    difficulty: q.difficulty,
    frequency: q.frequency,
    verificationMode: q.verificationMode,
    isActive: true,
    createdAt: nowIso,
  }));

  return {
    nextHeroId: 2,
    nextQuestId: seededQuests.length + 1,
    nextLogId: 1,
    heroes: [hero],
    quests: seededQuests,
    questLogs: [],
  };
}

/**
 * Local JSON persistence — ONLY invoked when DATABASE_URL is NOT set.
 * Never called on Vercel / Neon Postgres cloud deployments (read-only fs safe).
 */
async function readLocalStore(): Promise<LocalStore> {
  const fs = await import("fs/promises");
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalStore;
    let migrated = false;

    const normalizedHeroes = (parsed.heroes ?? []).map((h) => {
      const normalized = normalizeHeroRecord(h);
      if (
        typeof h.ascendedSeen !== "boolean" ||
        typeof h.onboardingCompleted !== "boolean" ||
        typeof h.guildTitle !== "string" ||
        typeof h.occupation !== "string" ||
        typeof h.focusGoals !== "string" ||
        typeof h.dailyTimeBudget !== "string" ||
        h.currentXp !== normalized.currentXp ||
        h.maxHp !== normalized.maxHp ||
        h.hp !== normalized.hp
      ) {
        migrated = true;
      }
      return normalized;
    });

    const store: LocalStore = {
      ...parsed,
      heroes: normalizedHeroes,
      quests: parsed.quests ?? [],
      questLogs: parsed.questLogs ?? [],
    };

    if (migrated) {
      await writeLocalStore(store);
    }
    return store;
  } catch {
    const initial = createInitialLocalStore();
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(store: LocalStore): Promise<void> {
  const fs = await import("fs/promises");
  await fs.mkdir(LOCAL_DB_DIR, { recursive: true });
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(store, null, 2), "utf8");
}

function enrichQuestsAndLogs(
  rawQuests: Quest[],
  rawLogs: QuestLog[]
): { quests: Quest[]; logs: QuestLog[] } {
  const now = new Date();
  const questMap = new Map<number, Quest>();
  for (const q of rawQuests) {
    questMap.set(q.id, q);
  }

  const latestVerifiedByQuest = new Map<number, string>();
  const sortedLogs = [...rawLogs].sort(
    (a, b) =>
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );

  for (const log of sortedLogs) {
    if (log.verified && !latestVerifiedByQuest.has(log.questId)) {
      latestVerifiedByQuest.set(log.questId, log.completedAt);
    }
  }

  const enrichedQuests = rawQuests
    .filter((q) => q.isActive)
    .map((q) => {
      const lastCompletedAt = latestVerifiedByQuest.get(q.id) ?? null;
      const completedThisPeriod = lastCompletedAt
        ? isSamePeriod(lastCompletedAt, q.frequency, now)
        : false;
      return {
        ...q,
        completedThisPeriod,
        lastCompletedAt,
      };
    });

  const enrichedLogs = sortedLogs.map((log) => {
    const quest = questMap.get(log.questId);
    return {
      ...log,
      questTitle: quest?.title ?? "Forgotten Quest",
      statType: quest?.statType,
      difficulty: quest?.difficulty,
    };
  });

  return { quests: enrichedQuests, logs: enrichedLogs };
}

function checkMissedDayPenalty(hero: Hero): {
  updatedHero: Hero;
  penalty: AppStateResponse["missedDayPenalty"];
} {
  if (!hero.lastActiveDate) {
    return { updatedHero: hero, penalty: null };
  }
  const todayStr = getTodayDateString();
  const delta = diffDays(hero.lastActiveDate, todayStr);

  if (delta <= 1) {
    return { updatedHero: hero, penalty: null };
  }

  const missedDays = delta - 1;
  const floor = getMinHpFloor(hero.maxHp);
  const rawDamage = getMissedDayHpDamage(hero.maxHp, missedDays);
  const newHp = Math.max(floor, hero.hp - rawDamage);
  const safeHpLost = Math.max(0, hero.hp - newHp);

  // Advance lastActiveDate to yesterday so refreshing today doesn't re-apply damage,
  // while preserving streak count (Exhausted pauses streak multiplier instead of deleting streak).
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  return {
    updatedHero: {
      ...hero,
      hp: newHp,
      lastActiveDate: getTodayDateString(yesterday),
    },
    penalty: {
      missedDays,
      hpLost: safeHpLost,
      streakReset: false,
    },
  };
}

function mapHeroRow(row: typeof heroes.$inferSelect): Hero {
  return normalizeHeroRecord({
    id: row.id,
    name: row.name,
    level: row.level,
    currentXp: row.currentXp,
    totalXp: row.totalXp,
    hp: row.hp,
    maxHp: row.maxHp,
    streak: row.streak,
    str: row.str,
    int: row.int,
    wis: row.wis,
    vit: row.vit,
    ascendedSeen: Boolean(row.ascendedSeen),
    occupation: row.occupation ?? "",
    guildTitle: row.guildTitle ?? "Novice Wanderer",
    dailyTimeBudget: normalizeTimeBudget(row.dailyTimeBudget),
    focusGoals: row.focusGoals ?? "",
    onboardingCompleted: Boolean(row.onboardingCompleted),
    lastActiveDate: row.lastActiveDate,
    createdAt: row.createdAt.toISOString(),
  });
}

function mapQuestRow(row: typeof quests.$inferSelect): Quest {
  return {
    id: row.id,
    heroId: row.heroId,
    title: row.title,
    description: row.description,
    statType: row.statType as StatType,
    difficulty: row.difficulty as Difficulty,
    frequency: row.frequency as Frequency,
    verificationMode: row.verificationMode as VerificationMode,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
  };
}

function mapLogRow(row: typeof questLogs.$inferSelect): QuestLog {
  return {
    id: row.id,
    questId: row.questId,
    heroId: row.heroId,
    proofText: row.proofText,
    hasImage: row.hasImage,
    verified: row.verified,
    xpAwarded: row.xpAwarded,
    gmComment: row.gmComment,
    completedAt: row.completedAt.toISOString(),
  };
}

async function ensureNeonSeeded() {
  const db = getDb();
  const existing = await db.select().from(heroes).limit(1);
  if (existing.length > 0) {
    return mapHeroRow(existing[0]);
  }

  const [createdHero] = await db
    .insert(heroes)
    .values({
      ...DEFAULT_HERO_SEED,
      lastActiveDate: null,
    })
    .returning();

  await db.insert(quests).values(
    DEFAULT_QUESTS_SEED.map((q) => ({
      heroId: createdHero.id,
      title: q.title,
      description: q.description,
      statType: q.statType,
      difficulty: q.difficulty,
      frequency: q.frequency,
      verificationMode: q.verificationMode,
      isActive: true,
    }))
  );

  return mapHeroRow(createdHero);
}

export async function getAppState(): Promise<AppStateResponse> {
  const config = getAppConfigFlags();

  if (hasDatabaseUrl()) {
    const db = getDb();
    let hero = await ensureNeonSeeded();

    const { updatedHero, penalty } = checkMissedDayPenalty(hero);
    if (penalty) {
      const [saved] = await db
        .update(heroes)
        .set({
          hp: updatedHero.hp,
          streak: updatedHero.streak,
          lastActiveDate: updatedHero.lastActiveDate,
        })
        .where(eq(heroes.id, hero.id))
        .returning();
      hero = mapHeroRow(saved);
    }

    const questRows = await db
      .select()
      .from(quests)
      .where(eq(quests.heroId, hero.id));
    const logRows = await db
      .select()
      .from(questLogs)
      .where(eq(questLogs.heroId, hero.id))
      .orderBy(desc(questLogs.completedAt))
      .limit(50);

    const { quests: enrichedQuests, logs: enrichedLogs } = enrichQuestsAndLogs(
      questRows.map(mapQuestRow),
      logRows.map(mapLogRow)
    );

    return {
      hero,
      quests: enrichedQuests,
      logs: enrichedLogs,
      config,
      missedDayPenalty: penalty,
    };
  }

  // Local JSON fallback (local dev only when DATABASE_URL is unset)
  const store = await readLocalStore();
  let hero = store.heroes[0];
  if (!hero) {
    const fresh = createInitialLocalStore();
    await writeLocalStore(fresh);
    hero = fresh.heroes[0];
  }

  const { updatedHero, penalty } = checkMissedDayPenalty(hero);
  if (penalty) {
    store.heroes[0] = updatedHero;
    await writeLocalStore(store);
    hero = updatedHero;
  }

  const { quests: enrichedQuests, logs: enrichedLogs } = enrichQuestsAndLogs(
    store.quests.filter((q) => q.heroId === hero.id),
    store.questLogs.filter((l) => l.heroId === hero.id)
  );

  return {
    hero,
    quests: enrichedQuests,
    logs: enrichedLogs,
    config,
    missedDayPenalty: penalty,
  };
}

export type QuestInput = QuestDraft;

export async function createQuest(input: QuestInput): Promise<Quest> {
  const [created] = await createQuestsBatch([input]);
  return created;
}

export async function createQuestsBatch(inputs: QuestInput[]): Promise<Quest[]> {
  if (inputs.length === 0) return [];

  if (hasDatabaseUrl()) {
    const db = getDb();
    const hero = await ensureNeonSeeded();
    const createdRows = await db
      .insert(quests)
      .values(
        inputs.map((input) => ({
          heroId: hero.id,
          title: input.title,
          description: input.description,
          statType: input.statType,
          difficulty: input.difficulty,
          frequency: input.frequency,
          verificationMode: input.verificationMode,
          isActive: true,
        }))
      )
      .returning();

    return createdRows.map((row) => ({
      ...mapQuestRow(row),
      completedThisPeriod: false,
      lastCompletedAt: null,
    }));
  }

  const store = await readLocalStore();
  const hero = store.heroes[0];
  const nowIso = new Date().toISOString();
  const created: Quest[] = inputs.map((input) => ({
    id: store.nextQuestId++,
    heroId: hero.id,
    title: input.title,
    description: input.description,
    statType: input.statType,
    difficulty: input.difficulty,
    frequency: input.frequency,
    verificationMode: input.verificationMode,
    isActive: true,
    createdAt: nowIso,
  }));

  store.quests.push(...created);
  await writeLocalStore(store);
  return created.map((q) => ({
    ...q,
    completedThisPeriod: false,
    lastCompletedAt: null,
  }));
}

export async function updateQuest(
  questId: number,
  input: Partial<QuestInput>
): Promise<Quest | null> {
  if (hasDatabaseUrl()) {
    const db = getDb();
    const [updated] = await db
      .update(quests)
      .set({
        ...(input.title !== undefined ? { title: input.title } : {}),
        ...(input.description !== undefined
          ? { description: input.description }
          : {}),
        ...(input.statType !== undefined ? { statType: input.statType } : {}),
        ...(input.difficulty !== undefined
          ? { difficulty: input.difficulty }
          : {}),
        ...(input.frequency !== undefined
          ? { frequency: input.frequency }
          : {}),
        ...(input.verificationMode !== undefined
          ? { verificationMode: input.verificationMode }
          : {}),
      })
      .where(eq(quests.id, questId))
      .returning();

    return updated ? mapQuestRow(updated) : null;
  }

  const store = await readLocalStore();
  const idx = store.quests.findIndex((q) => q.id === questId);
  if (idx === -1) return null;
  store.quests[idx] = {
    ...store.quests[idx],
    ...input,
  };
  await writeLocalStore(store);
  return store.quests[idx];
}

export async function deleteQuest(questId: number): Promise<boolean> {
  if (hasDatabaseUrl()) {
    const db = getDb();
    const [updated] = await db
      .update(quests)
      .set({ isActive: false })
      .where(eq(quests.id, questId))
      .returning();
    return Boolean(updated);
  }

  const store = await readLocalStore();
  const idx = store.quests.findIndex((q) => q.id === questId);
  if (idx === -1) return false;
  store.quests[idx].isActive = false;
  await writeLocalStore(store);
  return true;
}

export async function getQuestById(questId: number): Promise<Quest | null> {
  if (hasDatabaseUrl()) {
    const db = getDb();
    const [row] = await db
      .select()
      .from(quests)
      .where(eq(quests.id, questId))
      .limit(1);
    return row ? mapQuestRow(row) : null;
  }

  const store = await readLocalStore();
  return store.quests.find((q) => q.id === questId) ?? null;
}

export async function updateHeroProfile(updates: {
  name?: string;
  ascendedSeen?: boolean;
}): Promise<Hero> {
  const cleanName =
    updates.name !== undefined
      ? updates.name.trim().slice(0, 28) || "Aria"
      : undefined;

  if (hasDatabaseUrl()) {
    const db = getDb();
    const hero = await ensureNeonSeeded();
    const [updated] = await db
      .update(heroes)
      .set({
        ...(cleanName !== undefined ? { name: cleanName } : {}),
        ...(updates.ascendedSeen !== undefined
          ? { ascendedSeen: updates.ascendedSeen }
          : {}),
      })
      .where(eq(heroes.id, hero.id))
      .returning();
    return mapHeroRow(updated);
  }

  const store = await readLocalStore();
  if (cleanName !== undefined) {
    store.heroes[0].name = cleanName;
  }
  if (updates.ascendedSeen !== undefined) {
    store.heroes[0].ascendedSeen = updates.ascendedSeen;
  }
  await writeLocalStore(store);
  return store.heroes[0];
}

export async function completeHeroOnboarding(params: {
  name: string;
  occupation: string;
  guildTitle: string;
  dailyTimeBudget: DailyTimeBudget;
  focusGoals: string;
  starterQuests: QuestDraft[];
  replaceActiveQuests: boolean;
}): Promise<AppStateResponse> {
  const cleanName = params.name.trim().slice(0, 28) || "Aria";
  const cleanOccupation = params.occupation.trim().slice(0, 60);
  const cleanGuildTitle =
    params.guildTitle.trim().slice(0, 48) || "Novice Wanderer";
  const cleanGoals = params.focusGoals.trim().slice(0, 400);

  if (hasDatabaseUrl()) {
    const db = getDb();
    const hero = await ensureNeonSeeded();

    await db
      .update(heroes)
      .set({
        name: cleanName,
        occupation: cleanOccupation,
        guildTitle: cleanGuildTitle,
        dailyTimeBudget: params.dailyTimeBudget,
        focusGoals: cleanGoals,
        onboardingCompleted: true,
      })
      .where(eq(heroes.id, hero.id));

    if (params.replaceActiveQuests) {
      await db
        .update(quests)
        .set({ isActive: false })
        .where(and(eq(quests.heroId, hero.id), eq(quests.isActive, true)));
    }

    if (params.starterQuests.length > 0) {
      await db.insert(quests).values(
        params.starterQuests.map((q) => ({
          heroId: hero.id,
          title: q.title,
          description: q.description,
          statType: q.statType,
          difficulty: q.difficulty,
          frequency: q.frequency,
          verificationMode: q.verificationMode,
          isActive: true,
        }))
      );
    }

    return getAppState();
  }

  const store = await readLocalStore();
  const hero = store.heroes[0];
  hero.name = cleanName;
  hero.occupation = cleanOccupation;
  hero.guildTitle = cleanGuildTitle;
  hero.dailyTimeBudget = params.dailyTimeBudget;
  hero.focusGoals = cleanGoals;
  hero.onboardingCompleted = true;

  if (params.replaceActiveQuests) {
    for (const q of store.quests) {
      if (q.heroId === hero.id && q.isActive) {
        q.isActive = false;
      }
    }
  }

  const nowIso = new Date().toISOString();
  for (const q of params.starterQuests) {
    store.quests.push({
      id: store.nextQuestId++,
      heroId: hero.id,
      title: q.title,
      description: q.description,
      statType: q.statType,
      difficulty: q.difficulty,
      frequency: q.frequency,
      verificationMode: q.verificationMode,
      isActive: true,
      createdAt: nowIso,
    });
  }

  await writeLocalStore(store);
  return getAppState();
}

export async function recordVerificationOutcome(params: {
  hero: Hero;
  quest: Quest;
  result: GmVerificationResult;
  proofText: string;
  hasImage: boolean;
}): Promise<{
  hero: Hero;
  hpChange: number;
  levelUp: LevelUpInfo | null;
  recoveredFromExhaustion: boolean;
}> {
  const { hero, quest, result, proofText, hasImage } = params;
  const todayStr = getTodayDateString();
  const wasExhausted = getHpStatus(hero.hp, hero.maxHp) === "exhausted";

  let updatedHero: Hero = { ...hero };
  let hpChange = 0;
  let levelUp: LevelUpInfo | null = null;

  if (result.verified) {
    const nextStreak = computeNextStreak(
      hero.lastActiveDate,
      hero.streak,
      todayStr
    );
    const progression = applyXpAndLevelUp(hero, result.xp_awarded);
    levelUp = progression.leveledUp;

    const statKey = quest.statType.toLowerCase() as
      | "str"
      | "int"
      | "wis"
      | "vit";
    const healAmount = getQuestHpHeal(quest.difficulty, progression.maxHp);
    const nextHp = levelUp
      ? progression.maxHp
      : Math.min(progression.maxHp, hero.hp + healAmount);

    hpChange = nextHp - hero.hp;

    updatedHero = {
      ...hero,
      level: progression.level,
      currentXp: progression.currentXp,
      totalXp: progression.totalXp,
      maxHp: progression.maxHp,
      hp: nextHp,
      streak: nextStreak,
      lastActiveDate: todayStr,
      [statKey]: hero[statKey] + result.stat_gain,
    };
  } else {
    const floor = getMinHpFloor(hero.maxHp);
    const nextHp = Math.max(floor, hero.hp - 5);
    hpChange = nextHp - hero.hp;
    updatedHero = {
      ...hero,
      hp: nextHp,
    };
  }

  const recoveredFromExhaustion =
    result.verified &&
    wasExhausted &&
    getHpStatus(updatedHero.hp, updatedHero.maxHp) !== "exhausted";

  if (hasDatabaseUrl()) {
    const db = getDb();
    const [savedHero] = await db
      .update(heroes)
      .set({
        level: updatedHero.level,
        currentXp: updatedHero.currentXp,
        totalXp: updatedHero.totalXp,
        hp: updatedHero.hp,
        maxHp: updatedHero.maxHp,
        streak: updatedHero.streak,
        str: updatedHero.str,
        int: updatedHero.int,
        wis: updatedHero.wis,
        vit: updatedHero.vit,
        ascendedSeen: updatedHero.ascendedSeen,
        lastActiveDate: updatedHero.lastActiveDate,
      })
      .where(eq(heroes.id, hero.id))
      .returning();

    await db.insert(questLogs).values({
      questId: quest.id,
      heroId: hero.id,
      proofText: proofText.trim() || "(Visual proof submitted)",
      hasImage,
      verified: result.verified,
      xpAwarded: result.verified ? result.xp_awarded : 0,
      gmComment: result.gm_comment,
    });

    return {
      hero: mapHeroRow(savedHero),
      hpChange,
      levelUp,
      recoveredFromExhaustion,
    };
  }

  const store = await readLocalStore();
  store.heroes[0] = updatedHero;
  store.questLogs.unshift({
    id: store.nextLogId++,
    questId: quest.id,
    heroId: hero.id,
    proofText: proofText.trim() || "(Visual proof submitted)",
    hasImage,
    verified: result.verified,
    xpAwarded: result.verified ? result.xp_awarded : 0,
    gmComment: result.gm_comment,
    completedAt: new Date().toISOString(),
  });
  await writeLocalStore(store);

  return {
    hero: updatedHero,
    hpChange,
    levelUp,
    recoveredFromExhaustion,
  };
}
