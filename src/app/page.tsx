import type { Metadata } from "next";
import { PART_B_SUBJECT, TECHNICAL_SUBJECTS } from "@/data/syllabus";
import { getAllVideos } from "@/lib/videos-data";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/lib/site";
import { HomeSwitchClient } from "@/components/HomeSwitchClient";
import type { DashboardVideoInfo } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: {
    absolute: SITE_TITLE,
  },
  description: SITE_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const videoLinks: Record<string, DashboardVideoInfo> = {};
  for (const v of getAllVideos()) {
    if (v.status === "verified" && v.url && v.videoId) {
      videoLinks[v.topicId] = {
        videoId: v.videoId,
        url: v.url,
        title: v.title,
        channel: v.channel,
        duration: v.duration,
      };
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
      <HomeSwitchClient videoLinks={videoLinks} />
    </>
  );
}
