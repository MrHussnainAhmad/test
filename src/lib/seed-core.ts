import type { Db } from "mongodb";
import {
  ALL_TOPICS,
  SUBJECTS,
  SUBJECT_BY_SLUG,
  TOPIC_BY_ID,
  VALID_TOPIC_IDS,
} from "@/data/syllabus";
import { getAllVideos } from "@/lib/videos-data";

export const COLLECTIONS = {
  users: "users",
  subjects: "subjects",
  topics: "topics",
  videos: "videos",
  progress: "progress",
} as const;

export interface ProgressUpdateInput {
  topicId: string;
  completed?: boolean;
  note?: string;
}

/**
 * Deduplicate and sanitize a batch of progress updates (last write wins per topicId).
 */
export function coalesceProgressUpdates(
  updates: ProgressUpdateInput[]
): ProgressUpdateInput[] {
  const coalesced = new Map<string, ProgressUpdateInput>();
  for (const item of updates) {
    if (!item || typeof item.topicId !== "string") continue;
    if (!VALID_TOPIC_IDS.has(item.topicId)) continue;
    const prev = coalesced.get(item.topicId);
    const next: ProgressUpdateInput = { topicId: item.topicId };
    if (typeof item.completed === "boolean") {
      next.completed = item.completed;
    } else if (prev?.completed !== undefined) {
      next.completed = prev.completed;
    }
    if (typeof item.note === "string") {
      next.note = item.note.slice(0, 1000);
    } else if (prev?.note !== undefined) {
      next.note = prev.note;
    }
    if (next.completed !== undefined || next.note !== undefined) {
      coalesced.set(item.topicId, next);
    }
  }
  return Array.from(coalesced.values());
}

/**
 * Build MongoDB delete filter for scoped resets, strictly limited to `username`.
 */
export function getResetFilter(
  username: string,
  scope: string
): Record<string, unknown> {
  if (scope === "all") return { username };
  if (scope === "technical") {
    return { username, section: { $in: ["section-1", "section-2"] } };
  }
  if (scope === "part-b") return { username, section: "part-b" };
  if (SUBJECT_BY_SLUG[scope]) return { username, subjectSlug: scope };
  throw new Error(`Invalid reset scope: ${scope}`);
}

/**
 * Build bulkWrite upsert operations for a specific user's progress updates.
 */
export function buildProgressBulkOps(
  username: string,
  updates: ProgressUpdateInput[],
  now: Date
) {
  const coalesced = coalesceProgressUpdates(updates);
  return coalesced.map((item) => {
    const topic = TOPIC_BY_ID[item.topicId];
    const setFields: Record<string, unknown> = {
      username,
      topicId: item.topicId,
      subjectSlug: topic.subjectSlug,
      section: topic.section,
      updatedAt: now,
    };
    const setOnInsertFields: Record<string, unknown> = {};

    if (typeof item.completed === "boolean") {
      setFields.completed = item.completed;
    } else {
      setOnInsertFields.completed = false;
    }

    if (typeof item.note === "string") {
      setFields.note = item.note;
    } else {
      setOnInsertFields.note = "";
    }

    const updateDoc: Record<string, unknown> = { $set: setFields };
    if (Object.keys(setOnInsertFields).length > 0) {
      updateDoc.$setOnInsert = setOnInsertFields;
    }

    return {
      updateOne: {
        filter: { username, topicId: item.topicId },
        update: updateDoc,
        upsert: true,
      },
    };
  });
}

/**
 * Idempotently creates indexes (migrating legacy single-user `topicId_1` index
 * to compound `{ username: 1, topicId: 1 }`) and seeds static catalog collections
 * (`subjects`, `topics`, `videos`). NEVER modifies or deletes user data.
 */
export async function seedDatabase(db: Db): Promise<{
  subjects: number;
  topics: number;
  videos: number;
}> {
  const usersCol = db.collection(COLLECTIONS.users);
  const subjectsCol = db.collection(COLLECTIONS.subjects);
  const topicsCol = db.collection(COLLECTIONS.topics);
  const videosCol = db.collection(COLLECTIONS.videos);
  const progressCol = db.collection(COLLECTIONS.progress);

  // Drop legacy single-user unique index on `progress.topicId` if present
  try {
    const existingIndexes = await progressCol.indexes();
    const legacyIdx = existingIndexes.find(
      (i) => i.name === "topicId_1" || (i.key?.topicId === 1 && !i.key?.username)
    );
    if (legacyIdx?.name) {
      await progressCol.dropIndex(legacyIdx.name);
    }
  } catch {
    // Collection may not exist yet or index already removed
  }

  await Promise.all([
    usersCol.createIndex({ username: 1 }, { unique: true }),
    subjectsCol.createIndex({ slug: 1 }, { unique: true }),
    subjectsCol.createIndex({ section: 1, order: 1 }),
    topicsCol.createIndex({ topicId: 1 }, { unique: true }),
    topicsCol.createIndex({ subjectSlug: 1, order: 1 }),
    topicsCol.createIndex({ section: 1 }),
    videosCol.createIndex({ topicId: 1 }, { unique: true }),
    videosCol.createIndex({ status: 1 }),
    progressCol.createIndex({ username: 1, topicId: 1 }, { unique: true }),
    progressCol.createIndex({ username: 1, subjectSlug: 1 }),
    progressCol.createIndex({ username: 1, section: 1, completed: 1 }),
  ]);

  const now = new Date();

  const subjectOps = SUBJECTS.map((s) => ({
    updateOne: {
      filter: { slug: s.slug },
      update: {
        $set: {
          slug: s.slug,
          order: s.order,
          name: s.name,
          shortName: s.shortName,
          section: s.section,
          creditHours: s.creditHours,
          prerequisites: s.prerequisites,
          sectionWeightPct: s.sectionWeightPct,
          partAWeightPct: s.partAWeightPct,
          weightLabel: s.weightLabel,
          pdfPage: s.pdfPage,
          sourceNote: s.sourceNote ?? null,
          officialOutline: s.officialOutline,
          clos: s.clos,
          totalTopics: s.groups.reduce((acc, g) => acc + g.topics.length, 0),
          updatedAt: now,
        },
      },
      upsert: true,
    },
  }));

  const topicOps = ALL_TOPICS.map((t) => ({
    updateOne: {
      filter: { topicId: t.topicId },
      update: {
        $set: {
          topicId: t.topicId,
          subjectSlug: t.subjectSlug,
          section: t.section,
          groupTitle: t.groupTitle,
          groupOrder: t.groupOrder,
          order: t.order,
          title: t.title,
          mcqFocus: t.mcqFocus,
          updatedAt: now,
        },
      },
      upsert: true,
    },
  }));

  const videos = getAllVideos();
  const videoOps = videos.map((v) => ({
    updateOne: {
      filter: { topicId: v.topicId },
      update: {
        $set: {
          ...v,
          updatedAt: now,
        },
      },
      upsert: true,
    },
  }));

  await Promise.all([
    subjectOps.length ? subjectsCol.bulkWrite(subjectOps, { ordered: false }) : null,
    topicOps.length ? topicsCol.bulkWrite(topicOps, { ordered: false }) : null,
    videoOps.length ? videosCol.bulkWrite(videoOps, { ordered: false }) : null,
  ]);

  return {
    subjects: subjectOps.length,
    topics: topicOps.length,
    videos: videoOps.length,
  };
}
