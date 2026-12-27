"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  CornerDownLeft,
  Search,
  X,
} from "lucide-react";
import {
  ALL_TOPICS,
  SUBJECTS,
  SUBJECT_BY_SLUG,
} from "@/data/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";

interface PaletteItem {
  key: string;
  kind: "subject" | "topic";
  title: string;
  subtitle: string;
  href: string;
  section: "section-1" | "section-2" | "part-b";
  completed?: boolean;
  badge: string;
  searchBlob: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { isCompleted, stats } = useStudyProgress();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const indexItems = useMemo<PaletteItem[]>(() => {
    const subjectItems: PaletteItem[] = SUBJECTS.map((s) => ({
      key: `subj:${s.slug}`,
      kind: "subject",
      title: s.name,
      subtitle: `${s.shortName} · ${s.weightLabel}`,
      href: s.section === "part-b" ? "/part-b" : `/subjects/${s.slug}`,
      section: s.section,
      badge: `${stats.bySubject[s.slug]?.pct ?? 0}%`,
      searchBlob: `${s.name} ${s.shortName} ${s.section} ${s.weightLabel}`.toLowerCase(),
    }));

    const topicItems: PaletteItem[] = ALL_TOPICS.map((t) => {
      const subj = SUBJECT_BY_SLUG[t.subjectSlug];
      return {
        key: `topic:${t.topicId}`,
        kind: "topic",
        title: t.title,
        subtitle: `${subj?.shortName ?? t.subjectSlug} · ${t.groupTitle}`,
        href:
          t.section === "part-b"
            ? `/part-b#${t.topicId}`
            : `/subjects/${t.subjectSlug}#${t.topicId}`,
        section: t.section,
        completed: isCompleted(t.topicId),
        badge: subj?.shortName ?? "",
        searchBlob:
          `${t.title} ${t.mcqFocus} ${t.groupTitle} ${subj?.name ?? ""} ${subj?.shortName ?? ""}`.toLowerCase(),
      };
    });

    return [...subjectItems, ...topicItems];
  }, [isCompleted, stats.bySubject]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return indexItems.filter((i) => i.kind === "subject");
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    const matched = indexItems.filter((item) =>
      tokens.every((tok) => item.searchBlob.includes(tok))
    );
    // Prioritize subjects first, then title matches
    matched.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === "subject" ? -1 : 1;
      const aStarts = a.title.toLowerCase().includes(q) ? 0 : 1;
      const bStarts = b.title.toLowerCase().includes(q) ? 0 : 1;
      return aStarts - bStarts;
    });
    return matched.slice(0, 24);
  }, [indexItems, query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActiveIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  if (!open) return null;

  const go = (item: PaletteItem) => {
    onClose();
    router.push(item.href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      go(results[activeIndex]);
    }
  };

  const dotColor = (section: PaletteItem["section"]) =>
    section === "section-2"
      ? "var(--accent-sec2)"
      : section === "part-b"
        ? "var(--accent-partb)"
        : "var(--accent-sec1)";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Quick search subjects and topics"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
        }}
        onKeyDown={handleKeyDown}
      >
        <div
          className="flex items-center gap-3 px-4 py-3"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to any subject, topic, or MCQ concept..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-[color:var(--text-muted)]"
            style={{ color: "var(--text-primary)" }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md p-1 transition-colors hover:opacity-80"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul
          ref={listRef}
          className="max-h-[52vh] overflow-y-auto py-1.5"
          role="listbox"
        >
          {results.length === 0 ? (
            <li
              className="px-4 py-8 text-center text-xs"
              style={{ color: "var(--text-muted)" }}
            >
              No matching subjects or topics for &ldquo;{query}&rdquo;.
            </li>
          ) : (
            results.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <li
                  key={item.key}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => go(item)}
                  className="mx-1.5 flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-xs transition-colors"
                  style={{
                    backgroundColor: selected ? "var(--bg-subtle)" : "transparent",
                  }}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {item.kind === "topic" ? (
                      item.completed ? (
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--accent-sec2)" }}
                        />
                      ) : (
                        <Circle
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: "var(--border-strong)" }}
                        />
                      )
                    ) : (
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColor(item.section) }}
                      />
                    )}
                    <div className="min-w-0">
                      <div
                        className="truncate text-[13px] font-medium"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {item.title}
                      </div>
                      <div
                        className="truncate text-[11px]"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums"
                      style={{
                        backgroundColor: "var(--bg-canvas)",
                        color: "var(--text-secondary)",
                        border: "1px solid var(--border-subtle)",
                      }}
                    >
                      {item.badge}
                    </span>
                    {selected && (
                      <CornerDownLeft
                        className="h-3 w-3"
                        style={{ color: "var(--text-muted)" }}
                      />
                    )}
                  </div>
                </li>
              );
            })
          )}
        </ul>

        <div
          className="flex items-center justify-between px-4 py-2 text-[11px]"
          style={{
            borderTop: "1px solid var(--border-subtle)",
            backgroundColor: "var(--bg-canvas)",
            color: "var(--text-muted)",
          }}
        >
          <span className="font-mono">↑↓ navigate · ↵ jump · esc close</span>
          <span className="font-mono tabular-nums">
            {query.trim() ? `${results.length} results` : "13 subjects + Part B"}
          </span>
        </div>
      </div>
    </div>
  );
}
