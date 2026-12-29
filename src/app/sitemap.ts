import type { MetadataRoute } from "next";
import { TECHNICAL_SUBJECTS } from "@/data/syllabus";
import { LOCAL_PDF_PATH, SITE_URL } from "@/lib/site";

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
    {
      url: `${SITE_URL}/subjects`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/syllabus-pdf`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}${LOCAL_PDF_PATH}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/faq`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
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
