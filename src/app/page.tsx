import type { Metadata } from "next";
import { PART_B_SUBJECT, TECHNICAL_SUBJECTS } from "@/data/syllabus";
import { getAllVideos } from "@/lib/videos-data";
import {
  HOME_FAQS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site";
import { DashboardClient } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const videoLinks: Record<
    string,
    { url: string | null; duration: string | null }
  > = {};
  for (const v of getAllVideos()) {
    if (v.status === "verified" && v.url) {
      videoLinks[v.topicId] = { url: v.url, duration: v.duration };
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        alternateName: "HEC NSCT 2027 Study Dashboard",
        url: SITE_URL,
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "ItemList",
        name: "HEC NSCT 2027 BS Computer Science Syllabus Subjects",
        numberOfItems: TECHNICAL_SUBJECTS.length + 1,
        itemListElement: [
          ...TECHNICAL_SUBJECTS.map((s, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: s.name,
            url: `${SITE_URL}/subjects/${s.slug}`,
          })),
          {
            "@type": "ListItem",
            position: TECHNICAL_SUBJECTS.length + 1,
            name: PART_B_SUBJECT.name,
            url: `${SITE_URL}/part-b`,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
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
      <DashboardClient videoLinks={videoLinks} />
    </>
  );
}
