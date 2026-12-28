import assert from "node:assert/strict";
import dotenv from "dotenv";
import { MongoClient, type Db } from "mongodb";
import {
  ALL_TOPICS,
  PART_B_TOPICS,
  SUBJECTS,
  TECHNICAL_TOPICS,
} from "../src/data/syllabus";
import {
  COLLECTIONS,
  buildProgressBulkOps,
  coalesceProgressUpdates,
  getResetFilter,
  seedDatabase,
} from "../src/lib/seed-core";
import { getAllVideos } from "../src/lib/videos-data";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

function matchesFilter(doc: Record<string, unknown>, filter: Record<string, unknown>): boolean {
  for (const [key, cond] of Object.entries(filter)) {
    if (cond && typeof cond === "object" && "$in" in (cond as Record<string, unknown>)) {
      const vals = (cond as { $in: unknown[] }).$in;
      if (!vals.includes(doc[key])) return false;
    } else if (doc[key] !== cond) {
      return false;
    }
  }
  return true;
}

function createInMemoryMockDb() {
  const store = new Map<string, Map<string, Record<string, unknown>>>();
  const indexes = new Map<string, Array<Record<string, unknown>>>();

  const getCol = (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    if (!indexes.has(name)) indexes.set(name, []);
    const docs = store.get(name)!;
    const idxList = indexes.get(name)!;

    return {
      async indexes() {
        return idxList;
      },
      async dropIndex(indexName: string) {
        const i = idxList.findIndex((x) => x.name === indexName);
        if (i >= 0) idxList.splice(i, 1);
      },
      async createIndex(key: Record<string, unknown>, opts?: Record<string, unknown>) {
        idxList.push({ key, ...(opts ?? {}) });
        return "mock_idx";
      },
      async bulkWrite(
        ops: Array<{
          updateOne: {
            filter: Record<string, unknown>;
            update: {
              $set?: Record<string, unknown>;
              $setOnInsert?: Record<string, unknown>;
            };
            upsert?: boolean;
          };
        }>
      ) {
        for (const op of ops) {
          const { filter, update, upsert } = op.updateOne;
          const idVal = Object.keys(filter)
            .sort()
            .map((k) => `${k}=${String(filter[k])}`)
            .join("|");
          const existing = docs.get(idVal);
          if (!existing && upsert) {
            docs.set(idVal, {
              ...(update.$setOnInsert ?? {}),
              ...(update.$set ?? {}),
            });
          } else if (existing) {
            docs.set(idVal, {
              ...existing,
              ...(update.$set ?? {}),
            });
          }
        }
        return { ok: 1 };
      },
      async deleteMany(filter: Record<string, unknown>) {
        let deletedCount = 0;
        for (const [k, doc] of Array.from(docs.entries())) {
          if (matchesFilter(doc, filter)) {
            docs.delete(k);
            deletedCount++;
          }
        }
        return { deletedCount };
      },
      async countDocuments(filter: Record<string, unknown> = {}) {
        let count = 0;
        for (const doc of docs.values()) {
          if (matchesFilter(doc, filter)) count++;
        }
        return count;
      },
      getIndexes() {
        return idxList;
      },
    };
  };

  return {
    collection: (name: string) => getCol(name),
    _inspect: getCol,
  };
}

async function runCoreLogicTests() {
  console.log("--- Running Multi-User Seed / Coalescing / Scope Logic Tests (mock Db) ---");
  const mock = createInMemoryMockDb();
  const counts = await seedDatabase(mock as unknown as Db);
  assert.equal(counts.subjects, SUBJECTS.length);
  assert.equal(counts.topics, ALL_TOPICS.length);
  assert.equal(counts.videos, getAllVideos().length);

  assert.ok(mock._inspect(COLLECTIONS.users).getIndexes().some((i) => (i.key as Record<string, unknown>).username === 1));
  assert.ok(
    mock._inspect(COLLECTIONS.progress).getIndexes().some((i) => {
      const k = i.key as Record<string, unknown>;
      return k.username === 1 && k.topicId === 1;
    }),
    "progress must have compound unique index { username: 1, topicId: 1 }"
  );

  const t1 = TECHNICAL_TOPICS[0].topicId;
  const t2 = TECHNICAL_TOPICS[1].topicId;
  const pb1 = PART_B_TOPICS[0].topicId;

  const coalesced = coalesceProgressUpdates([
    { topicId: t1, completed: true },
    { topicId: t1, completed: false },
    { topicId: t1, completed: true, note: "User A note" },
    { topicId: "invalid-id", completed: true },
    { topicId: t2, completed: true },
    { topicId: pb1, completed: true },
  ]);
  assert.equal(coalesced.length, 3);

  const now = new Date();
  const progCol = mock._inspect(COLLECTIONS.progress);
  await progCol.bulkWrite(buildProgressBulkOps("alice", coalesced, now));
  await progCol.bulkWrite(
    buildProgressBulkOps("bob", [{ topicId: t1, completed: true, note: "Bob note" }], now)
  );

  assert.equal(await progCol.countDocuments({ username: "alice" }), 3);
  assert.equal(await progCol.countDocuments({ username: "bob" }), 1);

  // Scoped reset on alice MUST NOT touch bob
  const delPb = await progCol.deleteMany(getResetFilter("alice", "part-b"));
  assert.equal(delPb.deletedCount, 1);
  assert.equal(await progCol.countDocuments({ username: "alice" }), 2);
  assert.equal(await progCol.countDocuments({ username: "bob" }), 1);

  const delTech = await progCol.deleteMany(getResetFilter("alice", "technical"));
  assert.equal(delTech.deletedCount, 2);
  assert.equal(await progCol.countDocuments({ username: "alice" }), 0);
  assert.equal(await progCol.countDocuments({ username: "bob" }), 1);

  assert.throws(() => getResetFilter("alice", "unknown-scope"), /Invalid reset scope/);
  console.log("  [OK] Multi-user mock tests passed (indexes, coalescing, isolation, resets).");
}

