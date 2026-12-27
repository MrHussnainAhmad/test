import fs from "node:fs";
import path from "node:path";
import { ALL_TOPICS, SUBJECT_BY_SLUG } from "../src/data/syllabus";

const outPath = path.join(process.cwd(), "scripts", "topics-export.json");
const payload = ALL_TOPICS.map((t) => ({
  topicId: t.topicId,
  subjectSlug: t.subjectSlug,
  subjectName: SUBJECT_BY_SLUG[t.subjectSlug]?.name ?? t.subjectSlug,
  subjectShort: SUBJECT_BY_SLUG[t.subjectSlug]?.shortName ?? "",
  section: t.section,
  groupTitle: t.groupTitle,
  title: t.title,
  mcqFocus: t.mcqFocus,
}));

fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), "utf-8");
console.log(`Exported ${payload.length} topics to ${outPath}`);
