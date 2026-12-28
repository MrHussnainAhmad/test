"use client";

import React, { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { ProgressMap, UserProfile } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

type Mode = "create" | "login";

const SYLLABUS_BREAKDOWN = [
  {
    color: "var(--accent-sec1)",
    label: "Section I · Computing Core",
    meta: "10 subjects · 204 topics · 75% Part A",
    weight: "75%",
  },
  {
    color: "var(--accent-sec2)",
    label: "Section II · BS CS Domain Core",
    meta: "3 subjects · 48 topics · 25% Part A",
    weight: "25%",
  },
  {
    color: "var(--accent-partb)",
    label: "Part B · Prompt-Writing Task",
    meta: "100 marks · C1–C5 rubric · separate",
    weight: "30m",
  },
];

export function ProfileGate() {
  const { setSession, dbConfigured } = useStudyProgress();
  const [mode, setMode] = useState<Mode>("create");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const normalized = username.trim().toLowerCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrorCode(null);

    if (mode === "create" && !name.trim()) {
      setError("Enter your name to get started.");
      return;
    }
    if (!/^[a-z0-9_.-]{2,30}$/.test(normalized)) {
      setError("Username must be 2–30 chars (letters, numbers, _, ., -).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "create"
            ? { mode: "create", name: name.trim(), username: normalized }
            : { mode: "login", username: normalized }
        ),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        user?: UserProfile;
        progress?: ProgressMap;
        error?: string;
        code?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setErrorCode(data.code ?? null);
        return;
      }

      setSession(data.user, data.progress ?? {});
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setErrorCode(null);
  };

  return (
    <div
      className="grid min-h-screen grid-cols-1 lg:grid-cols-12"
      style={{
        backgroundColor: "var(--bg-canvas)",
        color: "var(--text-primary)",
      }}
    >
      {/* Left Architectural Panel (Desktop) */}
      <aside
        className="bg-dot-grid relative hidden flex-col justify-between p-10 lg:col-span-7 lg:flex xl:p-14"
        style={{ borderRight: "1px solid var(--border-subtle)" }}
      >
        {/* Top brand */}
        <div className="flex items-center gap-2.5">
          <span
            className="text-sm font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            NSCT 2027
          </span>
          <span
            className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
              color: "var(--text-muted)",
            }}
          >
            BS CS
          </span>
        </div>

        {/* Centerpiece Copy + Breakdown */}
        <div className="my-auto max-w-lg space-y-10 py-10">
          <div className="space-y-4">
            <p
              className="font-mono text-[11px] font-medium uppercase tracking-[0.16em]"
              style={{ color: "var(--text-muted)" }}
            >
              Official HEC Syllabus · 2027
            </p>
            <h1
              className="text-4xl font-bold leading-[1.08] tracking-tight xl:text-[52px]"
              style={{ color: "var(--text-primary)" }}
            >
              Study fast.
              <br />
              Track everything.
            </h1>
            <p
              className="max-w-md text-[15px] leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              All 13 BS CS courses, 262 verified short revision videos, and a
              live name-only study race.
            </p>
          </div>

          {/* Hairline Syllabus Breakdown */}
          <div
            className="overflow-hidden rounded-xl"
            style={{
              backgroundColor: "var(--bg-surface)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            {SYLLABUS_BREAKDOWN.map((row, idx) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 px-4 py-3.5"
                style={{
                  borderTop: idx > 0 ? "1px solid var(--border-subtle)" : "none",
                }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.color }}
                  />
                  <div className="min-w-0">
                    <div
                      className="truncate text-[13px] font-semibold tracking-tight"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {row.label}
                    </div>
                    <div
                      className="truncate text-[11.5px]"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {row.meta}
                    </div>
                  </div>
                </div>
                <span
                  className="shrink-0 font-mono text-xs font-semibold tabular-nums"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {row.weight}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Quiet Meta */}
        <div
          className="font-mono text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          262 verified YouTube videos · Instant cloud sync · No passwords
        </div>
      </aside>

      {/* Right Entry Panel */}
      <main
        className="flex flex-col justify-between px-5 py-5 sm:px-8 lg:col-span-5 lg:px-10"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        {/* Top bar: Mobile brand + ThemeToggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 lg:invisible">
            <span className="text-sm font-bold tracking-tight">NSCT 2027</span>
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium"
              style={{
                backgroundColor: "var(--bg-subtle)",
                color: "var(--text-muted)",
              }}
            >
              BS CS
            </span>
          </div>
          <ThemeToggle compact />
        </div>

        {/* Centered Form */}
        <div className="fade-slide-in mx-auto my-auto w-full max-w-[360px] py-10">
          <div className="space-y-1.5">
            <h2
              className="text-2xl font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {mode === "create" ? "Create your profile" : "Welcome back"}
            </h2>
            <p className="text-[13px]" style={{ color: "var(--text-secondary)" }}>
              {mode === "create"
                ? "Enter your name and pick a username to start tracking."
                : "Enter your username to pick up where you left off."}
            </p>
          </div>

          {/* Segmented Switcher */}
          <div
            className="mt-6 grid grid-cols-2 rounded-lg p-1 text-xs font-medium"
            style={{
              backgroundColor: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
            }}
          >
            <button
              type="button"
              onClick={() => switchMode("create")}
              className="pressable rounded-md py-1.5 transition-colors"
              style={
                mode === "create"
                  ? {
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-primary)",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                    }
                  : { color: "var(--text-muted)" }
              }
            >
              Create profile
            </button>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="pressable rounded-md py-1.5 transition-colors"
              style={
                mode === "login"
                  ? {
                      backgroundColor: "var(--bg-surface)",
                      color: "var(--text-primary)",
                      boxShadow: "0 1px 2px rgba(0,0,0,0.08)",
                    }
                  : { color: "var(--text-muted)" }
              }
            >
              Sign in
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "create" && (
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Display name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  autoFocus
                  autoComplete="name"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Hussnain Ahmad"
                  className="h-11 w-full rounded-lg px-3.5 text-sm outline-none transition-colors focus:border-[var(--text-primary)]"
                  style={{
                    backgroundColor: "var(--bg-canvas)",
                    border: "1px solid var(--border-strong)",
                    color: "var(--text-primary)",
                  }}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="profile-username"
                className="block text-xs font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                Username
              </label>
              <div
                className="flex h-11 items-center rounded-lg px-3.5 transition-colors focus-within:border-[var(--text-primary)]"
                style={{
                  backgroundColor: "var(--bg-canvas)",
                  border: "1px solid var(--border-strong)",
                }}
              >
                <span
                  className="select-none font-mono text-sm"
                  style={{ color: "var(--text-muted)" }}
                >
                  @
                </span>
                <input
                  id="profile-username"
                  type="text"
                  autoFocus={mode === "login"}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={30}
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.replace(/\s+/g, "").toLowerCase())
                  }
                  placeholder="hussnain"
                  className="h-full w-full bg-transparent pl-1.5 font-mono text-sm outline-none"
                  style={{ color: "var(--text-primary)" }}
                />
              </div>
              {mode === "create" && (
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Kept private — only your display name appears in the Study Race.
                </p>
              )}
            </div>

            {error && (
              <div
                className="fade-slide-in space-y-1.5 rounded-lg px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: "var(--accent-danger-soft)",
                  border: "1px solid var(--accent-danger-border)",
                  color: "var(--accent-danger)",
                }}
              >
                <div>{error}</div>
                {errorCode === "USERNAME_TAKEN" && (
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="font-semibold underline"
                  >
                    Sign in with @{normalized} instead
                  </button>
                )}
                {errorCode === "USER_NOT_FOUND" && (
                  <button
                    type="button"
                    onClick={() => switchMode("create")}
                    className="font-semibold underline"
                  >
                    Create a profile with @{normalized}
                  </button>
                )}
              </div>
            )}

            {!dbConfigured && (
              <p
                className="rounded-lg px-3.5 py-2.5 text-[11px]"
                style={{
                  backgroundColor: "var(--accent-partb-soft)",
                  border: "1px solid var(--accent-partb-border)",
                  color: "var(--accent-partb-text)",
                }}
              >
                Database not configured. Add <code className="font-mono">MONGODB_URI</code> to{" "}
                <code className="font-mono">.env.local</code>.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !dbConfigured}
              className="pressable inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {mode === "create" ? "Creating profile…" : "Signing in…"}
                </>
              ) : (
                <>
                  {mode === "create" ? "Start studying" : "Continue"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p
            className="mt-5 text-center text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            {mode === "create" ? (
              <>
                Already have a username?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-medium underline-offset-2 hover:underline"
                  style={{ color: "var(--text-primary)" }}
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                New here?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("create")}
                  className="font-medium underline-offset-2 hover:underline"
                  style={{ color: "var(--text-primary)" }}
                >
                  Create profile
                </button>
              </>
            )}
          </p>
        </div>

        {/* Footer note + compact mobile syllabus summary */}
        <div
          className="space-y-2 text-center text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          <p className="font-mono lg:hidden">
            13 courses · 262 verified videos · Name-only race
          </p>
          <p>Stays signed in — log out anytime.</p>
        </div>
      </main>
    </div>
  );
}
