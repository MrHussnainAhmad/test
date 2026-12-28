"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import type { ProgressMap, UserProfile } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";
import { ThemeToggle } from "@/components/ThemeToggle";

type Mode = "create" | "login" | "set-pin";

const PIN_PATTERN = /^\d{4,8}$/;

export function ProfileGate() {
  const { setSession, dbConfigured } = useStudyProgress();
  const [mode, setMode] = useState<Mode>("create");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [pendingUser, setPendingUser] = useState<UserProfile | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const normalized = username.trim().toLowerCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setErrorCode(null);

    if (mode === "create" && !name.trim()) {
      setError("Enter your name.");
      return;
    }
    if (!/^[a-z0-9_.-]{2,30}$/.test(normalized)) {
      setError("Username must be 2–30 chars (letters, numbers, _, ., -).");
      return;
    }
    if ((mode === "create" || mode === "set-pin") && !PIN_PATTERN.test(pin)) {
      setError("PIN must be 4–8 digits.");
      return;
    }
    if (mode === "login" && pin.length > 0 && !PIN_PATTERN.test(pin)) {
      setError("PIN must be 4–8 digits.");
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        mode === "create"
          ? { mode: "create", name: name.trim(), username: normalized, pin }
          : mode === "set-pin"
            ? { mode: "set-pin", username: normalized, pin }
            : { mode: "login", username: normalized, pin };

      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        needsPinSetup?: boolean;
        user?: UserProfile;
        progress?: ProgressMap;
        error?: string;
        code?: string;
      };

      if (data.needsPinSetup && data.user) {
        setPendingUser(data.user);
        setUsername(data.user.username);
        setPin("");
        setError(null);
        setErrorCode(null);
        setMode("set-pin");
        return;
      }

      if (!res.ok || !data.user) {
        setError(data.error ?? "Something went wrong.");
        setErrorCode(data.code ?? null);
        return;
      }

      setSession(data.user, data.progress ?? {});
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = (next: Mode) => {
    setMode(next);
    setPin("");
    setShowPin(false);
    setError(null);
    setErrorCode(null);
    if (next !== "set-pin") {
      setPendingUser(null);
    }
  };

  const heading =
    mode === "create"
      ? "Get started"
      : mode === "set-pin"
        ? "Set a PIN"
        : "Sign in";

  const subtitle =
    mode === "create"
      ? "Enter your name, username, and a 4–8 digit PIN."
      : mode === "set-pin"
        ? `Hi ${pendingUser?.name ?? normalized} (@${pendingUser?.username ?? normalized}) — pick a 4–8 digit PIN to protect your account.`
        : "Enter your username and PIN to load your progress.";

  return (
    <div
      className="flex min-h-screen flex-col px-5 py-6"
      style={{
        backgroundColor: "var(--bg-canvas)",
        color: "var(--text-primary)",
      }}
    >
      <div className="flex justify-end">
        <ThemeToggle compact />
      </div>

      <main className="mx-auto my-auto w-full max-w-[340px] pb-16">
        <p
          className="font-mono text-[11px] font-medium uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          NSCT 2027 · BS CS
        </p>

        <h1
          className="mt-3 text-xl font-semibold tracking-tight"
          style={{ color: "var(--text-primary)" }}
        >
          {heading}
        </h1>
        <p
          className="mt-1 text-[13px]"
          style={{ color: "var(--text-secondary)" }}
        >
          {subtitle}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
                placeholder="Hussnain"
                className="h-10 w-full rounded-md px-3 text-sm outline-none transition-colors focus:border-[var(--text-primary)]"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  border: "1px solid var(--border-strong)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
          )}

          {mode !== "set-pin" && (
            <div className="space-y-1.5">
              <label
                htmlFor="profile-username"
                className="block text-xs font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                Username
              </label>
              <div
                className="flex h-10 items-center rounded-md px-3 transition-colors focus-within:border-[var(--text-primary)]"
                style={{
                  backgroundColor: "var(--bg-surface)",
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
                  key={mode}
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
                  className="h-full w-full bg-transparent pl-1 font-mono text-sm outline-none"
                  style={{ color: "var(--text-primary)" }}
                />
              </div>
              {mode === "create" && (
                <p
                  className="text-[11px]"
                  style={{ color: "var(--text-muted)" }}
                >
                  Only your name shows in the race.
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="profile-pin"
              className="block text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              {mode === "set-pin" ? "New PIN" : "PIN"}
            </label>
            <div
              className="flex h-10 items-center rounded-md px-3 transition-colors focus-within:border-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-strong)",
              }}
            >
              <input
                id="profile-pin"
                key={mode === "set-pin" ? "new-pin" : "pin"}
                type={showPin ? "text" : "password"}
                autoFocus={mode === "set-pin"}
                inputMode="numeric"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder={
                  mode === "login"
                    ? "4–8 digits (blank if old account)"
                    : "4–8 digits"
                }
                className="h-full w-full bg-transparent font-mono text-sm tracking-widest outline-none placeholder:tracking-normal placeholder:font-sans"
                style={{ color: "var(--text-primary)" }}
              />
              <button
                type="button"
                onClick={() => setShowPin((v) => !v)}
                aria-label={showPin ? "Hide PIN" : "Show PIN"}
                className="ml-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded transition-colors hover:text-[var(--text-primary)]"
                style={{ color: "var(--text-muted)" }}
              >
                {showPin ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              className="space-y-1 rounded-md px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--accent-danger-soft)",
                border: "1px solid var(--accent-danger-border)",
                color: "var(--accent-danger)",
              }}
            >
              <p>{error}</p>
              {errorCode === "USERNAME_TAKEN" && (
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-medium underline"
                >
                  Sign in with @{normalized}
                </button>
              )}
              {errorCode === "USER_NOT_FOUND" && (
                <button
                  type="button"
                  onClick={() => switchMode("create")}
                  className="font-medium underline"
                >
                  Create a profile with @{normalized}
                </button>
              )}
              {errorCode === "PIN_ALREADY_SET" && (
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-medium underline"
                >
                  Sign in with your PIN
                </button>
              )}
            </div>
          )}

          {!dbConfigured && (
            <p
              className="rounded-md px-3 py-2 text-[11px]"
              style={{
                backgroundColor: "var(--accent-partb-soft)",
                border: "1px solid var(--accent-partb-border)",
                color: "var(--accent-partb-text)",
              }}
            >
              Set <code className="font-mono">MONGODB_URI</code> in{" "}
              <code className="font-mono">.env.local</code> first.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !dbConfigured}
            className="pressable inline-flex h-10 w-full items-center justify-center gap-2 rounded-md text-[13px] font-medium disabled:opacity-50"
            style={{
              backgroundColor: "var(--text-primary)",
              color: "var(--bg-surface)",
            }}
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {mode === "create"
              ? "Continue"
              : mode === "set-pin"
                ? "Save PIN & continue"
                : "Open dashboard"}
          </button>
        </form>

        <div className="mt-5 text-[12.5px]" style={{ color: "var(--text-muted)" }}>
          {mode === "create" ? (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
            >
              Already have a username?
            </button>
          ) : mode === "set-pin" ? (
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
            >
              Back to sign in
            </button>
          ) : (
            <button
              type="button"
              onClick={() => switchMode("create")}
              className="underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline"
            >
              New here? Create a profile
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
