"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import type { SubjectDefinition, VideoSummary } from "@/types/syllabus";
import { getTopicSearchKeywords } from "@/lib/topic-keywords";
import { buildSubjectVideoQueue } from "@/lib/video-queue";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { TopicRow } from "@/components/TopicRow";

interface PartBClientProps {
  subject: SubjectDefinition;
  videoSummaries: Record<string, VideoSummary>;
}

const RUBRIC_ROWS = [
  {
    id: "C1",
    name: "Knowledge application & abstraction",
    ga: "GA1",
    marks: 20,
    required: "C1.b & C1.c",
    summary: "Sub-systems, abstract models (DFD, state machine), quantitative basis (recall vs precision, lead time).",
  },
  {
    id: "C2",
    name: "Problem identification & formulation",
    ga: "GA2",
    marks: 25,
    required: "C2.b & C2.c",
    summary: "End-to-end framing, root-cause hypotheses, 3+ conflicts, stakeholders incl. weaker voices, facts vs unknowns.",
  },
  {
    id: "C3",
    name: "Design & evaluation",
    ga: "GA3",
    marks: 25,
    required: "C3.c, d & e",
    summary: "Full chain + offline degraded mode, 2+ alternatives, metrics, safety/spoofing, society/law, budget limits.",
  },
  {
    id: "C4",
    name: "Tools, techniques & limitations",
    ga: "GA4",
    marks: 20,
    required: "C4.c",
    summary: "Specific fitting tool classes, justified vs alternatives, explicit limits, legacy gaps, validation, AI limits.",
  },
  {
    id: "C5",
    name: "Prompt craft & verifiability",
    ga: "GA5",
    marks: 10,
    required: "All 5",
    summary: "Role/context/goal, structured asks, deliverables format, assumptions/clarifying questions, no padding.",
  },
];

const SEVEN_POINT_CHECKLIST = [
  "Give the assistant the context, its role and the goal.",
  "Say what is known, what is uncertain and what must be found out, including the unexplained failure.",
  "Ask for the models and abstractions the design needs, and the knowledge they rest on.",
  "Name the conflicting requirements and stakeholders, and say how trade-offs should be decided.",
  "Ask for a design and for how it will be evaluated, including safety, society, culture and environment.",
  "Ask for tools, techniques and technologies to be chosen and justified, with their limitations.",
  "Say what the answer should look like and how the assistant should handle assumptions and doubts.",
];

type RefTab = "rubric" | "checklist" | "rules";

