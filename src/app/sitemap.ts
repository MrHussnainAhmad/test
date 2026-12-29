import type { MetadataRoute } from "next";
import { TECHNICAL_SUBJECTS } from "@/data/syllabus";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const subjectEntries: MetadataRoute.Sitemap = TECHNICAL_SUBJECTS.map(
    (s) => ({
      url: `${SITE_URL}/subjects/${s.slug}`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    })
  );

  return [
    {
      url: `${SITE_URL}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...subjectEntries,
    {
      url: `${SITE_URL}/part-b`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.85,
    },
  ];
}
