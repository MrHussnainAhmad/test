import assert from "node:assert/strict";
import {
  ALL_TOPICS,
  PART_B_SUBJECT,
  PART_B_TOPICS,
  SECTION_1_SUBJECTS,
  SECTION_2_SUBJECTS,
  TECHNICAL_SUBJECTS,
  TECHNICAL_TOPICS,
  VALID_TOPIC_IDS,
} from "../src/data/syllabus";
import { getAllVideos } from "../src/lib/videos-data";

function main() {
  console.log("=== HEC NSCT 2027 Syllabus & Video Verification ===");

  // 1. Subject counts
  assert.equal(SECTION_1_SUBJECTS.length, 10, "Must have exactly 10 Section I subjects");
  assert.equal(SECTION_2_SUBJECTS.length, 3, "Must have exactly 3 Section II CS subjects");
  assert.equal(TECHNICAL_SUBJECTS.length, 13, "Must have exactly 13 technical subjects");
  assert.ok(PART_B_SUBJECT, "Part B subject must exist");

  // 2. Weight checks
  const sec1WeightSum = SECTION_1_SUBJECTS.reduce((s, x) => s + x.sectionWeightPct, 0);
  const sec1PartASum = SECTION_1_SUBJECTS.reduce((s, x) => s + x.partAWeightPct, 0);
  const sec2PartASum = SECTION_2_SUBJECTS.reduce((s, x) => s + x.partAWeightPct, 0);
  assert.equal(sec1WeightSum, 100, "Section I weights must sum to 100%");
  assert.equal(sec1PartASum, 75, "Section I Part A weights must sum to 75%");
  assert.ok(Math.abs(sec2PartASum - 25) < 0.05, `Section II Part A weights must sum to ~25% (got ${sec2PartASum})`);
  assert.equal(PART_B_SUBJECT.partAWeightPct, 0, "Part B must have 0% Part A weight");

  // 3. Unique stable topicIds
  assert.equal(VALID_TOPIC_IDS.size, ALL_TOPICS.length, "All topicIds must be unique");
  assert.equal(
    TECHNICAL_TOPICS.length + PART_B_TOPICS.length,
    ALL_TOPICS.length,
    "Technical + Part B must equal all topics"
  );
  assert.ok(
    TECHNICAL_TOPICS.every((t) => t.section !== "part-b"),
    "No Part B topics allowed in technical list"
  );

  // 4. Verify all video records
  const videos = getAllVideos();
  const byId = new Map(videos.map((v) => [v.topicId, v]));
  const usedVids = new Set<string>();
  let verified = 0;
  let missing = 0;
  const dupes: string[] = [];
  const invalidUrls: string[] = [];

  for (const t of ALL_TOPICS) {
    const v = byId.get(t.topicId);
    if (!v) {
      missing++;
      continue;
    }
    if (v.status === "verified") {
      if (!v.url || !v.url.startsWith("https://www.youtube.com/watch?v=")) {
        invalidUrls.push(`${t.topicId}: ${v.url}`);
      }
      if (!v.title || !v.channel || !v.duration) {
        invalidUrls.push(`${t.topicId}: missing metadata`);
      }
      if (v.videoId) {
        if (usedVids.has(v.videoId)) dupes.push(`${t.topicId}: ${v.videoId}`);
        usedVids.add(v.videoId);
      }
      verified++;
    } else {
      missing++;
    }
  }

  console.log(`Section I subjects: ${SECTION_1_SUBJECTS.length} (75% of Part A)`);
  console.log(`Section II subjects: ${SECTION_2_SUBJECTS.length} (25% of Part A)`);
  console.log(`Technical topics: ${TECHNICAL_TOPICS.length}`);
  console.log(`Part B topics (independent): ${PART_B_TOPICS.length}`);
  console.log(`Total topics: ${ALL_TOPICS.length}`);
  console.log(`Videos verified: ${verified} | missing: ${missing} | dupes: ${dupes.length}`);

  if (dupes.length) {
    throw new Error(`Duplicate videoIds found: ${dupes.join(", ")}`);
  }
  if (invalidUrls.length) {
    throw new Error(`Invalid video records: ${invalidUrls.join(", ")}`);
  }

  console.log("\nSubject breakdown:");
  for (const s of [...TECHNICAL_SUBJECTS, PART_B_SUBJECT]) {
    const ts = s.groups.flatMap((g) => g.topics);
    const vCount = ts.filter((t) => byId.get(t.topicId)?.status === "verified").length;
    console.log(
      `  [${s.section}] ${s.name}: ${ts.length} topics | ${vCount}/${ts.length} videos | ${s.weightLabel}`
    );
  }
  console.log("\nALL SYLLABUS & VIDEO CHECKS PASSED.");
}

main();
