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
          const idKey = Object.keys(filter)[0];
          const idVal = String(filter[idKey]);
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
      getDocs() {
        return Array.from(docs.values());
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
  console.log("--- Running Seed / Coalescing / Scope Logic Tests (mock Db) ---");
  const mock = createInMemoryMockDb();
  const counts = await seedDatabase(mock as unknown as Db);
  assert.equal(counts.subjects, SUBJECTS.length);
  assert.equal(counts.topics, ALL_TOPICS.length);
  assert.equal(counts.videos, getAllVideos().length);

  assert.ok(mock._inspect(COLLECTIONS.subjects).getIndexes().some((i) => (i.key as Record<string, unknown>).slug === 1));
  assert.ok(mock._inspect(COLLECTIONS.topics).getIndexes().some((i) => (i.key as Record<string, unknown>).topicId === 1));
  assert.ok(mock._inspect(COLLECTIONS.videos).getIndexes().some((i) => (i.key as Record<string, unknown>).topicId === 1));
  assert.ok(mock._inspect(COLLECTIONS.progress).getIndexes().some((i) => (i.key as Record<string, unknown>).topicId === 1));

  // Coalescing test
  const t1 = TECHNICAL_TOPICS[0].topicId;
  const t2 = TECHNICAL_TOPICS[1].topicId;
  const pb1 = PART_B_TOPICS[0].topicId;

  const coalesced = coalesceProgressUpdates([
    { topicId: t1, completed: true },
    { topicId: t1, completed: false },
    { topicId: t1, completed: true, note: "Key formula" },
    { topicId: "not-a-real-topic-id", completed: true },
    { topicId: t2, completed: true },
    { topicId: pb1, completed: true },
  ]);
  assert.equal(coalesced.length, 3, "Invalid IDs dropped & duplicate IDs coalesced");

  const now = new Date();
  const ops = buildProgressBulkOps(coalesced, now);
  const progCol = mock._inspect(COLLECTIONS.progress);
  await progCol.bulkWrite(ops);
  assert.equal(await progCol.countDocuments(), 3);
  assert.equal(
    await progCol.countDocuments({
      completed: true,
      section: { $in: ["section-1", "section-2"] },
    }),
    2,
    "Technical completed count must exclude Part B"
  );

  // Re-seed must NOT erase progress
  await seedDatabase(mock as unknown as Db);
  assert.equal(await progCol.countDocuments(), 3, "Re-seed must preserve progress");

  // Scoped resets
  const delPb = await progCol.deleteMany(getResetFilter("part-b"));
  assert.equal(delPb.deletedCount, 1);
  assert.equal(await progCol.countDocuments(), 2);

  const delTech = await progCol.deleteMany(getResetFilter("technical"));
  assert.equal(delTech.deletedCount, 2);
  assert.equal(await progCol.countDocuments(), 0);

  assert.throws(() => getResetFilter("unknown-scope"), /Invalid reset scope/);
  console.log("  [OK] All seed, index, coalescing, Part B isolation, and reset tests passed.");
}

async function runLiveAtlasTests(uri: string, dbName: string) {
  console.log(`--- Running Live MongoDB Integration Test on '${dbName}' ---`);
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  const testTopicId = TECHNICAL_TOPICS[0].topicId;
  const testPartBId = PART_B_TOPICS[0].topicId;

  await client.connect();
  try {
    const db = client.db(dbName);
    const counts = await seedDatabase(db);
    assert.equal(counts.subjects, SUBJECTS.length);
    assert.equal(counts.topics, ALL_TOPICS.length);
    console.log(`  [OK] Seeded live DB: ${counts.subjects} subjects, ${counts.topics} topics, ${counts.videos} videos`);

    // Backup any existing docs for the two test topics so real progress is never lost
    const progCol = db.collection(COLLECTIONS.progress);
    const prevTech = await progCol.findOne({ topicId: testTopicId });
    const prevPb = await progCol.findOne({ topicId: testPartBId });

    try {
      const now = new Date();
      const ops = buildProgressBulkOps(
        [
          { topicId: testTopicId, completed: true, note: "__integration_test__" },
          { topicId: testPartBId, completed: true, note: "__integration_test_pb__" },
        ],
        now
      );
      await progCol.bulkWrite(ops, { ordered: false });

      // Reconnect fresh client to verify true persistence
      const verifyClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
      await verifyClient.connect();
      const vDb = verifyClient.db(dbName);
      const doc = await vDb.collection(COLLECTIONS.progress).findOne({ topicId: testTopicId });
      assert.equal(doc?.completed, true);
      assert.equal(doc?.note, "__integration_test__");
      const pbDoc = await vDb.collection(COLLECTIONS.progress).findOne({ topicId: testPartBId });
      assert.equal(pbDoc?.completed, true);
      await verifyClient.close();
      console.log("  [OK] Live persistence verified across fresh MongoClient reconnect");
    } finally {
      // Restore original state cleanly
      if (prevTech) {
        await progCol.replaceOne({ topicId: testTopicId }, prevTech);
      } else {
        await progCol.deleteOne({ topicId: testTopicId });
      }
      if (prevPb) {
        await progCol.replaceOne({ topicId: testPartBId }, prevPb);
      } else {
        await progCol.deleteOne({ topicId: testPartBId });
      }
    }
    console.log("  [OK] Restored live DB test documents cleanly.");
  } finally {
    await client.close();
  }
}

async function main() {
  await runCoreLogicTests();

  const uri = process.env.MONGODB_URI?.trim();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || "nsct2027";
  if (!uri || uri.includes("<db_password>") || uri.includes("<password>")) {
    console.log(
      "\nLIVE_ATLAS_PENDING: configure .env.local with MONGODB_URI to run live MongoDB Atlas test."
    );
    return;
  }

  await runLiveAtlasTests(uri, dbName);
  console.log("\nALL DATABASE INTEGRATION TESTS PASSED.");
}

main().catch((err) => {
  console.error("DB integration test FAILED:", err);
  process.exit(1);
});
