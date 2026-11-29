import { NextRequest, NextResponse } from "next/server";
import { createQuest, createQuestsBatch, type QuestInput } from "@/db/repository";
import type {
  Difficulty,
  Frequency,
  StatType,
  VerificationMode,
} from "@/lib/types";

const VALID_STATS: StatType[] = ["STR", "INT", "WIS", "VIT"];
const VALID_DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];
const VALID_FREQUENCIES: Frequency[] = ["daily", "weekly"];
const VALID_MODES: VerificationMode[] = ["visual", "grounded", "reflection"];

function validateQuestPayload(
  raw: Record<string, unknown>
): { data?: QuestInput; error?: string } {
  const title = String(raw.title ?? "").trim();
  const description = String(raw.description ?? "").trim();
  const statType = String(raw.statType ?? "STR").toUpperCase() as StatType;
  const difficulty = String(
    raw.difficulty ?? "easy"
  ).toLowerCase() as Difficulty;
  const frequency = String(raw.frequency ?? "daily").toLowerCase() as Frequency;
  const verificationMode = String(
    raw.verificationMode ?? "reflection"
  ).toLowerCase() as VerificationMode;

  if (!title || title.length > 80) {
    return { error: "Quest title is required (max 80 characters)." };
  }
  if (!description || description.length > 320) {
    return { error: "Quest description is required (max 320 characters)." };
  }
  if (!VALID_STATS.includes(statType)) {
    return { error: "Invalid stat_type." };
  }
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    return { error: "Invalid difficulty." };
  }
  if (!VALID_FREQUENCIES.includes(frequency)) {
    return { error: "Invalid frequency." };
  }
  if (!VALID_MODES.includes(verificationMode)) {
    return { error: "Invalid verification_mode." };
  }

  return {
    data: {
      title,
      description,
      statType,
      difficulty,
      frequency,
      verificationMode,
    },
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Record<string, unknown>;

    // Batch creation for "Add Selected Quests" from Resource-to-Quest generator
    if (Array.isArray(body.quests)) {
      if (body.quests.length === 0 || body.quests.length > 10) {
        return NextResponse.json(
          { error: "Select between 1 and 10 quests to add." },
          { status: 400 }
        );
      }

      const validated: QuestInput[] = [];
      for (const item of body.quests) {
        const check = validateQuestPayload(
          (item ?? {}) as Record<string, unknown>
        );
        if (check.error || !check.data) {
          return NextResponse.json(
            { error: check.error ?? "Invalid quest in batch." },
            { status: 400 }
          );
        }
        validated.push(check.data);
      }

      const created = await createQuestsBatch(validated);
      return NextResponse.json({ quests: created }, { status: 201 });
    }

    const check = validateQuestPayload(body);
    if (check.error || !check.data) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }

    const quest = await createQuest(check.data);
    return NextResponse.json({ quest }, { status: 201 });
  } catch (error) {
    console.error("POST /api/quests failed:", error);
    return NextResponse.json(
      { error: "Failed to create quest." },
      { status: 500 }
    );
  }
}
