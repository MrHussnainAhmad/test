import { notFound } from "next/navigation";
import {
  TECHNICAL_SUBJECTS,
  getSubjectBySlug,
} from "@/data/syllabus";
import { getVideoSummaryMap } from "@/lib/videos-data";
import { SubjectChecklistClient } from "@/components/SubjectChecklistClient";

export function generateStaticParams() {
  return TECHNICAL_SUBJECTS.map((s) => ({ slug: s.slug }));
}

export default async function SubjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const subject = getSubjectBySlug(slug);

  if (!subject || subject.section === "part-b") {
    notFound();
  }

  const videoMap = getVideoSummaryMap();
  const subjectVideoSummaries: typeof videoMap = {};
  for (const g of subject.groups) {
    for (const t of g.topics) {
      if (videoMap[t.topicId]) {
        subjectVideoSummaries[t.topicId] = videoMap[t.topicId];
      }
    }
  }

  const idx = TECHNICAL_SUBJECTS.findIndex((s) => s.slug === subject.slug);
  const prev = idx > 0 ? TECHNICAL_SUBJECTS[idx - 1] : undefined;
  const next =
    idx >= 0 && idx < TECHNICAL_SUBJECTS.length - 1
      ? TECHNICAL_SUBJECTS[idx + 1]
      : undefined;

  return (
    <SubjectChecklistClient
      subject={subject}
      videoSummaries={subjectVideoSummaries}
      prevSubject={prev ? { slug: prev.slug, name: prev.name } : undefined}
      nextSubject={next ? { slug: next.slug, name: next.name } : undefined}
    />
  );
}
