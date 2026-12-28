import "server-only";
import type { Db } from "mongodb";
import {
  ALL_TOPICS,
  PART_B_TOPICS,
  SECTION_1_TOPICS,
  SECTION_2_TOPICS,
  SUBJECTS,
  TECHNICAL_TOPICS,
  TOPIC_BY_ID,
  VALID_TOPIC_IDS,
} from "@/data/syllabus";
import type {
  DashboardInitialData,
  ProgressMap,
  RaceEntry,
  UserProfile,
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
import { isValidUsername, normalizeUsername } from "@/lib/user-session";

export { COLLECTIONS, seedDatabase, type ProgressUpdateInput };

export class UsernameTakenError extends Error {
  constructor(username: string) {
    super(`Username "@${username}" is already taken.`);
    this.name = "UsernameTakenError";
  }
}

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

export async function getUserByUsername(
  db: Db,
  username: string
): Promise<UserProfile | null> {
  const doc = await db
    .collection(COLLECTIONS.users)
    .findOne(
      { username },
      { projection: { _id: 0, username: 1, name: 1 } }
    );
  if (!doc || typeof doc.username !== "string" || typeof doc.name !== "string") {
    return null;
  }
  return { username: doc.username, name: doc.name };
}

export async function createUser(
  rawName: string,
  rawUsername: string
): Promise<UserProfile> {
  const username = normalizeUsername(rawUsername);
  const name = rawName.trim().slice(0, 60);
  if (!name) {
    throw new Error("Please enter your name.");
  }
  if (!isValidUsername(username)) {
    throw new Error(
      "Username must be 2–30 characters (letters, numbers, _, ., -)."
    );
  }

  const db = await getDb();
  await ensureSeeded(db);

  const now = new Date();
  try {
    await db.collection(COLLECTIONS.users).insertOne({
      username,
      name,
      createdAt: now,
      lastActiveAt: now,
    });
    return { username, name };
  } catch (err) {
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code?: number }).code === 11000
    ) {
      throw new UsernameTakenError(username);
    }
    throw err;
  }
}

export async function findUserAndProgress(
  rawUsername: string
): Promise<{ user: UserProfile; progress: ProgressMap } | null> {
  const username = normalizeUsername(rawUsername);
  if (!isValidUsername(username)) return null;

  const db = await getDb();
  await ensureSeeded(db);

  const user = await getUserByUsername(db, username);
  if (!user) return null;

  void db
    .collection(COLLECTIONS.users)
    .updateOne({ username }, { $set: { lastActiveAt: new Date() } })
    .catch(() => undefined);

  const progress = await getProgressMapFromDb(db, username);
  return { user, progress };
}

