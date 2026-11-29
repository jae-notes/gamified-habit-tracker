import { NextRequest, NextResponse } from "next/server";
import { deleteQuest, updateQuest } from "@/db/repository";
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

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const questId = Number(id);
    if (!Number.isInteger(questId) || questId <= 0) {
      return NextResponse.json({ error: "Invalid quest ID." }, { status: 400 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updates: Partial<{
      title: string;
      description: string;
      statType: StatType;
      difficulty: Difficulty;
      frequency: Frequency;
      verificationMode: VerificationMode;
    }> = {};

    if (body.title !== undefined) {
      const title = String(body.title).trim();
      if (!title || title.length > 80) {
        return NextResponse.json(
          { error: "Quest title must be 1–80 characters." },
          { status: 400 }
        );
      }
      updates.title = title;
    }

    if (body.description !== undefined) {
      const description = String(body.description).trim();
      if (!description || description.length > 320) {
        return NextResponse.json(
          { error: "Quest description must be 1–320 characters." },
          { status: 400 }
        );
      }
      updates.description = description;
    }

    if (body.statType !== undefined) {
      const statType = String(body.statType).toUpperCase() as StatType;
      if (!VALID_STATS.includes(statType)) {
        return NextResponse.json({ error: "Invalid statType." }, { status: 400 });
      }
      updates.statType = statType;
    }

    if (body.difficulty !== undefined) {
      const difficulty = String(body.difficulty).toLowerCase() as Difficulty;
      if (!VALID_DIFFICULTIES.includes(difficulty)) {
        return NextResponse.json(
          { error: "Invalid difficulty." },
          { status: 400 }
        );
      }
      updates.difficulty = difficulty;
    }

    if (body.frequency !== undefined) {
      const frequency = String(body.frequency).toLowerCase() as Frequency;
      if (!VALID_FREQUENCIES.includes(frequency)) {
        return NextResponse.json(
          { error: "Invalid frequency." },
          { status: 400 }
        );
      }
      updates.frequency = frequency;
    }

    if (body.verificationMode !== undefined) {
      const verificationMode = String(
        body.verificationMode
      ).toLowerCase() as VerificationMode;
      if (!VALID_MODES.includes(verificationMode)) {
        return NextResponse.json(
          { error: "Invalid verificationMode." },
          { status: 400 }
        );
      }
      updates.verificationMode = verificationMode;
    }

    const quest = await updateQuest(questId, updates);
    if (!quest) {
      return NextResponse.json({ error: "Quest not found." }, { status: 404 });
    }

    return NextResponse.json({ quest });
  } catch (error) {
    console.error("PATCH /api/quests/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to update quest." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const questId = Number(id);
    if (!Number.isInteger(questId) || questId <= 0) {
      return NextResponse.json({ error: "Invalid quest ID." }, { status: 400 });
    }

    const ok = await deleteQuest(questId);
    if (!ok) {
      return NextResponse.json({ error: "Quest not found." }, { status: 404 });
    }

    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("DELETE /api/quests/[id] failed:", error);
    return NextResponse.json(
      { error: "Failed to delete quest." },
      { status: 500 }
    );
  }
}