export function PartBClient({ subject, videoSummaries }: PartBClientProps) {
  const { openVideoPlayer, stats, isCompleted, toggleTopic, resetProgress } =
    useStudyProgress();
  const [activeTab, setActiveTab] = useState<RefTab>("rubric");
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [noteSignals, setNoteSignals] = useState<Record<string, number>>({});

  const videoQueue = useMemo(
    () => buildSubjectVideoQueue(subject, videoSummaries),
    [subject, videoSummaries]
  );

  const allTopicIds = useMemo(
    () => subject.groups.flatMap((g) => g.topics.map((t) => t.topicId)),
    [subject.groups]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (document.activeElement?.tagName ?? "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      const key = e.key.toLowerCase();
      if (key === "j" || e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedIndex((p) => Math.min(allTopicIds.length - 1, p + 1));
      } else if (key === "k" || e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedIndex((p) => Math.max(0, p <= 0 ? 0 : p - 1));
      } else if ((key === "x" || e.key === " ") && focusedIndex >= 0) {
        e.preventDefault();
        toggleTopic(allTopicIds[focusedIndex]);
      } else if (key === "v" && focusedIndex >= 0) {
        const tid = allTopicIds[focusedIndex];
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
      } else if (key === "n" && focusedIndex >= 0) {
        e.preventDefault();
        const tid = allTopicIds[focusedIndex];
        setNoteSignals((prev) => ({ ...prev, [tid]: (prev[tid] ?? 0) + 1 }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [allTopicIds, focusedIndex, openVideoPlayer, subject.groups, toggleTopic, videoQueue, videoSummaries]);

  const handleReset = async () => {
    setResetting(true);
    try {
      await resetProgress("part-b");
      setResetConfirmOpen(false);
    } finally {
      setResetting(false);
    }
  };

  let runningIdx = -1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-xs" style={{ color: "var(--text-muted)" }}>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Overview
        </Link>
        <span className="font-mono text-[11px]">HEC PDF · pp. 7 &amp; 13–23</span>
      </div>

      {/* Editorial Header */}
      <header className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-partb)" }} />
                Independent Track
              </span>
              <span>·</span>
              <span>30 min</span>
              <span>·</span>
              <span>100 marks</span>
              <span>·</span>
              <span>300–600 words</span>
            </div>
            <h1
              className="text-2xl font-bold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              {subject.name}
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Tracked separately from the 13 technical subjects. Plain text only — only your prompt is graded.
            </p>
          </div>

          <div className="flex items-end gap-4 sm:flex-col sm:items-end sm:gap-1">
            <span
              className="font-mono text-3xl font-semibold tabular-nums leading-none"
              style={{ color: "var(--accent-partb-text)" }}
            >
              {stats.partBPct}%
            </span>
            <div className="flex items-center gap-2">
              <span
                className="font-mono text-[11px] tabular-nums"
                style={{ color: "var(--text-muted)" }}
              >
                {stats.partBCompleted}/{stats.partBTotal}
              </span>
              <button
                type="button"
                onClick={() => setResetConfirmOpen((v) => !v)}
                className="pressable inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </div>
        </div>

        <div
          className="h-[3px] w-full overflow-hidden rounded-full"
          style={{ backgroundColor: "var(--bg-subtle)" }}
        >
          <div
            className="progress-bar-fill h-full rounded-full"
            style={{ width: `${stats.partBPct}%`, backgroundColor: "var(--accent-partb)" }}
          />
        </div>
      </header>

      {resetConfirmOpen && (
        <div
          className="fade-slide-in flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-2.5 text-xs"
          style={{
            backgroundColor: "var(--accent-danger-soft)",
            border: "1px solid var(--accent-danger-border)",
            color: "var(--accent-danger)",
          }}
        >
          <span>Clear all Part B progress? Technical subjects stay untouched.</span>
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
              onClick={handleReset}
              disabled={resetting}
              className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {resetting ? "Resetting…" : "Confirm"}
            </button>
          </div>
        </div>
      )}

      {/* Checklist Groups */}
      <div className="space-y-5">
        {subject.groups.map((group) => {
          const total = group.topics.length;
          const done = group.topics.filter((t) => isCompleted(t.topicId)).length;
          return (
            <section
              key={group.groupTitle}
              className="hairline-panel overflow-hidden rounded-xl"
            >
              <div className="flex items-center justify-between px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono text-[11px] tabular-nums"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {String(group.groupOrder).padStart(2, "0")}
                  </span>
                  <h2
                    className="text-[13px] font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {group.groupTitle}
                  </h2>
                </div>
                <span
                  className="font-mono text-[11px] tabular-nums"
                  style={{ color: "var(--text-muted)" }}
                >
                  {done}/{total}
                </span>
              </div>
              <div>
                {group.topics.map((topic) => {
                  runningIdx++;
                  const rowIdx = runningIdx;
                  return (
                    <TopicRow
                      key={topic.topicId}
                      topic={topic}
                      videoSummary={videoSummaries[topic.topicId]}
                      videoQueue={videoQueue}
                      accent="amber"
                      focused={focusedIndex === rowIdx}
                      onFocus={() => setFocusedIndex(rowIdx)}
                      externalNoteSignal={noteSignals[topic.topicId] ?? 0}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Underline-Tabbed Reference Panel */}
      <section className="space-y-4 pt-2">
        <div
          className="flex gap-5 overflow-x-auto"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          {(
            [
              ["rubric", "C1–C5 Rubric"],
              ["checklist", "7-Point Checklist"],
              ["rules", "Rules & Bands"],
            ] as const
          ).map(([id, label]) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className="relative shrink-0 pb-2.5 text-xs font-medium transition-colors"
                style={{
                  color: active ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                {label}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full"
                    style={{ backgroundColor: "var(--accent-partb)" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="fade-slide-in">
          {activeTab === "rubric" && (
            <div className="hairline-panel overflow-x-auto rounded-xl">
              <table className="w-full text-left text-xs">
                <thead
                  className="font-mono text-[10px] uppercase tracking-wider"
                  style={{
                    color: "var(--text-muted)",
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                >
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Criterion</th>
                    <th className="px-3 py-2.5 font-medium">GA</th>
                    <th className="px-3 py-2.5 font-medium">Marks</th>
                    <th className="px-3 py-2.5 font-medium">Lvl 4 Req.</th>
                    <th className="px-4 py-2.5 font-medium">Focus</th>
                  </tr>
                </thead>
                <tbody>
                  {RUBRIC_ROWS.map((r) => (
                    <tr
                      key={r.id}
                      style={{ borderTop: "1px solid var(--border-subtle)" }}
                    >
                      <td
                        className="whitespace-nowrap px-4 py-2.5 font-medium"
                        style={{ color: "var(--text-primary)" }}
                      >
                        <span className="mr-1.5 font-mono" style={{ color: "var(--accent-partb-text)" }}>
                          {r.id}
                        </span>
                        {r.name}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {r.ga}
                      </td>
                      <td className="px-3 py-2.5 font-mono font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                        {r.marks}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono text-[11px]" style={{ color: "var(--text-secondary)" }}>
                        {r.required}
                      </td>
                      <td className="px-4 py-2.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                        {r.summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "checklist" && (
            <ol className="hairline-panel divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl">
              {SEVEN_POINT_CHECKLIST.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-3 px-4 py-2.5 text-xs leading-relaxed"
                  style={{ color: "var(--text-primary)" }}
                >
                  <span
                    className="font-mono text-[11px] font-semibold tabular-nums"
                    style={{ color: "var(--accent-partb-text)" }}
                  >
                    {idx + 1}.
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>
          )}

          {activeTab === "rules" && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
              <div
                className="hairline-panel space-y-2 rounded-xl p-4"
                style={{ color: "var(--text-secondary)" }}
              >
                <div className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  Crediting rules &amp; flags
                </div>
                <ul className="list-disc space-y-1.5 pl-4 leading-relaxed">
                  <li>Only asks phrased in your own words earn credit (&gt;50% copied flags review).</li>
                  <li>Buzzwords without scenario purpose count as absent.</li>
                  <li>A clear technical error caps that criterion at Level 3.</li>
                  <li>Name your discipline first; never address the examiner.</li>
                </ul>
              </div>
              <div className="hairline-panel space-y-2 rounded-xl p-4">
                <div className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  Result bands (marks = weight × lvl ÷ 4)
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11.5px]">
                  {[
                    ["80–100", "Distinguished"],
                    ["65–79", "Proficient"],
                    ["50–64", "Competent"],
                    ["0–49", "Not yet competent"],
                  ].map(([range, label]) => (
                    <div
                      key={range}
                      className="rounded-lg px-2.5 py-1.5"
                      style={{ backgroundColor: "var(--bg-subtle)" }}
                    >
                      <span className="font-mono font-semibold tabular-nums" style={{ color: "var(--accent-partb-text)" }}>
                        {range}
                      </span>{" "}
                      <span style={{ color: "var(--text-secondary)" }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
