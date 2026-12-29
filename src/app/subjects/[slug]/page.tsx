import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TECHNICAL_SUBJECTS, getSubjectBySlug } from "@/data/syllabus";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { getVideoSummaryMap } from "@/lib/videos-data";
import { SubjectChecklistClient } from "@/components/SubjectChecklistClient";

export function generateStaticParams() {
  return TECHNICAL_SUBJECTS.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const subject = getSubjectBySlug(slug);
  if (!subject || subject.section === "part-b") {
    return {};
  }

  const topicCount = subject.groups.reduce(
    (sum, g) => sum + g.topics.length,
    0
  );
  const fullTitle = `${subject.name} — HEC NSCT 2027 Syllabus`;
  const midTitle = `${subject.name} — NSCT 2027 Syllabus`;
  const title =
    fullTitle.length <= 60
      ? fullTitle
      : midTitle.length <= 60
        ? midTitle
        : `${subject.name.split("&")[0].trim()} — NSCT 2027 Syllabus`;
  let description = `${subject.name} (${subject.weightLabel}): ${topicCount} official HEC NSCT 2027 topics, verbatim outline, CLOs & MCQ revision videos.`;
  if (description.length > 158) {
    description = `${subject.name} (${subject.weightLabel}): ${topicCount} HEC NSCT 2027 topics, outline, CLOs & revision videos.`;
  }
  const canonicalPath = `/subjects/${subject.slug}`;

  return {
    title: { absolute: title },
    description,
    keywords: [
      `NSCT ${subject.name}`,
      `HEC NSCT 2027 ${subject.name}`,
      `${subject.name} syllabus outline`,
      `BS CS ${subject.name}`,
      `${subject.shortName} NSCT`,
    ],
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      url: `${SITE_URL}${canonicalPath}`,
      title: `${title} | ${SITE_NAME}`,
      description,
      siteName: SITE_NAME,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [OG_IMAGE.url],
    },
  };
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

  const subjectUrl = `${SITE_URL}/subjects/${subject.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: SITE_NAME,
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Subjects",
            item: `${SITE_URL}/subjects`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: subject.name,
            item: subjectUrl,
          },
        ],
      },
      {
        "@type": "Course",
        name: `${subject.name} (HEC NSCT 2027)`,
        description: subject.officialOutline,
        url: subjectUrl,
        provider: {
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <SubjectChecklistClient
        subject={subject}
        videoSummaries={subjectVideoSummaries}
        prevSubject={prev ? { slug: prev.slug, name: prev.name } : undefined}
        nextSubject={next ? { slug: next.slug, name: next.name } : undefined}
      />
    </>
  );
}
