"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("nsct-theme", next ? "dark" : "light");
    } catch {
      // ignore storage quota errors
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme (Warm Paper)" : "Dark theme (Obsidian Studio)"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors ${
        compact ? "h-8 w-8" : "h-8 px-2.5"
      }`}
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        color: "var(--text-secondary)",
      }}
    >
      {mounted ? (
        dark ? (
          <Sun className="h-3.5 w-3.5" />
        ) : (
          <Moon className="h-3.5 w-3.5" />
        )
      ) : (
        <span className="h-3.5 w-3.5" />
      )}
      {!compact && mounted && <span>{dark ? "Light" : "Dark"}</span>}
    </button>
  );
}