async function runLiveAtlasTests(uri: string, dbName: string) {
  console.log(`--- Running Live Multi-User MongoDB Test on '${dbName}' ---`);
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  const userA = "__test_user_a__";
  const userB = "__test_user_b__";
  const sharedTopic = TECHNICAL_TOPICS[0].topicId;

  await client.connect();
  try {
    const db = client.db(dbName);
    await seedDatabase(db);

    const progIdxs = await db.collection(COLLECTIONS.progress).indexes();
    assert.ok(
      progIdxs.some((i) => i.key?.username === 1 && i.key?.topicId === 1 && i.unique === true),
      "Live Atlas must have unique { username: 1, topicId: 1 } index"
    );
    assert.ok(
      !progIdxs.some((i) => i.name === "topicId_1"),
      "Legacy topicId_1 unique index must be dropped"
    );
    console.log("  [OK] Live compound unique index verified (legacy topicId_1 removed)");

    const usersCol = db.collection(COLLECTIONS.users);
    const progCol = db.collection(COLLECTIONS.progress);

    try {
      const now = new Date();
      await usersCol.insertMany([
        { username: userA, name: "Test A", createdAt: now, lastActiveAt: now },
        { username: userB, name: "Test B", createdAt: now, lastActiveAt: now },
      ]);

      // Both users write SAME topicId simultaneously without conflict
      await progCol.bulkWrite(
        buildProgressBulkOps(userA, [{ topicId: sharedTopic, completed: true, note: "A" }], now)
      );
      await progCol.bulkWrite(
        buildProgressBulkOps(userB, [{ topicId: sharedTopic, completed: true, note: "B" }], now)
      );

      // Verify across fresh reconnect
      const vClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
      await vClient.connect();
      const vDb = vClient.db(dbName);
      const docA = await vDb.collection(COLLECTIONS.progress).findOne({ username: userA, topicId: sharedTopic });
      const docB = await vDb.collection(COLLECTIONS.progress).findOne({ username: userB, topicId: sharedTopic });
      assert.equal(docA?.note, "A");
      assert.equal(docB?.note, "B");
      await vClient.close();

      // Reset userA, verify userB survives untouched
      await progCol.deleteMany(getResetFilter(userA, "all"));
      assert.equal(await progCol.countDocuments({ username: userA }), 0);
      assert.equal(await progCol.countDocuments({ username: userB }), 1);
      console.log("  [OK] Live multi-user persistence & isolation verified across reconnect");
    } finally {
      await usersCol.deleteMany({ username: { $in: [userA, userB] } });
      await progCol.deleteMany({ username: { $in: [userA, userB] } });
    }
    console.log("  [OK] Cleaned up live test users and progress.");
  } finally {
    await client.close();
  }
}

async function main() {
  await runCoreLogicTests();

  const uri = process.env.MONGODB_URI?.trim();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || "nsct2027";
  if (!uri || uri.includes("<db_password>") || uri.includes("<password>")) {
    console.log("\nLIVE_ATLAS_PENDING: configure .env.local to run live test.");
    return;
  }

  await runLiveAtlasTests(uri, dbName);
  console.log("\nALL MULTI-USER DATABASE INTEGRATION TESTS PASSED.");
}

main().catch((err) => {
  console.error("DB integration test FAILED:", err);
  process.exit(1);
});
