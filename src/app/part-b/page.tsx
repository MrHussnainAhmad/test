import type { Metadata } from "next";
import { PART_B_SUBJECT } from "@/data/syllabus";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { getVideoSummaryMap } from "@/lib/videos-data";
import { PartBClient } from "@/components/PartBClient";

const title = "NSCT 2027 Part B: Prompt-Writing Rubric & Checklist";
const description =
  "Official HEC NSCT 2027 Part B prompt-writing preparation: C1–C5 100-mark rubric, 7-point checklist, crediting rules, result bands, and revision videos.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "NSCT Part B prompt writing",
    "HEC NSCT 2027 Part B rubric",
    "NSCT C1 C5 rubric",
    "HEC NSCT prompt writing task",
  ],
  alternates: {
    canonical: "/part-b",
  },
  openGraph: {
    type: "article",
    url: `${SITE_URL}/part-b`,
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

export default function PartBPage() {
  const videoMap = getVideoSummaryMap();
  const partBVideos: typeof videoMap = {};
  for (const g of PART_B_SUBJECT.groups) {
    for (const t of g.topics) {
      if (videoMap[t.topicId]) {
        partBVideos[t.topicId] = videoMap[t.topicId];
      }
    }
  }

  const pageUrl = `${SITE_URL}/part-b`;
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
            name: PART_B_SUBJECT.name,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "LearningResource",
        name: "HEC NSCT 2027 Part B: Prompt-Writing Task",
        description,
        url: pageUrl,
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
      <PartBClient subject={PART_B_SUBJECT} videoSummaries={partBVideos} />
    </>
  );
}
