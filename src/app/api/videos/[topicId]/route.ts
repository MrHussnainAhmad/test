import { NextRequest, NextResponse } from "next/server";
import { VALID_TOPIC_IDS } from "@/data/syllabus";
import { getVideoByTopicId } from "@/lib/db-service";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ topicId: string }> }
) {
  const { topicId } = await context.params;
  if (!topicId || !VALID_TOPIC_IDS.has(topicId)) {
    return NextResponse.json({ error: "Topic not found" }, { status: 404 });
  }

  const video = await getVideoByTopicId(topicId);
  if (!video) {
    return NextResponse.json({ error: "Video record not found" }, { status: 404 });
  }

  return NextResponse.json(video, {
    headers: {
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
