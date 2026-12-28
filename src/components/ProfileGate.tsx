"use client";

import React, { useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { ProgressMap, UserProfile } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

type Mode = "create" | "login";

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
      setError("Username: 2–30 chars (letters, numbers, _, ., -).");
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
      className="flex min-h-screen flex-col items-center justify-center px-4 py-10"
      style={{
        backgroundColor: "var(--bg-canvas)",
        color: "var(--text-primary)",
      }}
    >
      <div className="fixed right-4 top-4">
        <ThemeToggle compact />
      </div>

      <div className="fade-slide-in w-full max-w-sm space-y-6">
        {/* Brand */}
        <div className="space-y-1.5 text-center">
          <div className="inline-flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight">NSCT 2027</span>
            <span
              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium"
              style={{
                backgroundColor: "var(--bg-subtle)",
                color: "var(--text-muted)",
              }}
            >
              CS
            </span>
          </div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Pick a username to save your study progress. No password needed.
          </p>
        </div>

        {/* Form Panel */}
        <div className="hairline-panel overflow-hidden rounded-xl">
          {/* Underline Tabs */}
          <div
            className="grid grid-cols-2 text-xs font-medium"
            style={{ borderBottom: "1px solid var(--border-subtle)" }}
          >
            <button
              type="button"
              onClick={() => switchMode("create")}
              className="relative py-2.5 transition-colors"
              style={{
                color: mode === "create" ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              New here
              {mode === "create" && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px]"
                  style={{ backgroundColor: "var(--text-primary)" }}
                />
              )}
            </button>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="relative py-2.5 transition-colors"
              style={{
                color: mode === "login" ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              Already have account?
              {mode === "login" && (
                <span
                  className="absolute bottom-0 left-0 right-0 h-[2px]"
                  style={{ backgroundColor: "var(--text-primary)" }}
                />
              )}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-5">
            {mode === "create" && (
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-medium"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Name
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
                  className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-colors"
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
                className="flex items-center rounded-lg px-3"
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
                  className="w-full bg-transparent py-2 pl-1 font-mono text-sm outline-none"
                  style={{ color: "var(--text-primary)" }}
                />
              </div>
              {mode === "create" && (
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Letters, numbers, <code className="font-mono">_ . -</code> (2–30 chars). Use this later to sign back in.
                </p>
              )}
            </div>

            {error && (
              <div
                className="space-y-1.5 rounded-lg px-3 py-2 text-xs"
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
                    Switch to &ldquo;Already have account?&rdquo;
                  </button>
                )}
                {errorCode === "USER_NOT_FOUND" && (
                  <button
                    type="button"
                    onClick={() => switchMode("create")}
                    className="font-semibold underline"
                  >
                    Create a new profile with @{normalized}
                  </button>
                )}
              </div>
            )}

            {!dbConfigured && (
              <p
                className="rounded-lg px-3 py-2 text-[11px]"
                style={{
                  backgroundColor: "var(--accent-partb-soft)",
                  color: "var(--accent-partb-text)",
                }}
              >
                MongoDB is not configured. Set <code className="font-mono">MONGODB_URI</code> in{" "}
                <code className="font-mono">.env.local</code> first.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !dbConfigured}
              className="pressable inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--text-primary)",
                color: "var(--bg-surface)",
              }}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {mode === "create" ? "Creating…" : "Loading…"}
                </>
              ) : (
                <>
                  {mode === "create" ? "Start studying" : "Continue"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </form>
        </div>

        <p
          className="text-center text-[11px]"
          style={{ color: "var(--text-muted)" }}
        >
          Lightweight shared tracker — enter your username on any device to resume.
        </p>
      </div>
    </div>
  );
}
