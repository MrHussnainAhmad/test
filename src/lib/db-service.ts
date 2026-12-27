import "server-only";
import type { Db } from "mongodb";
import {
  ALL_TOPICS,
  SUBJECTS,
  TOPIC_BY_ID,
  VALID_TOPIC_IDS,
} from "@/data/syllabus";
import type {
  DashboardInitialData,
  ProgressMap,
  VideoRecord,
} from "@/types/syllabus";
import { getDb, getDatabaseName, isDatabaseConfigured } from "@/lib/mongodb";
import { getAllVideos, getVideoMap } from "@/lib/videos-data";
import {
  COLLECTIONS,
  buildProgressBulkOps,
  getResetFilter,
  seedDatabase,
  type ProgressUpdateInput,
} from "@/lib/seed-core";

export { COLLECTIONS, seedDatabase, type ProgressUpdateInput };

declare global {
  // eslint-disable-next-line no-var
  var _nsctSeedPromise: Promise<void> | undefined;
  // eslint-disable-next-line no-var
  var _nsctSeededDbKey: string | undefined;
}

export async function ensureSeeded(db: Db): Promise<void> {
  const key = `${process.env.MONGODB_URI ?? ""}::${db.databaseName}`;
  if (globalThis._nsctSeededDbKey === key && globalThis._nsctSeedPromise) {
    return globalThis._nsctSeedPromise;
  }
  globalThis._nsctSeededDbKey = key;
  globalThis._nsctSeedPromise = seedDatabase(db)
    .then(() => undefined)
    .catch((err) => {
      globalThis._nsctSeedPromise = undefined;
      globalThis._nsctSeededDbKey = undefined;
      throw err;
    });
  return globalThis._nsctSeedPromise;
}

export async function getProgressMapFromDb(db: Db): Promise<ProgressMap> {
  const docs = await db
    .collection(COLLECTIONS.progress)
    .find(
      {},
      {
        projection: {
          _id: 0,
          topicId: 1,
          completed: 1,
          note: 1,
          updatedAt: 1,
        },
      }
    )
    .toArray();

  const map: ProgressMap = {};
  for (const doc of docs) {
    const tid = typeof doc.topicId === "string" ? doc.topicId : "";
    if (!tid || !VALID_TOPIC_IDS.has(tid)) continue;
    map[tid] = {
      completed: Boolean(doc.completed),
      note: typeof doc.note === "string" ? doc.note : "",
      updatedAt:
        doc.updatedAt instanceof Date
          ? doc.updatedAt.toISOString()
          : typeof doc.updatedAt === "string"
            ? doc.updatedAt
            : null,
    };
  }
  return map;
}

export async function getInitialDashboardData(): Promise<DashboardInitialData> {
  if (!isDatabaseConfigured()) {
    return {
      progress: {},
      dbConfigured: false,
      dbError: null,
    };
  }

  try {
    const db = await getDb();
    await ensureSeeded(db);
    const progress = await getProgressMapFromDb(db);
    return {
      progress,
      dbConfigured: true,
      dbError: null,
    };
  } catch (err) {
    console.error("Failed to load initial progress from MongoDB:", err);
    return {
      progress: {},
      dbConfigured: true,
      dbError:
        "Could not connect to MongoDB Atlas right now. Changes will not persist until the connection succeeds.",
    };
  }
}

export async function bulkUpdateProgress(
  updates: ProgressUpdateInput[]
): Promise<{ updated: number; updatedAt: string }> {
  const db = await getDb();
  await ensureSeeded(db);

  const now = new Date();
  const ops = buildProgressBulkOps(updates, now);

  if (ops.length === 0) {
    return { updated: 0, updatedAt: now.toISOString() };
  }

  await db.collection(COLLECTIONS.progress).bulkWrite(ops, { ordered: false });
  return { updated: ops.length, updatedAt: now.toISOString() };
}

export async function resetProgressInDb(scope: string): Promise<number> {
  const db = await getDb();
  await ensureSeeded(db);

  const filter = getResetFilter(scope);
  const res = await db.collection(COLLECTIONS.progress).deleteMany(filter);
  return res.deletedCount;
}

export async function getVideoByTopicId(
  topicId: string
): Promise<VideoRecord | null> {
  if (!VALID_TOPIC_IDS.has(topicId)) {
    return null;
  }

  if (isDatabaseConfigured()) {
    try {
      const db = await getDb();
      await ensureSeeded(db);
      const doc = await db
        .collection(COLLECTIONS.videos)
        .findOne({ topicId }, { projection: { _id: 0, updatedAt: 0 } });
      if (doc) {
        return doc as unknown as VideoRecord;
      }
    } catch (err) {
      console.error(`MongoDB video lookup failed for ${topicId}:`, err);
    }
  }

  const map = getVideoMap();
  if (map[topicId]) {
    return map[topicId];
  }

  const topic = TOPIC_BY_ID[topicId];
  return {
    topicId,
    status: "missing",
    title: null,
    url: null,
    videoId: null,
    channel: null,
    duration: null,
    durationSeconds: null,
    topicExplained: topic?.title ?? topicId,
    description: null,
    verifiedAt: null,
  };
}

export async function getHealthStatus() {
  const configured = isDatabaseConfigured();
  const database = getDatabaseName();
  if (!configured) {
    return {
      ok: true,
      dbConfigured: false,
      dbConnected: false,
      database,
      counts: {
        subjects: SUBJECTS.length,
        topics: ALL_TOPICS.length,
        videos: getAllVideos().filter((v) => v.status === "verified").length,
        completedTopics: 0,
      },
    };
  }

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    await ensureSeeded(db);
    const [subjects, topics, videos, completedTopics] = await Promise.all([
      db.collection(COLLECTIONS.subjects).countDocuments(),
      db.collection(COLLECTIONS.topics).countDocuments(),
      db.collection(COLLECTIONS.videos).countDocuments({ status: "verified" }),
      db
        .collection(COLLECTIONS.progress)
        .countDocuments({
          completed: true,
          section: { $in: ["section-1", "section-2"] },
        }),
    ]);

    return {
      ok: true,
      dbConfigured: true,
      dbConnected: true,
      database,
      counts: { subjects, topics, videos, completedTopics },
    };
  } catch (err) {
    console.error("Health check failed:", err);
    return {
      ok: false,
      dbConfigured: true,
      dbConnected: false,
      database,
      error: "Database connection failed",
    };
  }
}
