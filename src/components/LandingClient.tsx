"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  FileText,
  Play,
  ShieldCheck,
} from "lucide-react";
import {
  PART_B_SUBJECT,
  SECTION_1_SUBJECTS,
  SECTION_2_SUBJECTS,
} from "@/data/syllabus";
import type { SubjectDefinition } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

function renderLandingRow(s: SubjectDefinition) {
  const isSec2 = s.section === "section-2";
  const count = s.groups.reduce((sum, g) => sum + g.topics.length, 0);
  const accentColor = isSec2 ? "var(--accent-sec2)" : "var(--accent-sec1)";

  return (
    <Link
      key={s.slug}
      href={`/subjects/${s.slug}`}
      className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-hover)] sm:gap-4"
      style={{ borderTop: "1px solid var(--border-subtle)" }}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: accentColor }}
      />
      <div className="min-w-0 flex-1">
        <div
          className="truncate text-[13.5px] font-medium tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {s.name}
        </div>
        <div
          className="hidden truncate text-[11.5px] sm:block"
          style={{ color: "var(--text-muted)" }}
        >
          {s.creditHours} cr · PDF p.{s.pdfPage}
        </div>
      </div>
      <span
        className="shrink-0 font-mono text-[11px] tabular-nums"
        style={{ color: "var(--text-muted)" }}
      >
        {count} topics
      </span>
      <span
        className="hidden w-14 shrink-0 text-right font-mono text-[11px] font-medium tabular-nums sm:inline"
        style={{ color: "var(--text-secondary)" }}
      >
        {s.partAWeightPct}%
      </span>
      <ChevronRight
        className="h-3.5 w-3.5 shrink-0 opacity-40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-100"
        style={{ color: "var(--text-muted)" }}
      />
    </Link>
  );
}

