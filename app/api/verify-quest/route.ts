import { NextRequest, NextResponse } from "next/server";
import {
  getAppState,
  getQuestById,
  recordVerificationOutcome,
} from "@/db/repository";
import { verifyProofWithGemini } from "@/lib/gemini";
import { getEffectiveStreakMultiplier } from "@/lib/rpg";
import type { VerifyQuestApiResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      questId?: number;
      proofText?: string;
      imageBase64?: string | null;
      imageMimeType?: string | null;
      forceMock?: boolean;
      allowRepeat?: boolean;
    };

    const questId = Number(body.questId);
    if (!Number.isInteger(questId) || questId <= 0) {
      return NextResponse.json(
        { error: "A valid questId is required." },
        { status: 400 }
      );
    }

    const stateBefore = await getAppState();
    const questFromState = stateBefore.quests.find((q) => q.id === questId);
    const quest = questFromState ?? (await getQuestById(questId));

    if (!quest || !quest.isActive) {
      return NextResponse.json({ error: "Quest not found." }, { status: 404 });
    }

    if (questFromState?.completedThisPeriod && !body.allowRepeat) {
      return NextResponse.json(
        {
          error:
            quest.frequency === "daily"
              ? "Quest already completed today! Toggle Dev Override in Preview Tiers to re-run."
              : "Quest already completed this week! Toggle Dev Override in Preview Tiers to re-run.",
        },
        { status: 409 }
      );
    }

    const proofText = String(body.proofText ?? "");
    const imageBase64 =
      typeof body.imageBase64 === "string" && body.imageBase64.length > 0
        ? body.imageBase64
        : null;
    const imageMimeType =
      typeof body.imageMimeType === "string" && body.imageMimeType.length > 0
        ? body.imageMimeType
        : "image/jpeg";

    // Basic input guardrails before calling Gemini
    if (quest.verificationMode === "visual" && !imageBase64) {
      return NextResponse.json(
        { error: "Visual quests require uploading a proof image." },
        { status: 400 }
      );
    }
    if (quest.verificationMode === "grounded") {
      if (!imageBase64) {
        return NextResponse.json(
          { error: "Grounded quests require uploading an image of your study/work." },
          { status: 400 }
        );
      }
      if (proofText.trim().length === 0) {
        return NextResponse.json(
          { error: "Grounded quests require a 2–3 sentence summary in your own words." },
          { status: 400 }
        );
      }
    }
    if (quest.verificationMode === "reflection" && proofText.trim().length === 0) {
      return NextResponse.json(
        { error: "Please write your reflection before submitting to the Game Master." },
        { status: 400 }
      );
    }

    const { result, usedMockGm } = await verifyProofWithGemini({
      quest,
      hero: stateBefore.hero,
      proofText,
      imageBase64,
      imageMimeType,
      forceMock: Boolean(body.forceMock),
    });

    const outcome = await recordVerificationOutcome({
      hero: stateBefore.hero,
      quest,
      result,
      proofText,
      hasImage: Boolean(imageBase64),
    });

    const refreshedState = await getAppState();

    const payload: VerifyQuestApiResponse = {
      result,
      usedMockGm,
      hpChange: outcome.hpChange,
      streakMultiplier: getEffectiveStreakMultiplier(
        stateBefore.hero.streak,
        stateBefore.hero.hp,
        stateBefore.hero.maxHp
      ),
      recoveredFromExhaustion: outcome.recoveredFromExhaustion,
      hero: refreshedState.hero,
      quests: refreshedState.quests,
      logs: refreshedState.logs,
      levelUp: outcome.levelUp,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("POST /api/verify-quest failed:", error);
    const message =
      error instanceof Error
        ? error.message
        : "The AI Game Master encountered an unexpected error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
