import { NextRequest, NextResponse } from "next/server";
import { getAppState } from "@/db/repository";
import { appraiseQuestWithGemini } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      title?: string;
      description?: string;
      forceMock?: boolean;
    };

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();

    if (!title && !description) {
      return NextResponse.json(
        {
          error:
            "Enter a Quest Title or Description first so the GM can appraise it.",
        },
        { status: 400 }
      );
    }

    const { hero } = await getAppState();
    const appraisal = await appraiseQuestWithGemini({
      title: title || description.slice(0, 60),
      description,
      occupation: hero.occupation,
      dailyTimeBudget: hero.dailyTimeBudget,
      forceMock: Boolean(body.forceMock),
    });

    return NextResponse.json(appraisal);
  } catch (error) {
    console.error("POST /api/appraise-quest failed:", error);
    const message =
      error instanceof Error ? error.message : "GM appraisal failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