export function LandingClient() {
  const { openAuthModal } = useStudyProgress();

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: "var(--bg-canvas)",
        color: "var(--text-primary)",
      }}
    >
      {/* Minimal Sticky Navbar */}
      <header
        className="sticky top-0 z-20 backdrop-blur-md"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--bg-canvas) 88%, transparent)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <span
              className="text-sm font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              NSCT 2027
            </span>
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium"
              style={{
                backgroundColor: "var(--bg-subtle)",
                color: "var(--text-muted)",
              }}
            >
              CS
            </span>
          </Link>

          <nav
            className="hidden items-center gap-5 text-xs font-medium md:flex"
            style={{ color: "var(--text-secondary)" }}
            aria-label="Primary navigation"
          >
            <Link
              href="/subjects"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Subjects
            </Link>
            <Link
              href="/syllabus-pdf"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Syllabus PDF
            </Link>
            <Link
              href="/part-b"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Part B
            </Link>
            <Link
              href="/faq"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              FAQs
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="pressable hidden rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)] sm:inline-flex"
              style={{ color: "var(--text-secondary)" }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("create")}
              className="pressable inline-flex items-center rounded-md px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              Start tracking
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-12 px-4 py-12 sm:px-6 sm:py-16">
        {/* Hero */}
        <section className="max-w-3xl space-y-5">
          <p
            className="font-mono text-[11px] font-medium uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            HEC NSCT 2027 · BS Computer Science
          </p>
          <h1
            className="text-3xl font-bold tracking-tight sm:text-5xl sm:leading-[1.1]"
            style={{ color: "var(--text-primary)" }}
          >
            HEC NSCT 2027 syllabus, outlines &amp; revision videos — all in one
            place.
          </h1>
          <p
            className="max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--text-secondary)" }}
          >
            Every official HEC topic and verbatim outline for BS Computer
            Science, the full 76-page specification PDF hosted right here, the
            Part B prompt-writing rubric, and short YouTube revision videos that
            play right inside the site.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => openAuthModal("create")}
              className="pressable inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold sm:text-[13px]"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              Start tracking progress
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <Link
              href="/syllabus-pdf"
              className="pressable inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors hover:bg-[var(--bg-subtle)] sm:text-[13px]"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-strong)",
                color: "var(--text-primary)",
              }}
            >
              <FileText className="h-3.5 w-3.5" />
              Read Official PDF
            </Link>
            <a
              href="#subjects"
              className="pressable inline-flex items-center gap-1 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)] sm:text-[13px]"
              style={{ color: "var(--text-secondary)" }}
            >
              Browse 13 subjects
              <ArrowDown className="h-3.5 w-3.5" />
            </a>
          </div>

          <p
            className="text-[11.5px]"
            style={{ color: "var(--text-muted)" }}
          >
            Free to browse with no account. Optional temporary study login uses
            only a display name &amp; PIN — no email or personal info stored.
          </p>
        </section>

        {/* Compact 3-Part Exam Structure Strip */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            {
              dot: "var(--accent-sec1)",
              title: "Section I · Computing Core",
              stat: "75% of Part A",
              detail: "10 subjects · 7.5% each · 204 official topics",
            },
            {
              dot: "var(--accent-sec2)",
              title: "Section II · BS CS Domain",
              stat: "25% of Part A",
              detail: "3 subjects · 8.33% each · 48 official topics",
            },
            {
              dot: "var(--accent-partb)",
              title: "Part B · Prompt Writing",
              stat: "100 marks",
              detail: "30 min · C1–C5 rubric · Independent of Part A",
            },
          ].map((card) => (
            <div key={card.title} className="hairline-panel rounded-xl p-4">
              <div
                className="flex items-center gap-2 text-xs font-medium"
                style={{ color: "var(--text-muted)" }}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: card.dot }}
                />
                {card.title}
              </div>
              <div
                className="mt-1.5 font-mono text-xl font-semibold tracking-tight tabular-nums"
                style={{ color: "var(--text-primary)" }}
              >
                {card.stat}
              </div>
              <div
                className="mt-0.5 text-[11.5px]"
                style={{ color: "var(--text-secondary)" }}
              >
                {card.detail}
              </div>
            </div>
          ))}
        </section>

        {/* Full Clickable Subject Directory */}
        <section id="subjects" className="scroll-mt-20 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2
                className="text-lg font-bold tracking-tight sm:text-xl"
                style={{ color: "var(--text-primary)" }}
              >
                Official HEC NSCT 2027 Subject Outlines
              </h2>
              <p
                className="mt-0.5 text-xs"
                style={{ color: "var(--text-secondary)" }}
              >
                Click any subject to read its verbatim HEC outline, CLOs, topic
                checklist, and play revision videos right here.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="inline-flex items-center gap-1.5">
                <Play className="h-3 w-3 fill-current text-red-500" />
                262 in-app revision videos
              </span>
              <Link
                href="/subjects"
                className="underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
              >
                All outlines →
              </Link>
            </div>
          </div>

          <div className="hairline-panel overflow-hidden rounded-xl">
            <div className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: "var(--accent-sec1)" }}
                />
                <h3
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Section I — Computing Core (75% of Part A)
                </h3>
              </div>
              <span
                className="font-mono text-[11px]"
                style={{ color: "var(--text-muted)" }}
              >
                10 subjects
              </span>
            </div>
            <div>{SECTION_1_SUBJECTS.map(renderLandingRow)}</div>
          </div>

          <div className="hairline-panel overflow-hidden rounded-xl">
            <div className="flex items-center justify-between px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: "var(--accent-sec2)" }}
                />
                <h3
                  className="text-xs font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  Section II — BS CS Domain Core (25% of Part A)
                </h3>
              </div>
              <span
                className="font-mono text-[11px]"
                style={{ color: "var(--text-muted)" }}
              >
                3 subjects
              </span>
            </div>
            <div>{SECTION_2_SUBJECTS.map(renderLandingRow)}</div>
          </div>

          <div className="hairline-panel overflow-hidden rounded-xl">
            <Link
              href="/part-b"
              className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-hover)] sm:gap-4"
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: "var(--accent-partb)" }}
              />
              <div className="min-w-0 flex-1">
                <div
                  className="truncate text-[13.5px] font-medium tracking-tight"
                  style={{ color: "var(--text-primary)" }}
                >
                  {PART_B_SUBJECT.name}
                </div>
                <div
                  className="truncate text-[11.5px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  30 min · 100 marks (C1–C5 rubric) · Plain-text prompt task
                </div>
              </div>
              <span
                className="shrink-0 font-mono text-[11px] tabular-nums"
                style={{ color: "var(--text-muted)" }}
              >
                10 items
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 opacity-40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-100"
                style={{ color: "var(--text-muted)" }}
              />
            </Link>
          </div>
        </section>

        {/* 2-Column Callout Strip */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link
            href="/syllabus-pdf"
            className="hairline-panel group flex flex-col justify-between gap-4 rounded-xl p-5 transition-colors hover:bg-[var(--bg-hover)]"
          >
            <div className="space-y-1.5">
              <div
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                <FileText className="h-3.5 w-3.5" />
                Hosted locally
              </div>
              <h2
                className="text-base font-semibold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Official HEC PDF right on this site
              </h2>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Read or download the full 76-page HEC NSCT 2027 Framework,
                Design and Specification PDF without redirecting away to
                hec.gov.pk. Jump directly to any subject page.
              </p>
            </div>
            <span
              className="inline-flex items-center gap-1 text-xs font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Open Syllabus PDF
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>

          <div className="hairline-panel flex flex-col justify-between gap-4 rounded-xl p-5">
            <div className="space-y-1.5">
              <div
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
                style={{ color: "var(--accent-sec2-text)" }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Privacy-first
              </div>
              <h2
                className="text-base font-semibold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                Temporary study login · zero personal info
              </h2>
              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                Your profile exists only to remember your checked topics and
                notes. Pick a nickname, username, and 4–8 digit PIN — we never
                ask for or store your email, phone number, or personal details.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium">
              <button
                type="button"
                onClick={() => openAuthModal("create")}
                className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
                style={{ color: "var(--text-primary)" }}
              >
                Create temporary profile
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link
                href="/faq"
                className="underline-offset-2 hover:underline"
                style={{ color: "var(--text-secondary)" }}
              >
                Read FAQs
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer
        className="mt-8"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        <div
          className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6"
          style={{ color: "var(--text-muted)" }}
        >
          <div className="space-y-1">
            <div className="font-semibold" style={{ color: "var(--text-primary)" }}>
              NSCT 2027 Study Studio · BS CS
            </div>
            <div className="font-mono text-[11px]">
              Part A: 2h · ~50–70 MCQs · No negative marking · No calculators ·
              C/C++, Java, Python, SQL
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/subjects"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Subjects
            </Link>
            <Link
              href="/syllabus-pdf"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Syllabus PDF
            </Link>
            <Link
              href="/faq"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              FAQs
            </Link>
            <Link
              href="/part-b"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Part B
            </Link>
            <Link
              href="/subjects/database-systems"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              DBMS
            </Link>
            <Link
              href="/subjects/operating-systems"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              OS
            </Link>
            <Link
              href="/subjects/computer-networks"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              CN
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
