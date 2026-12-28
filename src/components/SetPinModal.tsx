"use client";

import React, { useState } from "react";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import type { ProgressMap, UserProfile } from "@/types/syllabus";
import { useStudyProgress } from "@/components/StudyProgressProvider";

const PIN_PATTERN = /^\d{4,8}$/;

export function SetPinModal() {
  const { user, needsPinSetup, progress, setSession, switchUser } =
    useStudyProgress();
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || !needsPinSetup) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!PIN_PATTERN.test(pin)) {
      setError("PIN must be 4–8 digits.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "set-pin",
          username: user.username,
          pin,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        user?: UserProfile;
        progress?: ProgressMap;
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? "Could not save PIN. Try again.");
        return;
      }

      setPin("");
      setSession(data.user, data.progress ?? progress);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="set-pin-modal-title"
    >
      <div
        className="w-full max-w-sm overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
        }}
      >
        <div
          className="flex items-start gap-3 px-5 py-4"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "var(--bg-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <KeyRound className="h-4 w-4" />
          </span>
          <div>
            <h2
              id="set-pin-modal-title"
              className="text-sm font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Set a PIN
            </h2>
            <p
              className="mt-0.5 text-xs leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Hi {user.name} (@{user.username}) — pick a 4–8 digit PIN to
              protect your account. You&apos;ll stay signed in.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-5 py-4">
          <div className="space-y-1.5">
            <label
              htmlFor="modal-new-pin"
              className="block text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              New PIN
            </label>
            <div
              className="flex h-10 items-center rounded-md px-3 transition-colors focus-within:border-[var(--text-primary)]"
              style={{
                backgroundColor: "var(--bg-canvas)",
                border: "1px solid var(--border-strong)",
              }}
            >
              <input
                id="modal-new-pin"
                type={showPin ? "text" : "password"}
                autoFocus
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                placeholder="4–8 digits"
                className="h-full w-full bg-transparent font-mono text-sm tracking-widest outline-none placeholder:font-sans placeholder:tracking-normal"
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
              className="rounded-lg px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--accent-danger-soft)",
                border: "1px solid var(--accent-danger-border)",
                color: "var(--accent-danger)",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="pressable inline-flex h-10 w-full items-center justify-center gap-2 rounded-md text-[13px] font-medium disabled:opacity-50"
            style={{
              backgroundColor: "var(--text-primary)",
              color: "var(--bg-surface)",
            }}
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save PIN &amp; continue
          </button>
        </form>

        <div
          className="px-5 py-3 text-center text-[11.5px]"
          style={{
            borderTop: "1px solid var(--border-subtle)",
            backgroundColor: "var(--bg-canvas)",
            color: "var(--text-muted)",
          }}
        >
          <button
            type="button"
            disabled={submitting}
            onClick={() => void switchUser()}
            className="underline-offset-2 transition-colors hover:text-[var(--text-primary)] hover:underline disabled:opacity-50"
          >
            Not {user.name}? Log out
          </button>
        </div>
      </div>
    </div>
  );
}
