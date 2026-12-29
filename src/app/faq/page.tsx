import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText, HelpCircle } from "lucide-react";
import { NSCT_FAQS, OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

const title = "HEC NSCT 2027 FAQs — Syllabus, Weightage, Part B & Prep Guide";
const description =
  "Answers to common HEC NSCT 2027 BS Computer Science questions: exam format, Part A subject weightages, Part B rubric, negative marking, official PDF, and privacy.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "HEC NSCT FAQ",
    "NSCT passing marks",
    "NSCT exam format",
    "NSCT negative marking",
    "NSCT Part B",
    "HEC NSCT 2027 questions",
  ],
  alternates: {
    canonical: "/faq",
  },
  openGraph: {
    type: "article",
    url: `${SITE_URL}/faq`,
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

export default function FaqPage() {
  const pageUrl = `${SITE_URL}/faq`;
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
            name: "FAQs",
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: NSCT_FAQS.map((faq) => ({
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
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div
        className="flex items-center justify-between text-xs"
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
          className="inline-flex items-center gap-1 font-mono text-[11px] transition-colors hover:text-[var(--text-primary)]"
        >
          <FileText className="h-3 w-3" />
          Official PDF
        </Link>
      </div>

      <header className="space-y-1.5">
        <div
          className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Exam Guide
        </div>
        <h1
          className="text-2xl font-bold tracking-tight sm:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          HEC NSCT 2027 FAQs
        </h1>
        <p className="text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
          Straight answers on the exam pattern, subject weightages, official
          syllabus PDF, Part B prompt-writing rubric, and account privacy.
        </p>
      </header>

      <section className="hairline-panel overflow-hidden rounded-xl">
        {NSCT_FAQS.map((faq, idx) => (
          <article
            key={faq.question}
            className="space-y-1.5 px-5 py-4"
            style={
              idx > 0
                ? { borderTop: "1px solid var(--border-subtle)" }
                : undefined
            }
          >
            <h2
              className="text-sm font-semibold leading-snug tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {faq.question}
            </h2>
            <p
              className="text-[13px] leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              {faq.answer}
            </p>
          </article>
        ))}
      </section>

      <section className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
        <Link
          href="/syllabus-pdf"
          className="pressable inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-medium"
          style={{
            backgroundColor: "var(--text-primary)",
            color: "var(--bg-surface)",
          }}
        >
          Read Official PDF
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/part-b"
          className="pressable inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-medium transition-colors hover:bg-[var(--bg-subtle)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-strong)",
            color: "var(--text-primary)",
          }}
        >
          Part B Rubric
        </Link>
        <Link
          href="/subjects/database-systems"
          className="pressable inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-medium transition-colors hover:bg-[var(--bg-subtle)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-strong)",
            color: "var(--text-primary)",
          }}
        >
          Database Systems
        </Link>
        <Link
          href="/subjects/operating-systems"
          className="pressable inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-medium transition-colors hover:bg-[var(--bg-subtle)]"
          style={{
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-strong)",
            color: "var(--text-primary)",
          }}
        >
          Operating Systems
        </Link>
      </section>
    </div>
  );
}
