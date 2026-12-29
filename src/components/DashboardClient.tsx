"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight, Play } from "lucide-react";
import {
  PART_B_SUBJECT,
  SECTION_1_SUBJECTS,
  SECTION_2_SUBJECTS,
  TECHNICAL_SUBJECTS,
} from "@/data/syllabus";
import { getTopicSearchKeywords } from "@/lib/topic-keywords";
import { preloadVideoThumbnail } from "@/lib/video-preload";
import { buildTechnicalVideoQueue } from "@/lib/video-queue";
import type { SubjectDefinition } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";

type SubjectFilter = "all" | "in-progress" | "not-started" | "completed";

export interface DashboardVideoInfo {
  videoId: string;
  url: string;
  title: string | null;
  channel: string | null;
  duration: string | null;
}

interface DashboardClientProps {
  videoLinks: Record<string, DashboardVideoInfo>;
}

export function DashboardClient({ videoLinks }: DashboardClientProps) {
  const {
    stats,
    isCompleted,
    toggleTopic,
    openVideoPlayer,
    progress,
    sessionCompletedCount,
  } = useStudyProgress();
  const [filter, setFilter] = useState<SubjectFilter>("all");

  const videoQueue = useMemo(
    () => buildTechnicalVideoQueue(TECHNICAL_SUBJECTS, videoLinks),
    [videoLinks]
  );

  // Dynamically identify next topic to study (most recently active incomplete subject, else first incomplete)
  const upNext = useMemo(() => {
    let bestSubject: SubjectDefinition | null = null;
    let bestTime = "";

    for (const s of TECHNICAL_SUBJECTS) {
      const st = stats.bySubject[s.slug];
      if (!st || st.completed >= st.total) continue;
      for (const g of s.groups) {
        for (const t of g.topics) {
          const ts = progress[t.topicId]?.updatedAt ?? "";
          if (ts && ts > bestTime) {
            bestTime = ts;
            bestSubject = s;
          }
        }
      }
    }

    if (!bestSubject) {
      bestSubject =
        TECHNICAL_SUBJECTS.find((s) => {
          const st = stats.bySubject[s.slug];
          return st && st.completed < st.total;
        }) ?? null;
    }

    if (!bestSubject) return null;
    const topic = bestSubject.groups
      .flatMap((g) => g.topics)
      .find((t) => !isCompleted(t.topicId));
    if (!topic) return null;

    return {
      subject: bestSubject,
      topic,
      video: videoLinks[topic.topicId] ?? null,
    };
  }, [isCompleted, progress, stats.bySubject, videoLinks]);

  const filterSubject = (s: SubjectDefinition): boolean => {
    const st = stats.bySubject[s.slug];
    if (!st) return true;
    if (filter === "completed") return st.completed === st.total && st.total > 0;
    if (filter === "not-started") return st.completed === 0;
    if (filter === "in-progress") return st.completed > 0 && st.completed < st.total;
    return true;
  };

  const sec1Filtered = SECTION_1_SUBJECTS.filter(filterSubject);
  const sec2Filtered = SECTION_2_SUBJECTS.filter(filterSubject);

  const filterCounts = useMemo(() => {
    let inProg = 0;
    let notStart = 0;
    let done = 0;
    for (const s of TECHNICAL_SUBJECTS) {
      const st = stats.bySubject[s.slug];
      if (!st) continue;
      if (st.completed === 0) notStart++;
      else if (st.completed === st.total) done++;
      else inProg++;
    }
    return { all: TECHNICAL_SUBJECTS.length, inProg, notStart, done };
  }, [stats.bySubject]);

  const sec1Segment = (stats.section1Pct / 100) * 75;
  const sec2Segment = (stats.section2Pct / 100) * 25;

  const renderSubjectRow = (s: SubjectDefinition) => {
    const isSec2 = s.section === "section-2";
    const st = stats.bySubject[s.slug] ?? { completed: 0, total: 0, pct: 0 };
    const nextTopic = s.groups
      .flatMap((g) => g.topics)
      .find((t) => !isCompleted(t.topicId));
    const accentColor = isSec2 ? "var(--accent-sec2)" : "var(--accent-sec1)";

    return (
      <Link
        key={s.slug}
        href={`/subjects/${s.slug}`}
        className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-hover)] sm:gap-4"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        {/* Surgical Status Dot */}
        <span
          className="h-2 w-2 shrink-0 rounded-full transition-transform duration-150 group-hover:scale-125"
          style={{
            backgroundColor:
              st.pct === 100
                ? "var(--accent-sec2)"
                : st.pct > 0
                  ? accentColor
                  : "var(--border-strong)",
          }}
        />

        {/* Subject Title + Quiet Next Hint */}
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
            {nextTopic ? `Next: ${nextTopic.title}` : "Completed"}
          </div>
        </div>

        {/* Official Weight */}
        <span
          className="hidden shrink-0 font-mono text-[11px] tabular-nums md:inline"
          style={{ color: "var(--text-muted)" }}
        >
          {s.partAWeightPct}%
        </span>

        {/* Inline Sleek Progress Bar */}
        <div
          className="hidden h-1.5 w-24 shrink-0 overflow-hidden rounded-full sm:block"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        >
          <div
            className="progress-bar-fill h-full rounded-full"
            style={{
              width: `${st.pct}%`,
              backgroundColor: st.pct === 100 ? "var(--accent-sec2)" : accentColor,
            }}
          />
        </div>

        {/* Tabular Fraction & Percentage */}
        <div className="flex w-20 shrink-0 items-center justify-end gap-2 font-mono text-[11.5px] tabular-nums">
          <span style={{ color: "var(--text-muted)" }}>
            {st.completed}/{st.total}
          </span>
          <span
            className="w-8 text-right font-semibold"
            style={{ color: st.pct > 0 ? "var(--text-primary)" : "var(--text-muted)" }}
          >
            {st.pct}%
          </span>
        </div>

        <ChevronRight
          className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100"
          style={{ color: "var(--text-muted)" }}
        />
      </Link>
    );
  };

  return (
    <div className="space-y-8">
      {/* Open Editorial Progress Header */}
      <section className="space-y-5">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="font-mono text-[11px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                HEC NSCT 2027 · BS CS
              </span>
              <Link
                href="/race"
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                style={{
                  border: "1px solid var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                Race →
              </Link>
              {sessionCompletedCount > 0 && (
                <span
                  className="fade-slide-in inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
                  style={{
                    backgroundColor: "var(--accent-sec2-soft)",
                    color: "var(--accent-sec2-text)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--accent-sec2)" }}
                  />
                  +{sessionCompletedCount} today
                </span>
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-3">
              <h1
                className="font-mono text-5xl font-semibold tracking-tight tabular-nums leading-none"
                style={{ color: "var(--text-primary)" }}
              >
                {stats.overallPct}%
              </h1>
              <span
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                <span className="font-mono font-medium tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {stats.overallCompleted}
                </span>
                /{stats.overallTotal} topics · Part A weighted{" "}
                <span className="font-mono font-medium tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {stats.weightedPartAPct}%
                </span>
              </span>
            </div>
          </div>

          {/* Crisp Inline Section Stats (no boxes) */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            <div>
              <div className="flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-sec1)" }} />
                Sec I · 75%
              </div>
              <div
                className="mt-0.5 font-mono text-sm font-semibold tabular-nums"
                style={{ color: "var(--text-primary)" }}
              >
                {stats.section1Pct}%
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5" style={{ color: "var(--text-muted)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-sec2)" }} />
                Sec II · 25%
              </div>
              <div
                className="mt-0.5 font-mono text-sm font-semibold tabular-nums"
                style={{ color: "var(--text-primary)" }}
              >
                {stats.section2Pct}%
              </div>
            </div>
            <Link href="/part-b" className="group">
              <div className="flex items-center gap-1.5 transition-colors group-hover:text-[var(--text-primary)]" style={{ color: "var(--text-muted)" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-partb)" }} />
                Part B
              </div>
              <div
                className="mt-0.5 font-mono text-sm font-semibold tabular-nums"
                style={{ color: "var(--accent-partb-text)" }}
              >
                {stats.partBCompleted}/{stats.partBTotal}
              </div>
            </Link>
          </div>
        </div>

        {/* Single 6px Proportional 75/25 Track */}
        <div
          className="relative h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        >
          <div
            className="progress-bar-fill absolute bottom-0 left-0 top-0"
            style={{
              width: `${sec1Segment}%`,
              backgroundColor: "var(--accent-sec1)",
            }}
          />
          <div
            className="progress-bar-fill absolute bottom-0 top-0"
            style={{
              left: "75%",
              width: `${sec2Segment}%`,
              backgroundColor: "var(--accent-sec2)",
            }}
          />
          <span
            className="pointer-events-none absolute bottom-0 top-0 w-[2px]"
            style={{ left: "75%", backgroundColor: "var(--bg-canvas)" }}
            aria-hidden="true"
          />
        </div>
      </section>

      {/* Interactive Up Next Strip — Live 1-Click Complete & Watch */}
      {upNext && (
        <section
          key={upNext.topic.topicId}
          className="hairline-panel fade-slide-in flex flex-col gap-3 rounded-xl px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center">
            <button
              type="button"
              onClick={() => toggleTopic(upNext.topic.topicId)}
              aria-label={`Mark "${upNext.topic.title}" complete`}
              title="Mark complete & advance"
              className="pressable mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border sm:mt-0"
              style={{
                backgroundColor: "var(--bg-canvas)",
                borderColor: "var(--border-strong)",
              }}
            >
              <Check
                className="h-3 w-3 opacity-0 transition-opacity hover:opacity-40"
                style={{ color: "var(--text-primary)" }}
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[11px]" style={{ color: "var(--text-muted)" }}>
                <span className="font-mono font-medium uppercase tracking-wider">Up next</span>
                <span>·</span>
                <span className="truncate">{upNext.subject.name}</span>
              </div>
              <div
                className="truncate text-[13.5px] font-semibold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {upNext.topic.title}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 pl-8 sm:pl-0">
            {upNext.video?.videoId && (
              <button
                type="button"
                onPointerEnter={() =>
                  preloadVideoThumbnail(upNext.video!.videoId)
                }
                onFocus={() => preloadVideoThumbnail(upNext.video!.videoId)}
                onClick={() =>
                  openVideoPlayer(
                    {
                      topicId: upNext.topic.topicId,
                      topicTitle: upNext.topic.title,
                      videoId: upNext.video!.videoId,
                      url: upNext.video!.url,
                      title: upNext.video!.title,
                      channel: upNext.video!.channel,
                      duration: upNext.video!.duration,
                      keywords: getTopicSearchKeywords(upNext.topic),
                    },
                    videoQueue
                  )
                }
                className="pressable inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors hover:bg-[var(--bg-subtle)]"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--text-primary)",
                  boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                }}
              >
                <Play className="h-3 w-3 fill-current text-red-500" />
                <span>Watch</span>
                {upNext.video.duration && (
                  <span className="font-mono text-[10px] font-normal tabular-nums" style={{ color: "var(--text-muted)" }}>
                    {upNext.video.duration}
                  </span>
                )}
              </button>
            )}
            <Link
              href={`/subjects/${upNext.subject.slug}#${upNext.topic.topicId}`}
              className="pressable inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              Open
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </section>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {(
            [
              ["all", "All", filterCounts.all],
              ["in-progress", "Active", filterCounts.inProg],
              ["not-started", "Unread", filterCounts.notStart],
              ["completed", "Done", filterCounts.done],
            ] as const
          ).map(([id, label, count]) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className="pressable rounded-md px-2.5 py-1 text-xs font-medium"
                style={{
                  backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {label}
                <span className="ml-1 font-mono text-[10px] opacity-70 tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <span className="hidden text-[11px] sm:inline" style={{ color: "var(--text-muted)" }}>
          <span className="kbd-hint">⌘K</span> or <span className="kbd-hint">/</span> to jump
        </span>
      </div>

      {/* Section I: Linear-Style Subject List */}
      {sec1Filtered.length > 0 && (
        <section className="hairline-panel overflow-hidden rounded-xl">
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-sec1)" }} />
              <h2 className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Section I — Computing Core
              </h2>
              <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                75% of Part A · 7.5% each
              </span>
            </div>
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              {stats.section1Completed}/{stats.section1Total}
            </span>
          </div>
          <div>{sec1Filtered.map(renderSubjectRow)}</div>
        </section>
      )}

      {/* Section II: BS CS Domain Core */}
      {sec2Filtered.length > 0 && (
        <section className="hairline-panel overflow-hidden rounded-xl">
          <div className="flex items-center justify-between px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-sec2)" }} />
              <h2 className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                Section II — BS CS Domain Core
              </h2>
              <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                25% of Part A · 8.33% each
              </span>
            </div>
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              {stats.section2Completed}/{stats.section2Total}
            </span>
          </div>
          <div>{sec2Filtered.map(renderSubjectRow)}</div>
        </section>
      )}

      {sec1Filtered.length === 0 && sec2Filtered.length === 0 && (
        <div
          className="hairline-panel rounded-xl px-4 py-10 text-center text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          No subjects in this filter.
        </div>
      )}

      {/* Part B Separate Row */}
      <section className="hairline-panel overflow-hidden rounded-xl">
        <Link
          href="/part-b"
          className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-[var(--bg-hover)] sm:gap-4"
        >
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: "var(--accent-partb)" }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span
                className="truncate text-[13.5px] font-medium tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {PART_B_SUBJECT.name}
              </span>
              <span
                className="hidden rounded px-1.5 py-0.5 font-mono text-[10px] font-medium sm:inline"
                style={{
                  backgroundColor: "var(--accent-partb-soft)",
                  color: "var(--accent-partb-text)",
                }}
              >
                Separate
              </span>
            </div>
            <div
              className="truncate text-[11.5px]"
              style={{ color: "var(--text-muted)" }}
            >
              30 min · 100 marks (C1–C5 rubric) · Not counted in technical %
            </div>
          </div>

          <div
            className="hidden h-1.5 w-24 shrink-0 overflow-hidden rounded-full sm:block"
            style={{ backgroundColor: "var(--bg-subtle)" }}
          >
            <div
              className="progress-bar-fill h-full rounded-full"
              style={{
                width: `${stats.partBPct}%`,
                backgroundColor: "var(--accent-partb)",
              }}
            />
          </div>

          <div className="flex w-20 shrink-0 items-center justify-end gap-2 font-mono text-[11.5px] tabular-nums">
            <span style={{ color: "var(--text-muted)" }}>
              {stats.partBCompleted}/{stats.partBTotal}
            </span>
            <span
              className="w-8 text-right font-semibold"
              style={{ color: "var(--accent-partb-text)" }}
            >
              {stats.partBPct}%
            </span>
          </div>

          <ChevronRight
            className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100"
            style={{ color: "var(--text-muted)" }}
          />
        </Link>
      </section>

      {/* Quiet 1-line exam note + quick resource links */}
      <footer
        className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] leading-relaxed"
        style={{ color: "var(--text-muted)" }}
      >
        <span>
          Part A: 2h · ~50–70 MCQs · No negative marking · No calculators · C/C++, Java, Python, SQL · 64-bit (int 4B, double 8B, ptr 8B) · 1 MB = 10⁶ B
        </span>
        <span className="flex shrink-0 items-center gap-3">
          <Link href="/syllabus-pdf" className="hover:text-[var(--text-primary)] hover:underline">
            Syllabus PDF
          </Link>
          <Link href="/faq" className="hover:text-[var(--text-primary)] hover:underline">
            FAQs
          </Link>
        </span>
      </footer>
    </div>
  );
}
