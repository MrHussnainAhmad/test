"use client";

import React, { useState } from "react";
import { AlertTriangle, RotateCcw, X } from "lucide-react";
import { useStudyProgress } from "@/components/StudyProgressProvider";

interface ResetProgressModalProps {
  open: boolean;
  onClose: () => void;
  defaultScope?: "all" | "technical" | "part-b";
}

export function ResetProgressModal({
  open,
  onClose,
  defaultScope = "all",
}: ResetProgressModalProps) {
  const { resetProgress, stats, dbConfigured } = useStudyProgress();
  const [scope, setScope] = useState<"all" | "technical" | "part-b">(
    defaultScope
  );
  const [submitting, setSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  if (!open) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    setLocalError(null);
    try {
      await resetProgress(scope);
      onClose();
    } catch (err) {
      setLocalError(
        err instanceof Error ? err.message : "Failed to reset progress."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const options: Array<{
    value: "technical" | "part-b" | "all";
    title: string;
    desc: string;
  }> = [
    {
      value: "technical",
      title: "13 Technical Subjects only",
      desc: `Clears ${stats.overallCompleted} completed topic${
        stats.overallCompleted === 1 ? "" : "s"
      } across Section I & II. Keeps Part B untouched.`,
    },
    {
      value: "part-b",
      title: "Part B Prompt Writing only",
      desc: `Clears ${stats.partBCompleted} completed Part B item${
        stats.partBCompleted === 1 ? "" : "s"
      }. Keeps technical subjects untouched.`,
    },
    {
      value: "all",
      title: "Reset everything (All progress & notes)",
      desc: `Clears all checked topics and optional notes across Section I, Section II, and Part B${
        dbConfigured ? " in MongoDB." : " (local preview state)."
      }`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
        }}
      >
        <div
          className="flex items-start justify-between px-5 py-4"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--accent-danger-soft)",
                color: "var(--accent-danger)",
              }}
            >
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <h2
                id="reset-modal-title"
                className="text-sm font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                Reset Study Progress
              </h2>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Choose what to clear. This cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-md p-1 transition-opacity hover:opacity-75"
            style={{ color: "var(--text-muted)" }}
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 px-5 py-4">
          {options.map((opt) => {
            const active = scope === opt.value;
            return (
              <label
                key={opt.value}
                className="flex cursor-pointer items-start gap-3 rounded-xl p-3 text-sm transition-colors"
                style={{
                  backgroundColor: active
                    ? "var(--accent-danger-soft)"
                    : "var(--bg-canvas)",
                  border: `1px solid ${
                    active ? "var(--accent-danger-border)" : "var(--border-subtle)"
                  }`,
                }}
              >
                <input
                  type="radio"
                  name="reset-scope"
                  checked={active}
                  onChange={() => setScope(opt.value)}
                  className="mt-1 accent-rose-600"
                />
                <div>
                  <div
                    className="text-[13px] font-semibold"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {opt.title}
                  </div>
                  <div
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {opt.desc}
                  </div>
                </div>
              </label>
            );
          })}

          {localError && (
            <div
              className="rounded-lg px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--accent-danger-soft)",
                border: "1px solid var(--accent-danger-border)",
                color: "var(--accent-danger)",
              }}
            >
              {localError}
            </div>
          )}
        </div>

        <div
          className="flex items-center justify-end gap-2 px-5 py-3.5"
          style={{
            borderTop: "1px solid var(--border-subtle)",
            backgroundColor: "var(--bg-canvas)",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50"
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
            onClick={handleConfirm}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {submitting ? "Resetting..." : "Confirm Reset"}
          </button>
        </div>
      </div>
    </div>
  );
}
