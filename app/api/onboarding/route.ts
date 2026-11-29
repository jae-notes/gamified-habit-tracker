import { NextRequest, NextResponse } from "next/server";
import { completeHeroOnboarding } from "@/db/repository";
import { generateOnboardingPackWithGemini } from "@/lib/gemini";
import { normalizeTimeBudget } from "@/lib/rpg";
import type { OnboardingApiResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      occupation?: string;
      focusGoals?: string;
      dailyTimeBudget?: string;
      replaceActiveQuests?: boolean;
      forceMock?: boolean;
    };

    const name = String(body.name ?? "").trim();
    const occupation = String(body.occupation ?? "").trim();
    const focusGoals = String(body.focusGoals ?? "").trim();
    const dailyTimeBudget = normalizeTimeBudget(body.dailyTimeBudget);
    const replaceActiveQuests = body.replaceActiveQuests !== false;

    if (!name || name.length > 28) {
      return NextResponse.json(
        { error: "Please enter a Hero Name (1–28 characters)." },
        { status: 400 }
      );
    }

    if (!occupation || occupation.length > 60) {
      return NextResponse.json(
        { error: "Please choose or enter your real-world occupation." },
        { status: 400 }
      );
    }

    const generated = await generateOnboardingPackWithGemini({
      name,
      occupation,
      focusGoals,
      dailyTimeBudget,
      forceMock: Boolean(body.forceMock),
    });

    const state = await completeHeroOnboarding({
      name,
      occupation,
      guildTitle: generated.guildTitle,
      dailyTimeBudget,
      focusGoals,
      starterQuests: generated.quests,
      replaceActiveQuests,
    });

    const payload: OnboardingApiResponse = {
      guildTitle: generated.guildTitle,
      gmWelcome: generated.gmWelcome,
      usedMockGm: generated.usedMockGm,
      state,
    };

    return NextResponse.json(payload);
  } catch (error) {
    console.error("POST /api/onboarding failed:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to complete Guild Registration.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
