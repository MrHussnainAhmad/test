import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FileText,
  Play,
} from "lucide-react";
import {
  PART_B_SUBJECT,
  PART_B_TOPICS,
  SECTION_1_SUBJECTS,
  SECTION_1_TOPICS,
  SECTION_2_SUBJECTS,
  SECTION_2_TOPICS,
  TECHNICAL_SUBJECTS,
  TECHNICAL_TOPICS,
} from "@/data/syllabus";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import type { SubjectDefinition } from "@/types/syllabus";

const title = "All 13 HEC NSCT 2027 Subjects & Syllabus Outlines (BS CS)";
const description =
  "Complete directory of all 13 official HEC NSCT 2027 BS Computer Science subjects plus Part B prompt-writing: official weightages, credit hours, prerequisites, verbatim outlines, and 262 revision topics.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "HEC NSCT 2027 subjects",
    "NSCT BS CS subjects",
    "NSCT syllabus list",
    "HEC NSCT computing core",
    "HEC NSCT domain core",
    "NSCT subject weightages",
    "NSCT 2027 syllabus outlines",
  ],
  alternates: {
    canonical: "/subjects",
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/subjects`,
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

function renderSubjectCard(s: SubjectDefinition) {
  const isSec2 = s.section === "section-2";
  const accentColor = isSec2 ? "var(--accent-sec2)" : "var(--accent-sec1)";
  const topicCount = s.groups.reduce((sum, g) => sum + g.topics.length, 0);

  return (
    <article
      key={s.slug}
      className="hairline-panel flex flex-col justify-between gap-3 rounded-xl p-5"
    >
      <div className="space-y-2">
        <div
          className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            {s.weightLabel}
          </span>
          <span className="tabular-nums">
            {topicCount} topics · Cr {s.creditHours}
          </span>
        </div>

        <h3
          className="text-[15px] font-semibold tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          <Link
            href={`/subjects/${s.slug}`}
            className="underline-offset-2 hover:underline"
          >
            {s.name}
          </Link>
        </h3>

        <p
          className="text-xs leading-relaxed"
          style={{ color: "var(--text-secondary)" }}
        >
          {s.officialOutline}
        </p>
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11.5px]"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        <div
          className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span>Prereq: {s.prerequisites}</span>
          <Link
            href={`/syllabus-pdf?page=${s.pdfPage}`}
            className="underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
          >
            PDF p.{s.pdfPage}
          </Link>
        </div>

        <Link
          href={`/subjects/${s.slug}`}
          className="inline-flex shrink-0 items-center gap-1 font-medium underline-offset-2 hover:underline"
          style={{ color: "var(--text-primary)" }}
        >
          Open checklist
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

export default function SubjectsIndexPage() {
  const pageUrl = `${SITE_URL}/subjects`;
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
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        name: title,
        description,
        url: pageUrl,
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
      {
        "@type": "ItemList",
        name: "HEC NSCT 2027 BS Computer Science Subjects",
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
    <div className="space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Breadcrumb */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Overview
        </Link>
        <Link
          href="/syllabus-pdf"
          className="inline-flex items-center gap-1 font-mono text-[11px] transition-colors hover:text-[var(--text-primary)] hover:underline"
        >
          <FileText className="h-3 w-3" />
          Official HEC PDF
        </Link>
      </div>

      {/* Header */}
      <header className="space-y-2.5">
        <div
          className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Official HEC NSCT 2027 · BS CS
        </div>
        <h1
          className="text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          All 13 HEC NSCT 2027 Subjects &amp; Outlines
        </h1>
        <p
          className="max-w-2xl text-xs leading-relaxed sm:text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Browse every official Computing Core and BS Computer Science Domain
          Core subject plus Part B prompt-writing. Each subject includes its
          verbatim HEC outline, official weightage, credit hours, prerequisites,
          interactive checklist, and in-app revision videos.
        </p>

        {/* Compact Summary Strip */}
        <div
          className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 font-mono text-[11.5px]"
          style={{ color: "var(--text-secondary)" }}
        >
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent-sec1)" }}
            />
            {SECTION_1_SUBJECTS.length} Sec I · {SECTION_1_TOPICS.length} topics (75%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent-sec2)" }}
            />
            {SECTION_2_SUBJECTS.length} Sec II · {SECTION_2_TOPICS.length} topics (25%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent-partb)" }}
            />
            Part B · {PART_B_TOPICS.length} items (100 marks)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Play className="h-3 w-3 fill-current text-red-500" />
            {TECHNICAL_TOPICS.length + PART_B_TOPICS.length} revision videos
          </span>
        </div>
      </header>

      {/* Section I: Computing Core */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="text-base font-bold tracking-tight sm:text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            Section I — Computing Core (75% of Part A)
          </h2>
          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            10 subjects · 7.5% Part A each
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {SECTION_1_SUBJECTS.map(renderSubjectCard)}
        </div>
      </section>

      {/* Section II: BS CS Domain Core */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="text-base font-bold tracking-tight sm:text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            Section II — BS CS Domain Core (25% of Part A)
          </h2>
          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            3 subjects · 8.33% Part A each
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4">
          {SECTION_2_SUBJECTS.map(renderSubjectCard)}
        </div>
      </section>

      {/* Part B: Independent Track */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="text-base font-bold tracking-tight sm:text-lg"
            style={{ color: "var(--text-primary)" }}
          >
            Part B — Prompt-Writing Task (Independent)
          </h2>
          <span
            className="font-mono text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            30 min · 100 marks (C1–C5 rubric)
          </span>
        </div>

        <article className="hairline-panel space-y-3 rounded-xl p-5">
          <div
            className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: "var(--accent-partb)" }}
              />
              {PART_B_SUBJECT.weightLabel}
            </span>
            <span className="tabular-nums">
              {PART_B_TOPICS.length} checklist items · PDF pp. 7 &amp; 13–23
            </span>
          </div>

          <h3
            className="text-[15px] font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            <Link href="/part-b" className="underline-offset-2 hover:underline">
              {PART_B_SUBJECT.name}
            </Link>
          </h3>

          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {PART_B_SUBJECT.officialOutline}
          </p>

          <div
            className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11.5px]"
            style={{ borderTop: "1px solid var(--border-subtle)" }}
          >
            <Link
              href="/syllabus-pdf?page=13"
              className="font-mono text-[10.5px] underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
              style={{ color: "var(--text-muted)" }}
            >
              Read rubric in PDF (p.13)
            </Link>
            <Link
              href="/part-b"
              className="inline-flex items-center gap-1 font-medium underline-offset-2 hover:underline"
              style={{ color: "var(--text-primary)" }}
            >
              Open Part B rubric
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
