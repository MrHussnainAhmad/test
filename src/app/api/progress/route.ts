import { NextRequest, NextResponse } from "next/server";
import {
  bulkUpdateProgress,
  getInitialDashboardData,
  resetProgressInDb,
  type ProgressUpdateInput,
} from "@/lib/db-service";
import { isDatabaseConfigured } from "@/lib/mongodb";
import { VALID_TOPIC_IDS } from "@/data/syllabus";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await getInitialDashboardData();
  if (data.dbError) {
    return NextResponse.json(data, { status: 503 });
  }
  return NextResponse.json(data, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PATCH(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Add MONGODB_URI to .env.local to persist progress.",
        dbConfigured: false,
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const rawUpdates =
    typeof body === "object" &&
    body !== null &&
    Array.isArray((body as { updates?: unknown }).updates)
      ? (body as { updates: unknown[] }).updates
      : null;

  if (!rawUpdates || rawUpdates.length === 0) {
    return NextResponse.json(
      { error: "Expected non-empty 'updates' array" },
      { status: 400 }
    );
  }

  if (rawUpdates.length > 500) {
    return NextResponse.json(
      { error: "Too many updates in one request (max 500)" },
      { status: 400 }
    );
  }

  const updates: ProgressUpdateInput[] = [];
  for (const item of rawUpdates) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.topicId !== "string" || !VALID_TOPIC_IDS.has(obj.topicId)) {
      return NextResponse.json(
        { error: `Invalid topicId: ${String(obj.topicId)}` },
        { status: 400 }
      );
    }
    const entry: ProgressUpdateInput = { topicId: obj.topicId };
    if (typeof obj.completed === "boolean") entry.completed = obj.completed;
    if (typeof obj.note === "string") entry.note = obj.note.slice(0, 1000);
    if (entry.completed === undefined && entry.note === undefined) continue;
    updates.push(entry);
  }

  if (updates.length === 0) {
    return NextResponse.json(
      { error: "No valid progress fields provided" },
      { status: 400 }
    );
  }

  try {
    const result = await bulkUpdateProgress(updates);
    return NextResponse.json({
      ok: true,
      updated: result.updated,
      updatedAt: result.updatedAt,
    });
  } catch (err) {
    console.error("PATCH /api/progress failed:", err);
    return NextResponse.json(
      { error: "Failed to save progress to MongoDB" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Add MONGODB_URI to .env.local to reset persisted progress.",
        dbConfigured: false,
      },
      { status: 503 }
    );
  }

  const scope = req.nextUrl.searchParams.get("scope") ?? "all";
  try {
    const deletedCount = await resetProgressInDb(scope);
    return NextResponse.json({ ok: true, scope, deletedCount });
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Invalid reset scope")) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("DELETE /api/progress failed:", err);
    return NextResponse.json(
      { error: "Failed to reset progress in MongoDB" },
      { status: 500 }
    );
  }
}