export async function getProgressMapFromDb(
  db: Db,
  username: string
): Promise<ProgressMap> {
  const docs = await db
    .collection(COLLECTIONS.progress)
    .find(
      { username },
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

export async function getInitialDashboardData(
  username: string | null
): Promise<DashboardInitialData> {
  if (!isDatabaseConfigured()) {
    return {
      user: null,
      progress: {},
      dbConfigured: false,
      dbError: null,
    };
  }

  try {
    const db = await getDb();
    await ensureSeeded(db);

    if (!username) {
      return {
        user: null,
        progress: {},
        dbConfigured: true,
        dbError: null,
      };
    }

    const user = await getUserByUsername(db, username);
    if (!user) {
      return {
        user: null,
        progress: {},
        dbConfigured: true,
        dbError: null,
      };
    }

    const progress = await getProgressMapFromDb(db, username);
    return {
      user,
      progress,
      dbConfigured: true,
      dbError: null,
    };
  } catch (err) {
    console.error("Failed to load initial dashboard data from MongoDB:", err);
    return {
      user: null,
      progress: {},
      dbConfigured: true,
      dbError:
        "Could not connect to MongoDB Atlas right now. Changes will not persist until the connection succeeds.",
    };
  }
}

export async function bulkUpdateProgress(
  username: string,
  updates: ProgressUpdateInput[]
): Promise<{ updated: number; updatedAt: string }> {
  const db = await getDb();
  await ensureSeeded(db);

  const now = new Date();
  const ops = buildProgressBulkOps(username, updates, now);

  if (ops.length === 0) {
    return { updated: 0, updatedAt: now.toISOString() };
  }

  await db.collection(COLLECTIONS.progress).bulkWrite(ops, { ordered: false });
  return { updated: ops.length, updatedAt: now.toISOString() };
}

export async function resetProgressInDb(
  username: string,
  scope: string
): Promise<number> {
  const db = await getDb();
  await ensureSeeded(db);

  const filter = getResetFilter(username, scope);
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

export async function getRaceLeaderboard(
  currentUsername: string | null
): Promise<RaceEntry[]> {
  if (!isDatabaseConfigured()) return [];

  const db = await getDb();
  await ensureSeeded(db);

  const [users, agg] = await Promise.all([
    db
      .collection(COLLECTIONS.users)
      .find({}, { projection: { _id: 0, username: 1, name: 1 } })
      .toArray(),
    db
      .collection(COLLECTIONS.progress)
      .aggregate([
        { $match: { completed: true } },
        {
          $group: {
            _id: { username: "$username", section: "$section" },
            count: { $sum: 1 },
          },
        },
      ])
      .toArray(),
  ]);

  const countsByUser = new Map<
    string,
    { sec1: number; sec2: number; partB: number }
  >();

  for (const row of agg) {
    const id = row._id as { username?: unknown; section?: unknown } | null;
    if (!id || typeof id.username !== "string" || typeof id.section !== "string") {
      continue;
    }
    const bucket = countsByUser.get(id.username) ?? {
      sec1: 0,
      sec2: 0,
      partB: 0,
    };
    const count = typeof row.count === "number" ? row.count : 0;
    if (id.section === "section-1") bucket.sec1 += count;
    else if (id.section === "section-2") bucket.sec2 += count;
    else if (id.section === "part-b") bucket.partB += count;
    countsByUser.set(id.username, bucket);
  }

  const sec1Total = SECTION_1_TOPICS.length;
  const sec2Total = SECTION_2_TOPICS.length;
  const techTotal = TECHNICAL_TOPICS.length;
  const partBTotal = PART_B_TOPICS.length;
  const pct = (done: number, total: number) =>
    total === 0 ? 0 : Math.round((done / total) * 100);

  const computed = users
    .filter(
      (u) => typeof u.username === "string" && typeof u.name === "string"
    )
    .map((u) => {
      const uname = u.username as string;
      const b = countsByUser.get(uname) ?? { sec1: 0, sec2: 0, partB: 0 };
      const completedTopics = b.sec1 + b.sec2;
      return {
        name: u.name as string,
        isYou: currentUsername !== null && uname === currentUsername,
        completedTopics,
        totalTopics: techTotal,
        overallPct: pct(completedTopics, techTotal),
        section1Pct: pct(b.sec1, sec1Total),
        section2Pct: pct(b.sec2, sec2Total),
        partBCompleted: b.partB,
        partBTotal,
        partBPct: pct(b.partB, partBTotal),
      };
    });

  // Sort by technical topics completed desc, then Part B desc, then name asc
  computed.sort((a, b) => {
    if (b.completedTopics !== a.completedTopics) {
      return b.completedTopics - a.completedTopics;
    }
    if (b.partBCompleted !== a.partBCompleted) {
      return b.partBCompleted - a.partBCompleted;
    }
    return a.name.localeCompare(b.name);
  });

  // Never include `username` in the returned payload
  return computed.map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));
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
        users: 0,
        subjects: SUBJECTS.length,
        topics: ALL_TOPICS.length,
        videos: getAllVideos().filter((v) => v.status === "verified").length,
      },
    };
  }

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    await ensureSeeded(db);
    const [users, subjects, topics, videos] = await Promise.all([
      db.collection(COLLECTIONS.users).countDocuments(),
      db.collection(COLLECTIONS.subjects).countDocuments(),
      db.collection(COLLECTIONS.topics).countDocuments(),
      db.collection(COLLECTIONS.videos).countDocuments({ status: "verified" }),
    ]);

    return {
      ok: true,
      dbConfigured: true,
      dbConnected: true,
      database,
      counts: { users, subjects, topics, videos },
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
