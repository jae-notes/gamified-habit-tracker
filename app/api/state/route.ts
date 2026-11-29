import { NextRequest, NextResponse } from "next/server";
import { getAppState, updateHeroProfile } from "@/db/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await getAppState();
    return NextResponse.json(state);
  } catch (error) {
    console.error("GET /api/state failed:", error);
    return NextResponse.json(
      { error: "Failed to load hero state." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      ascendedSeen?: boolean;
    };

    const hasName = typeof body.name === "string" && body.name.trim().length > 0;
    const hasAscended = typeof body.ascendedSeen === "boolean";

    if (!hasName && !hasAscended) {
      return NextResponse.json(
        { error: "Provide a valid name or ascendedSeen update." },
        { status: 400 }
      );
    }

    const hero = await updateHeroProfile({
      ...(hasName ? { name: body.name } : {}),
      ...(hasAscended ? { ascendedSeen: body.ascendedSeen } : {}),
    });
    return NextResponse.json({ hero });
  } catch (error) {
    console.error("PATCH /api/state failed:", error);
    return NextResponse.json(
      { error: "Failed to update hero." },
      { status: 500 }
    );
  }
}
