"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertCircle,
  BookOpen,
  FileText,
  HelpCircle,
  LayoutGrid,
  LogOut,
  Menu,
  PenTool,
  RotateCcw,
  Search,
  Trophy,
  X,
} from "lucide-react";
import {
  PART_B_SUBJECT,
  SECTION_1_SUBJECTS,
  SECTION_2_SUBJECTS,
  SUBJECT_BY_SLUG,
} from "@/data/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { ResetProgressModal } from "@/components/ResetProgressModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CommandPalette } from "@/components/CommandPalette";
import { ProfileGate } from "@/components/ProfileGate";
import { SetPinModal } from "@/components/SetPinModal";
import { VideoPlayerModal } from "@/components/VideoPlayerModal";

function MicroRing({ pct, color }: { pct: number; color: string }) {
  const r = 5.5;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct / 100);
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      className="shrink-0 -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="7"
        cy="7"
        r={r}
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth="1.6"
        opacity="0.55"
      />
      {pct > 0 && (
        <circle
          cx="7"
          cy="7"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 260ms ease" }}
        />
      )}
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    user,
    switchUser,
    authModalOpen,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    stats,
    syncStatus,
    errorMessage,
    retrySync,
    dismissError,
    dbConfigured,
  } = useStudyProgress();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Global search shortcuts: Ctrl/Cmd+K or "/"
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement?.tagName ?? "").toLowerCase();
        if (
          tag !== "input" &&
          tag !== "textarea" &&
          !(document.activeElement as HTMLElement | null)?.isContentEditable
        ) {
          e.preventDefault();
          setPaletteOpen(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const mobileTitle = (() => {
    if (pathname === "/") return "NSCT 2027";
    if (pathname === "/subjects") return "Subjects";
    if (pathname === "/syllabus-pdf") return "Syllabus PDF";
    if (pathname === "/faq") return "FAQs";
    if (pathname === "/race") return "Study Race";
    if (pathname === "/part-b") return "Part B";
    const slug = pathname.split("/subjects/")[1];
    return slug ? (SUBJECT_BY_SLUG[slug]?.shortName ?? "Subject") : "NSCT 2027";
  })();

  const syncDot = (() => {
    if (!user) return { color: "var(--border-strong)", label: "Guest mode", pulse: false };
    if (syncStatus === "saving") return { color: "var(--accent-sec1)", label: "Saving", pulse: true };
    if (syncStatus === "error") return { color: "var(--accent-danger)", label: "Sync error", pulse: false };
    if (syncStatus === "unconfigured") return { color: "var(--accent-partb)", label: "Local mode", pulse: false };
    return { color: "var(--accent-sec2)", label: syncStatus === "saved" ? "Synced" : "Connected", pulse: false };
  })();

  const navContent = (
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: "var(--bg-canvas)" }}
    >
      {/* Minimal Brand Row */}
      <div className="flex h-12 shrink-0 items-center justify-between px-3.5">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2"
        >
          <span
            className="text-[13px] font-bold tracking-tight"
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
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded p-1 lg:hidden"
          style={{ color: "var(--text-muted)" }}
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Compact Search Trigger */}
      <div className="px-2.5 pb-2">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setPaletteOpen(true);
          }}
          className="pressable flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs"
          style={{
            backgroundColor: "var(--bg-surface)",
            border: "1px solid var(--border-subtle)",
            color: "var(--text-muted)",
          }}
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search…
          </span>
          <span className="kbd-hint">⌘K</span>
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 space-y-5 overflow-y-auto px-2 py-2"
        aria-label="Syllabus navigation"
      >
        {/* Overview & Race */}
        <div className="space-y-0.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors"
            style={
              pathname === "/"
                ? {
                    backgroundColor: "var(--bg-subtle)",
                    color: "var(--text-primary)",
                  }
                : { color: "var(--text-secondary)" }
            }
          >
            <span className="flex items-center gap-2">
              <LayoutGrid className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
              Overview
            </span>
            <span
              className="font-mono text-[11px] tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              {stats.overallPct}%
            </span>
          </Link>

          <Link
            href="/subjects"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={
              pathname === "/subjects"
                ? {
                    backgroundColor: "var(--bg-subtle)",
                    color: "var(--text-primary)",
                  }
                : { color: "var(--text-secondary)" }
            }
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
              All Subjects
            </span>
          </Link>

          <Link
            href="/syllabus-pdf"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={
              pathname === "/syllabus-pdf"
                ? {
                    backgroundColor: "var(--bg-subtle)",
                    color: "var(--text-primary)",
                  }
                : { color: "var(--text-secondary)" }
            }
          >
            <span className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
              Syllabus PDF
            </span>
          </Link>

          <Link
            href="/faq"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={
              pathname === "/faq"
                ? {
                    backgroundColor: "var(--bg-subtle)",
                    color: "var(--text-primary)",
                  }
                : { color: "var(--text-secondary)" }
            }
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} />
              FAQs
            </span>
          </Link>

          <Link
            href="/race"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
            style={
              pathname === "/race"
                ? {
                    backgroundColor: "var(--bg-subtle)",
                    color: "var(--text-primary)",
                  }
                : { color: "var(--text-secondary)" }
            }
          >
            <span className="flex items-center gap-2">
              <Trophy className="h-3.5 w-3.5" style={{ color: "var(--accent-partb)" }} />
              Race
            </span>
          </Link>
        </div>

        {/* Section I */}
        <div>
          <div className="mb-1 flex items-center justify-between px-2">
            <span
              className="text-[11px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Computing Core · 75%
            </span>
            <span
              className="font-mono text-[10px] tabular-nums"
              style={{ color: "var(--accent-sec1-text)" }}
            >
              {stats.section1Pct}%
            </span>
          </div>
          <ul className="space-y-0.5">
            {SECTION_1_SUBJECTS.map((s) => {
              const href = `/subjects/${s.slug}`;
              const active = pathname === href;
              const pct = stats.bySubject[s.slug]?.pct ?? 0;
              return (
                <li key={s.slug}>
                  <Link
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{
                      backgroundColor: active ? "var(--bg-subtle)" : undefined,
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      fontWeight: active ? 550 : 400,
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <MicroRing
                        pct={pct}
                        color={pct === 100 ? "var(--accent-sec2)" : "var(--accent-sec1)"}
                      />
                      <span className="truncate">{s.name}</span>
                    </span>
                    <span
                      className="shrink-0 font-mono text-[10px] tabular-nums"
                      style={{ color: pct > 0 ? "var(--text-secondary)" : "var(--text-muted)" }}
                    >
                      {pct}%
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Section II */}
        <div>
          <div className="mb-1 flex items-center justify-between px-2">
            <span
              className="text-[11px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              BS CS Domain · 25%
            </span>
            <span
              className="font-mono text-[10px] tabular-nums"
              style={{ color: "var(--accent-sec2-text)" }}
            >
              {stats.section2Pct}%
            </span>
          </div>
          <ul className="space-y-0.5">
            {SECTION_2_SUBJECTS.map((s) => {
              const href = `/subjects/${s.slug}`;
              const active = pathname === href;
              const pct = stats.bySubject[s.slug]?.pct ?? 0;
              return (
                <li key={s.slug}>
                  <Link
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] transition-colors hover:bg-[var(--bg-subtle)]"
                    style={{
                      backgroundColor: active ? "var(--bg-subtle)" : undefined,
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      fontWeight: active ? 550 : 400,
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <MicroRing pct={pct} color="var(--accent-sec2)" />
                      <span className="truncate">{s.name}</span>
                    </span>
                    <span
                      className="shrink-0 font-mono text-[10px] tabular-nums"
                      style={{ color: pct > 0 ? "var(--text-secondary)" : "var(--text-muted)" }}
                    >
                      {pct}%
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Part B */}
        <div
          className="pt-3"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          <div className="mb-1 flex items-center justify-between px-2">
            <span
              className="text-[11px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              Part B · Independent
            </span>
          </div>
          <Link
            href="/part-b"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-[12.5px] transition-colors hover:bg-[var(--bg-subtle)]"
            style={{
              backgroundColor: pathname === "/part-b" ? "var(--bg-subtle)" : undefined,
              color: pathname === "/part-b" ? "var(--text-primary)" : "var(--text-secondary)",
              fontWeight: pathname === "/part-b" ? 550 : 400,
            }}
          >
            <span className="flex min-w-0 items-center gap-2">
              <PenTool
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: "var(--accent-partb)" }}
              />
              <span className="truncate">{PART_B_SUBJECT.shortName}: Prompt Writing</span>
            </span>
            <span
              className="shrink-0 font-mono text-[10px] tabular-nums"
              style={{ color: "var(--text-muted)" }}
            >
              {stats.partBCompleted}/{stats.partBTotal}
            </span>
          </Link>
        </div>
      </nav>

      {/* Quiet Footer with Active User + Switch */}
      <div
        className="shrink-0 space-y-2 px-3 py-2.5"
        style={{ borderTop: "1px solid var(--border-subtle)" }}
      >
        {user ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 leading-tight">
              <div
                className="truncate text-xs font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                {user.name}
              </div>
              <div
                className="truncate font-mono text-[10px]"
                style={{ color: "var(--text-muted)" }}
              >
                @{user.username}
              </div>
            </div>
            <button
              type="button"
              onClick={() => void switchUser()}
              title="Log out"
              aria-label="Log out"
              className="pressable inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{
                color: "var(--text-secondary)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <LogOut className="h-3 w-3" />
              <span>Log out</span>
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div
              className="text-[10.5px] leading-snug"
              style={{ color: "var(--text-muted)" }}
            >
              Temporary login · No personal info stored
            </div>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openAuthModal("create");
              }}
              className="pressable flex h-8 w-full items-center justify-center rounded-md text-[11.5px] font-medium"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              Sign in to save
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-1">
          <div
            className="inline-flex min-w-0 items-center gap-1.5 text-[11px]"
            style={{ color: "var(--text-muted)" }}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${syncDot.pulse ? "animate-pulse" : ""}`}
              style={{ backgroundColor: syncDot.color }}
            />
            <span className="truncate">{syncDot.label}</span>
          </div>

          <div className="flex items-center gap-1">
            {user && (
              <button
                type="button"
                onClick={() => setResetOpen(true)}
                title="Reset progress"
                aria-label="Reset progress"
                className="flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            <ThemeToggle compact />
          </div>
        </div>
      </div>
    </div>
  );

  // Guest landing page on "/" uses its own clean layout without sidebar chrome
  if (!user && pathname === "/") {
    return (
      <>
        {children}
        <VideoPlayerModal />
        <ProfileGate
          open={authModalOpen}
          initialMode={authModalMode}
          onClose={closeAuthModal}
        />
        <SetPinModal />
      </>
    );
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: "var(--bg-canvas)",
        color: "var(--text-primary)",
      }}
    >
      {/* Slim Desktop Sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 hidden w-[240px] lg:block"
        style={{ borderRight: "1px solid var(--border-subtle)" }}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="relative z-50 w-64 max-w-[82vw] shadow-2xl"
            style={{ borderRight: "1px solid var(--border-subtle)" }}
          >
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-h-screen flex-col lg:pl-[240px]">
        {/* Mobile Sticky Bar */}
        <header
          className="sticky top-0 z-20 flex h-12 items-center justify-between gap-2 px-3 backdrop-blur-md lg:hidden"
          style={{
            backgroundColor: "color-mix(in srgb, var(--bg-canvas) 88%, transparent)",
            borderBottom: "1px solid var(--border-subtle)",
          }}
        >
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5"
              style={{ color: "var(--text-primary)" }}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <span
              className="truncate text-sm font-semibold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {mobileTitle}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Search topics"
              className="flex h-8 w-8 items-center justify-center rounded-md"
              style={{ color: "var(--text-secondary)" }}
            >
              <Search className="h-4 w-4" />
            </button>
            <ThemeToggle compact />
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
              style={{
                backgroundColor: "var(--bg-subtle)",
                color: "var(--text-primary)",
              }}
            >
              {stats.overallPct}%
            </span>
          </div>
        </header>

        {/* Only shown when DB isn't configured */}
        {!dbConfigured && (
          <div
            className="px-4 py-2 text-xs sm:px-8"
            style={{
              backgroundColor: "var(--accent-partb-soft)",
              borderBottom: "1px solid var(--accent-partb-border)",
              color: "var(--accent-partb-text)",
            }}
          >
            <div className="mx-auto max-w-4xl">
              Local preview mode — configure <code className="font-mono">.env.local</code> with{" "}
              <code className="font-mono">MONGODB_URI</code> to persist progress.
            </div>
          </div>
        )}

        {/* Sync Error Strip */}
        {errorMessage && (
          <div
            className="px-4 py-2 text-xs sm:px-8"
            style={{
              backgroundColor: "var(--accent-danger-soft)",
              borderBottom: "1px solid var(--accent-danger-border)",
              color: "var(--accent-danger)",
            }}
          >
            <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {errorMessage}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={retrySync}
                  className="rounded bg-red-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-red-700"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={dismissError}
                  className="p-0.5 hover:opacity-70"
                  aria-label="Dismiss error"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-7 sm:px-8 lg:py-10">
          {!user && (
            <div className="hairline-panel mb-6 flex flex-col gap-2.5 rounded-xl px-3.5 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
              <span
                className="leading-snug"
                style={{ color: "var(--text-secondary)" }}
              >
                Browsing freely — create a{" "}
                <strong style={{ color: "var(--text-primary)" }}>
                  temporary study profile
                </strong>{" "}
                (nickname + PIN only; no email or personal info stored) to save
                progress.
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="pressable rounded-md px-2.5 py-1 text-[11.5px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("create")}
                  className="pressable rounded-md px-2.5 py-1 text-[11.5px] font-medium"
                  style={{
                    backgroundColor: "var(--text-primary)",
                    color: "var(--bg-surface)",
                  }}
                >
                  Save progress
                </button>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
      <ResetProgressModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
      />
      <VideoPlayerModal />
      <ProfileGate
        open={authModalOpen}
        initialMode={authModalMode}
        onClose={closeAuthModal}
      />
      <SetPinModal />
    </div>
  );
}
