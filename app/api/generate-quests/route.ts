import { NextRequest, NextResponse } from "next/server";
import { getAppState } from "@/db/repository";
import { generateQuestsFromResourceWithGemini } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      resourceText?: string;
      forceMock?: boolean;
    };

    const resourceText = String(body.resourceText ?? "").trim();
    if (resourceText.length < 8) {
      return NextResponse.json(
        {
          error:
            "Paste a bit more detail (e.g., chapters, exercises, recipes, or goals) so the GM can forge quests.",
        },
        { status: 400 }
      );
    }

    const { hero } = await getAppState();
    const generated = await generateQuestsFromResourceWithGemini({
      resourceText,
      occupation: hero.occupation,
      dailyTimeBudget: hero.dailyTimeBudget,
      forceMock: Boolean(body.forceMock),
    });

    return NextResponse.json(generated);
  } catch (error) {
    console.error("POST /api/generate-quests failed:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Failed to forge quests from resource.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
