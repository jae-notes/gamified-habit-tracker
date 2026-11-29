import "dotenv/config";
import { count } from "drizzle-orm";
import { getDb, hasDatabaseUrl } from "./index";
import { heroes, quests } from "./schema";
import { DEFAULT_HERO_SEED, DEFAULT_QUESTS_SEED } from "./seed-data";

async function seed() {
  if (!hasDatabaseUrl()) {
    console.error(
      "DATABASE_URL is not set (or still uses the example placeholder). Set a real Neon Postgres URL in .env.local before running db:seed."
    );
    process.exit(1);
  }

  const db = getDb();
  const [{ value: heroCount }] = await db
    .select({ value: count() })
    .from(heroes);

  if (heroCount > 0) {
    console.log("Database already has a seeded hero. Skipping seed.");
    process.exit(0);
  }

  const [createdHero] = await db
    .insert(heroes)
    .values({
      ...DEFAULT_HERO_SEED,
      lastActiveDate: null,
    })
    .returning();

  const createdQuests = await db
    .insert(quests)
    .values(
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
    )
    .returning();

  console.log(
    `Seeded hero "${createdHero.name}" (id=${createdHero.id}) with ${createdQuests.length} starter quests.`
  );
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
