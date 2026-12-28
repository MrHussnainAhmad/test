import { NextResponse } from "next/server";
import { getRaceLeaderboard } from "@/lib/db-service";
import { isDatabaseConfigured } from "@/lib/mongodb";
import { getSessionUsername } from "@/lib/user-session";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const username = await getSessionUsername();
  if (!username) {
    return NextResponse.json(
      { error: "Select or create a profile first." },
      { status: 401 }
    );
  }

  try {
    const entries = await getRaceLeaderboard(username);
    return NextResponse.json(
      {
        entries,
        updatedAt: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/race failed:", err);
    return NextResponse.json(
      { error: "Failed to load race leaderboard." },
      { status: 500 }
    );
  }
}
