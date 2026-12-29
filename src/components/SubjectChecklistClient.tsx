"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { SubjectDefinition, VideoSummary } from "@/types/syllabus";
import { getTopicSearchKeywords } from "@/lib/topic-keywords";
import { buildSubjectVideoQueue } from "@/lib/video-queue";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { TopicRow } from "@/components/TopicRow";

type FilterMode = "all" | "remaining" | "completed";

interface SubjectChecklistClientProps {
  subject: SubjectDefinition;
  videoSummaries: Record<string, VideoSummary>;
  prevSubject?: { slug: string; name: string };
  nextSubject?: { slug: string; name: string };
}

export function SubjectChecklistClient({
  subject,
  videoSummaries,
  prevSubject,
  nextSubject,
}: SubjectChecklistClientProps) {
  const {
    user,
    openVideoPlayer,
    stats,
    isCompleted,
    toggleTopic,
    resetProgress,
  } = useStudyProgress();
  const [filter, setFilter] = useState<FilterMode>("all");
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const [noteSignals, setNoteSignals] = useState<Record<string, number>>({});

  const isSection2 = subject.section === "section-2";
  const accent = isSection2 ? "emerald" : "indigo";
  const accentVar = isSection2 ? "var(--accent-sec2)" : "var(--accent-sec1)";

  const subjectStats = stats.bySubject[subject.slug] ?? {
    completed: 0,
    total: 0,
    pct: 0,
  };

  const videoQueue = useMemo(
    () => buildSubjectVideoQueue(subject, videoSummaries),
    [subject, videoSummaries]
  );

  // Flat list of currently visible topics for keyboard navigation
  const visibleTopicIds = useMemo(() => {
    const ids: string[] = [];
    for (const g of subject.groups) {
      if (collapsedGroups[g.groupTitle]) continue;
      for (const t of g.topics) {
        if (filter === "completed" && !isCompleted(t.topicId)) continue;
        if (filter === "remaining" && isCompleted(t.topicId)) continue;
        ids.push(t.topicId);
      }
    }
    return ids;
  }, [collapsedGroups, filter, isCompleted, subject.groups]);

  // Keyboard shortcuts: J/K or ↓/↑ move, Space/X toggle, V watch video, N note
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement?.tagName ?? "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if ((document.activeElement as HTMLElement | null)?.isContentEditable) return;
      if (visibleTopicIds.length === 0) return;

      const key = e.key.toLowerCase();
      if (key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = Math.min(visibleTopicIds.length - 1, prev + 1);
          document.getElementById(visibleTopicIds[next])?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if (key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((prev) => {
          const next = Math.max(0, prev <= 0 ? 0 : prev - 1);
          document.getElementById(visibleTopicIds[next])?.scrollIntoView({ block: "nearest" });
          return next;
        });
      } else if ((key === "x" || e.key === " ") && focusedIndex >= 0 && focusedIndex < visibleTopicIds.length) {
        e.preventDefault();
        toggleTopic(visibleTopicIds[focusedIndex]);
      } else if (key === "v" && focusedIndex >= 0 && focusedIndex < visibleTopicIds.length) {
        const tid = visibleTopicIds[focusedIndex];
        const vid = videoSummaries[tid];
        if (vid?.status === "verified" && vid.url && vid.videoId) {
          e.preventDefault();
          const tObj = subject.groups
            .flatMap((g) => g.topics)
            .find((t) => t.topicId === tid);
          openVideoPlayer(
            {
              topicId: tid,
              topicTitle: tObj?.title ?? tid,
              videoId: vid.videoId,
              url: vid.url,
              title: vid.title,
              channel: vid.channel,
              duration: vid.duration,
              keywords: tObj ? getTopicSearchKeywords(tObj) : undefined,
            },
            videoQueue
          );
        }
      } else if (key === "n" && focusedIndex >= 0 && focusedIndex < visibleTopicIds.length) {
        e.preventDefault();
        const tid = visibleTopicIds[focusedIndex];
        setNoteSignals((prev) => ({ ...prev, [tid]: (prev[tid] ?? 0) + 1 }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focusedIndex, openVideoPlayer, subject.groups, toggleTopic, videoQueue, videoSummaries, visibleTopicIds]);

  const handleResetSubject = async () => {
    setResetting(true);
    try {
      await resetProgress(subject.slug);
      setResetConfirmOpen(false);
    } finally {
      setResetting(false);
    }
  };

  const toggleGroup = (groupTitle: string) => {
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupTitle]: !prev[groupTitle],
    }));
  };

  let runningIndex = -1;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Overview
          </Link>
          <span>/</span>
          <Link
            href="/subjects"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Subjects
          </Link>
        </div>
        <Link
          href={`/syllabus-pdf?page=${subject.pdfPage}`}
          className="font-mono text-[11px] underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
        >
          HEC PDF · p.{subject.pdfPage}
        </Link>
      </div>

      {/* Open Editorial Header */}
      <header className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentVar }} />
                {isSection2 ? "Section II" : "Section I"}
              </span>
              <span>·</span>
              <span>{subject.weightLabel}</span>
              <span>·</span>
              <span>Cr {subject.creditHours}</span>
            </div>
            <h1
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              {subject.name}
            </h1>
          </div>

          <div className="shrink-0 sm:text-right">
            <span
              className="font-mono text-3xl font-semibold tabular-nums leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              {subjectStats.pct}%
            </span>
            <div
              className="mt-1 font-mono text-[11px] tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              {subjectStats.completed}/{subjectStats.total} topics
            </div>
          </div>
        </div>

        {/* Clean 3px Progress Track */}
        <div
          className="h-[3px] w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        >
          <div
            className="progress-bar-fill h-full rounded-full"
            style={{ width: `${subjectStats.pct}%`, backgroundColor: accentVar }}
          />
        </div>
      </header>

      {/* Sticky Minimal Action Bar */}
      <div
        className="sticky top-12 z-10 flex flex-wrap items-center justify-between gap-2 py-2.5 backdrop-blur-md lg:top-0"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-canvas) 90%, transparent)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex items-center gap-1">
          {(["all", "remaining", "completed"] as const).map((mode) => {
            const count =
              mode === "all"
                ? subjectStats.total
                : mode === "completed"
                  ? subjectStats.completed
                  : subjectStats.total - subjectStats.completed;
            const active = filter === mode;
            return (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setFilter(mode);
                  setFocusedIndex(-1);
                }}
                className="pressable rounded-md px-2.5 py-1 text-xs font-medium capitalize"
                style={{
                  backgroundColor: active ? "var(--bg-subtle)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {mode === "completed" ? "Done" : mode}
                <span className="ml-1 font-mono text-[10px] opacity-70 tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <a
            href="#official-outline"
            className="pressable rounded-md px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ color: "var(--text-muted)" }}
          >
            Outline &amp; CLOs
          </a>
          {user && (
            <button
              type="button"
              onClick={() => setResetConfirmOpen((v) => !v)}
              className="pressable inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-muted)" }}
            >
              <RotateCcw className="h-3 w-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Inline Reset Confirm */}
      {resetConfirmOpen && (
        <div
          className="fade-slide-in flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-xs"
          style={{
            backgroundColor: "var(--accent-danger-soft)",
            border: "1px solid var(--accent-danger-border)",
            color: "var(--accent-danger)",
          }}
        >
          <span>
            Reset all {subjectStats.completed} completed topic
            {subjectStats.completed === 1 ? "" : "s"} in <strong>{subject.name}</strong>?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setResetConfirmOpen(false)}
              disabled={resetting}
              className="rounded-md px-2.5 py-1 text-[11px] font-medium"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-strong)",
                color: "var(--text-secondary)",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleResetSubject}
              disabled={resetting}
              className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {resetting ? "Resetting…" : "Confirm"}
            </button>
          </div>
        </div>
      )}

      {/* Topic Groups */}
      <div className="space-y-5">
        {subject.groups.map((group) => {
          const totalInGroup = group.topics.length;
          const completedInGroup = group.topics.filter((t) =>
            isCompleted(t.topicId)
          ).length;
          const groupDone = totalInGroup > 0 && completedInGroup === totalInGroup;

          const visibleTopics = group.topics.filter((t) => {
            if (filter === "completed") return isCompleted(t.topicId);
            if (filter === "remaining") return !isCompleted(t.topicId);
            return true;
          });

          if (visibleTopics.length === 0) return null;
          const collapsed = Boolean(collapsedGroups[group.groupTitle]);

          return (
            <section
              key={group.groupTitle}
              className="hairline-panel overflow-hidden rounded-xl"
            >
              <button
                type="button"
                onClick={() => toggleGroup(group.groupTitle)}
                aria-expanded={!collapsed}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {collapsed ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
                  )}
                  <span
                    className="font-mono text-[11px] tabular-nums"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {String(group.groupOrder).padStart(2, "0")}
                  </span>
                  <h2
                    className="truncate text-[13px] font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {group.groupTitle}
                  </h2>
                </div>

                <span
                  className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] tabular-nums"
                  style={{ color: groupDone ? "var(--accent-sec2-text)" : "var(--text-muted)" }}
                >
                  {groupDone && <Check className="h-3 w-3" />}
                  {completedInGroup}/{totalInGroup}
                </span>
              </button>

              {!collapsed && (
                <div>
                  {visibleTopics.map((topic) => {
                    runningIndex++;
                    const rowIdx = runningIndex;
                    return (
                      <TopicRow
                        key={topic.topicId}
                        topic={topic}
                        videoSummary={videoSummaries[topic.topicId]}
                        videoQueue={videoQueue}
                        accent={accent}
                        focused={focusedIndex === rowIdx}
                        onFocus={() => setFocusedIndex(rowIdx)}
                        externalNoteSignal={noteSignals[topic.topicId] ?? 0}
                      />
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}

        {filter !== "all" && visibleTopicIds.length === 0 && (
          <div
            className="hairline-panel rounded-xl p-10 text-center text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            {filter === "completed"
              ? "Nothing completed yet in this subject."
              : "Every topic in this subject is complete."}
          </div>
        )}
      </div>

      {/* Always-visible Official HEC NSCT 2027 Outline, Prerequisites & CLOs (SSR HTML for students & Google) */}
      <section
        id="official-outline"
        className="hairline-panel scroll-mt-24 space-y-4 rounded-xl p-5 text-xs"
        style={{ color: "var(--text-secondary)" }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            className="text-sm font-semibold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Official HEC NSCT 2027 Outline — {subject.name}
          </h2>
          <Link
            href={`/syllabus-pdf?page=${subject.pdfPage}`}
            className="font-mono text-[11px] underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
            style={{ color: "var(--text-muted)" }}
          >
            Cr {subject.creditHours} · Prereq: {subject.prerequisites} · PDF p.
            {subject.pdfPage}
          </Link>
        </div>

        <div>
          <h3
            className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--text-muted)" }}
          >
            Verbatim Course Outline
          </h3>
          <p className="leading-relaxed">{subject.officialOutline}</p>
        </div>

        <div>
          <h3
            className="mb-1 text-[11.5px] font-semibold uppercase tracking-wide"
            style={{ color: "var(--text-muted)" }}
          >
            Course Learning Outcomes (CLOs)
          </h3>
          <ul className="list-disc space-y-1 pl-4 leading-relaxed">
            {subject.clos.map((clo) => (
              <li key={clo}>{clo}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer Nav + Desktop Keyboard Shortcut Hint */}
      <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs">
          {prevSubject && (
            <Link
              href={`/subjects/${prevSubject.slug}`}
              className="pressable rounded-md px-2.5 py-1.5 transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-secondary)" }}
            >
              ← {prevSubject.name}
            </Link>
          )}
          {nextSubject && (
            <Link
              href={`/subjects/${nextSubject.slug}`}
              className="pressable rounded-md px-2.5 py-1.5 transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-secondary)" }}
            >
              {nextSubject.name} →
            </Link>
          )}
        </div>

        <div
          className="hidden items-center gap-2 text-[10.5px] lg:flex"
          style={{ color: "var(--text-muted)" }}
        >
          <span><span className="kbd-hint">J</span>/<span className="kbd-hint">K</span> move</span>
          <span><span className="kbd-hint">Space</span> check</span>
          <span><span className="kbd-hint">V</span> video</span>
          <span><span className="kbd-hint">N</span> note</span>
        </div>
      </div>
    </div>
  );
}
