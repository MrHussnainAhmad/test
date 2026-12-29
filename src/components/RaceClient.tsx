"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RefreshCw, Trophy } from "lucide-react";
import type { RaceEntry } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";

interface RaceClientProps {
  initialEntries: RaceEntry[];
}

export function RaceClient({ initialEntries }: RaceClientProps) {
  const { stats, user, openAuthModal } = useStudyProgress();
  const [entries, setEntries] = useState<RaceEntry[]>(initialEntries);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await fetch("/api/race", { cache: "no-store" });
      if (!res.ok) {
        setError("Could not refresh leaderboard right now.");
        return;
      }
      const data = (await res.json()) as { entries?: RaceEntry[] };
      if (Array.isArray(data.entries)) {
        setEntries(data.entries);
      }
    } catch {
      setError("Network error while refreshing.");
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Overlay live optimistic stats onto the current user's row and re-rank instantaneously
  const rankedEntries = useMemo<RaceEntry[]>(() => {
    const merged = entries.map((e) =>
      e.isYou
        ? {
            ...e,
            name: user?.name ?? e.name,
            completedTopics: stats.overallCompleted,
            totalTopics: stats.overallTotal,
            overallPct: stats.overallPct,
            section1Pct: stats.section1Pct,
            section2Pct: stats.section2Pct,
            partBCompleted: stats.partBCompleted,
            partBTotal: stats.partBTotal,
            partBPct: stats.partBPct,
          }
        : e
    );

    merged.sort((a, b) => {
      if (b.completedTopics !== a.completedTopics) {
        return b.completedTopics - a.completedTopics;
      }
      if (b.partBCompleted !== a.partBCompleted) {
        return b.partBCompleted - a.partBCompleted;
      }
      return a.name.localeCompare(b.name);
    });

    return merged.map((item, idx) => ({
      ...item,
      rank: idx + 1,
    }));
  }, [entries, stats, user?.name]);

  const myEntry = rankedEntries.find((e) => e.isYou);

  return (
    <div className="space-y-6">
      <div
        className="flex items-center justify-between text-xs"
        style={{ color: "var(--text-muted)" }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Overview
        </Link>
        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={refreshing}
          className="pressable inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)] disabled:opacity-60"
          style={{ color: "var(--text-secondary)" }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Editorial Header */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div
            className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            <Trophy className="h-3.5 w-3.5" style={{ color: "var(--accent-partb)" }} />
            Leaderboard
          </div>
          <h1
            className="text-2xl font-bold tracking-tight sm:text-3xl"
            style={{ color: "var(--text-primary)" }}
          >
            Study Race
          </h1>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Compare syllabus coverage with friends — names only, usernames stay private.
          </p>
        </div>

        {myEntry && (
          <div className="shrink-0 sm:text-right">
            <div
              className="font-mono text-2xl font-semibold tabular-nums leading-none"
              style={{ color: "var(--text-primary)" }}
            >
              #{myEntry.rank}
            </div>
            <div
              className="mt-1 font-mono text-[11px] tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              of {rankedEntries.length}{" "}
              {rankedEntries.length === 1 ? "student" : "students"}
            </div>
          </div>
        )}
      </header>

      {error && (
        <div
          className="rounded-lg px-3.5 py-2 text-xs"
          style={{
            backgroundColor: "var(--accent-danger-soft)",
            border: "1px solid var(--accent-danger-border)",
            color: "var(--accent-danger)",
          }}
        >
          {error}
        </div>
      )}

      {!user ? (
        <section className="hairline-panel space-y-3 rounded-xl px-5 py-8 text-center">
          <p
            className="text-sm font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Join the Study Race
          </p>
          <p
            className="mx-auto max-w-md text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            Sign in with a temporary study profile to view and join the Study
            Race. Only your chosen display name is shown — no personal info is
            stored.
          </p>
          <div className="flex items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => openAuthModal("create")}
              className="pressable rounded-md px-3.5 py-2 text-xs font-medium"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              Create temporary profile
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="pressable rounded-md px-3.5 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                border: "1px solid var(--border-strong)",
                color: "var(--text-secondary)",
              }}
            >
              Sign in
            </button>
          </div>
        </section>
      ) : (
      <>
      {/* Race Track Panel */}
      <section className="hairline-panel overflow-hidden rounded-xl">
        <div
          className="flex items-center justify-between px-4 py-2.5 text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          <span className="font-mono uppercase tracking-wider">Rank &amp; Coverage</span>
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-sec1)" }} />
              Sec I (75%)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent-sec2)" }} />
              Sec II (25%)
            </span>
          </span>
        </div>

        {rankedEntries.length === 0 ? (
          <div
            className="px-4 py-10 text-center text-xs"
            style={{
              borderTop: "1px solid var(--border-subtle)",
              color: "var(--text-muted)",
            }}
          >
            No students yet. Refresh after joining.
          </div>
        ) : (
          <div>
            {rankedEntries.map((entry) => {
              const sec1Width = (entry.section1Pct / 100) * 75;
              const sec2Width = (entry.section2Pct / 100) * 25;
              const isLeader = entry.rank === 1 && entry.completedTopics > 0;

              return (
                <div
                  key={`${entry.rank}-${entry.isYou ? "you" : "peer"}-${entry.name}`}
                  className="px-4 py-3.5 transition-colors"
                  style={{
                    borderTop: "1px solid var(--border-subtle)",
                    backgroundColor: entry.isYou ? "var(--bg-subtle)" : "transparent",
                  }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="w-7 shrink-0 font-mono text-xs font-semibold tabular-nums"
                        style={{
                          color: isLeader
                            ? "var(--accent-partb-text)"
                            : "var(--text-muted)",
                        }}
                      >
                        #{entry.rank}
                      </span>
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="truncate text-[13.5px] font-semibold tracking-tight"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {entry.name}
                        </span>
                        {entry.isYou && (
                          <span
                            className="shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium"
                            style={{
                              backgroundColor: "var(--bg-surface)",
                              border: "1px solid var(--border-subtle)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            You
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-baseline gap-2.5 font-mono tabular-nums">
                      <span
                        className="hidden text-[11px] sm:inline"
                        style={{ color: "var(--text-muted)" }}
                      >
                        {entry.completedTopics}/{entry.totalTopics}
                      </span>
                      <span
                        className="text-sm font-semibold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {entry.overallPct}%
                      </span>
                    </div>
                  </div>

                  {/* Proportional 75/25 Race Bar */}
                  <div
                    className="relative mt-2.5 ml-10 h-2 overflow-hidden rounded-full"
                    style={{ backgroundColor: "var(--bg-canvas)" }}
                  >
                    <div
                      className="progress-bar-fill absolute bottom-0 left-0 top-0"
                      style={{
                        width: `${sec1Width}%`,
                        backgroundColor: "var(--accent-sec1)",
                      }}
                    />
                    <div
                      className="progress-bar-fill absolute bottom-0 top-0"
                      style={{
                        left: "75%",
                        width: `${sec2Width}%`,
                        backgroundColor: "var(--accent-sec2)",
                      }}
                    />
                    <span
                      className="pointer-events-none absolute bottom-0 top-0 w-[2px]"
                      style={{
                        left: "75%",
                        backgroundColor: entry.isYou
                          ? "var(--bg-subtle)"
                          : "var(--bg-surface)",
                      }}
                      aria-hidden="true"
                    />
                  </div>

                  <div
                    className="mt-1.5 ml-10 flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10.5px] tabular-nums"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <span>Sec I {entry.section1Pct}%</span>
                    <span>Sec II {entry.section2Pct}%</span>
                    <span>
                      Part B {entry.partBCompleted}/{entry.partBTotal}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {rankedEntries.length <= 1 && (
        <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>
          Share the site link with your friends — once they join with a name, they appear in the race automatically.
        </p>
      )}
      </>
      )}
    </div>
  );
}
