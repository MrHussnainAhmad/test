"use client";

import React, { useEffect, useState } from "react";
import {
  ExternalLink,
  Info,
  Loader2,
  Play,
  StickyNote,
  VideoOff,
} from "lucide-react";
import type { TopicItem, VideoRecord, VideoSummary } from "@/types/syllabus";
import { getTopicSearchKeywords } from "@/lib/topic-keywords";
import { preloadVideoThumbnail } from "@/lib/video-preload";
import {
  useStudyProgress,
  type ActiveVideoPayload,
} from "@/components/StudyProgressProvider";

interface TopicRowProps {
  topic: TopicItem;
  videoSummary?: VideoSummary;
  videoQueue?: ActiveVideoPayload[];
  accent: "indigo" | "emerald" | "amber";
  focused?: boolean;
  onFocus?: () => void;
  externalNoteSignal?: number;
}

export function TopicRow({
  topic,
  videoSummary,
  videoQueue,
  accent,
  focused = false,
  onFocus,
  externalNoteSignal = 0,
}: TopicRowProps) {
  const {
    user,
    openAuthModal,
    openVideoPlayer,
    isCompleted,
    toggleTopic,
    getNote,
    updateNote,
    getVideoDetails,
  } = useStudyProgress();

  const checked = isCompleted(topic.topicId);
  const note = getNote(topic.topicId);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [videoDetails, setVideoDetails] = useState<VideoRecord | null>(null);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [highlighted, setHighlighted] = useState(false);
  const [justChecked, setJustChecked] = useState(false);

  useEffect(() => {
    if (externalNoteSignal > 0) {
      setNoteOpen((v) => !v);
    }
  }, [externalNoteSignal]);

  // Scroll + flash highlight when jumped via #topicId
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === `#${topic.topicId}`) {
        setHighlighted(true);
        const el = document.getElementById(topic.topicId);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        const timer = setTimeout(() => setHighlighted(false), 1300);
        return () => clearTimeout(timer);
      }
    };
    const cleanup = checkHash();
    window.addEventListener("hashchange", checkHash);
    return () => {
      cleanup?.();
      window.removeEventListener("hashchange", checkHash);
    };
  }, [topic.topicId]);

  const handleToggle = () => {
    const nextState = !checked;
    toggleTopic(topic.topicId);
    if (nextState) {
      setJustChecked(true);
      setTimeout(() => setJustChecked(false), 260);
    }
  };

  const hasVideo =
    videoSummary?.status === "verified" && Boolean(videoSummary.url);
  const searchKeywords = getTopicSearchKeywords(topic);

  const accentVar =
    accent === "emerald"
      ? "var(--accent-sec2)"
      : accent === "amber"
        ? "var(--accent-partb)"
        : "var(--accent-sec1)";

  const handleToggleDetails = async () => {
    const next = !detailsOpen;
    setDetailsOpen(next);
    if (next && !videoDetails && !loadingVideo) {
      setLoadingVideo(true);
      const data = await getVideoDetails(topic.topicId);
      setVideoDetails(data);
      setLoadingVideo(false);
    }
  };

  return (
    <div
      id={topic.topicId}
      onMouseEnter={onFocus}
      className={`group scroll-mt-24 transition-colors duration-100 ${highlighted ? "topic-highlight" : ""}`}
      style={{
        borderTop: "1px solid var(--border-subtle)",
        backgroundColor: focused ? "var(--bg-hover)" : "transparent",
        boxShadow: focused ? `inset 2px 0 0 ${accentVar}` : undefined,
      }}
    >
      <div className="flex flex-col gap-1.5 px-3 py-2 sm:flex-row sm:items-start sm:justify-between sm:px-4">
        {/* Left: Tactile animated checkbox + title + quiet MCQ focus */}
        <div className="flex min-w-0 flex-1 items-start">
          <button
            type="button"
            role="checkbox"
            aria-checked={checked}
            aria-label={`Mark "${topic.title}" as ${checked ? "incomplete" : "complete"}`}
            onClick={handleToggle}
            className="pressable -ml-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
          >
            <span
              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] transition-colors duration-150 ${justChecked ? "check-pop" : ""}`}
              style={
                checked
                  ? {
                      backgroundColor: accentVar,
                      border: `1.5px solid ${accentVar}`,
                      color: "#ffffff",
                    }
                  : {
                      backgroundColor: "var(--bg-surface)",
                      border: "1.5px solid var(--border-strong)",
                    }
              }
            >
              {checked && (
                <svg
                  viewBox="0 0 14 14"
                  className="h-3 w-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    d="M2.8 7.4L5.6 10.2L11.2 4"
                    className={justChecked ? "check-stroke" : ""}
                  />
                </svg>
              )}
            </span>
          </button>

          <div
            className="min-w-0 flex-1 cursor-pointer select-none pt-1"
            onClick={handleToggle}
          >
            <div
              className={`text-[13.5px] font-medium leading-snug tracking-tight transition-opacity duration-150 ${
                checked ? "line-through opacity-45" : ""
              }`}
              style={{ color: "var(--text-primary)" }}
            >
              {topic.title}
            </div>
            <p
              className="mt-0.5 text-[11.5px] leading-relaxed"
              style={{
                color: "var(--text-muted)",
                opacity: checked ? 0.55 : 1,
              }}
            >
              {topic.mcqFocus}
            </p>
            <div
              className="mt-1.5 flex flex-wrap items-center gap-1.5"
              onClick={(e) => e.stopPropagation()}
            >
              <span
                className="font-mono text-[10px] font-medium uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                YT:
              </span>
              {searchKeywords.map((kw) => (
                <a
                  key={kw}
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(kw)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Search YouTube for "${kw}"`}
                  className="inline-flex items-center rounded px-1.5 py-0.5 font-mono text-[10.5px] leading-tight transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  style={{
                    color: "var(--text-muted)",
                    border: "1px solid var(--border-subtle)",
                    opacity: checked ? 0.6 : 1,
                  }}
                >
                  {kw}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Clean, quiet actions */}
        <div className="flex shrink-0 items-center gap-1 pl-7 sm:pl-3 sm:pt-0.5">
          {hasVideo && videoSummary?.url ? (
            <>
              {videoSummary.videoId ? (
                <button
                  type="button"
                  onPointerEnter={() =>
                    preloadVideoThumbnail(videoSummary.videoId!)
                  }
                  onFocus={() => preloadVideoThumbnail(videoSummary.videoId!)}
                  onClick={() =>
                    openVideoPlayer(
                      {
                        topicId: topic.topicId,
                        topicTitle: topic.title,
                        videoId: videoSummary.videoId!,
                        url: videoSummary.url!,
                        title: videoSummary.title,
                        channel: videoSummary.channel,
                        duration: videoSummary.duration,
                        keywords: searchKeywords,
                      },
                      videoQueue
                    )
                  }
                  title={`Watch Revision Video: ${videoSummary.title ?? topic.title}`}
                  aria-label={`Watch Revision Video for ${topic.title}`}
                  className="pressable inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-strong)",
                    color: "var(--text-primary)",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                  }}
                >
                  <Play className="h-2.5 w-2.5 fill-current text-red-500" />
                  <span>Watch</span>
                  {videoSummary.duration && (
                    <span
                      className="font-mono text-[10px] font-normal tabular-nums"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {videoSummary.duration}
                    </span>
                  )}
                </button>
              ) : (
                <a
                  href={videoSummary.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Watch Revision Video: ${videoSummary.title ?? topic.title}`}
                  aria-label={`Watch Revision Video for ${topic.title}`}
                  className="pressable inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold transition-colors hover:bg-[var(--bg-subtle)]"
                  style={{
                    backgroundColor: "var(--bg-surface)",
                    border: "1px solid var(--border-strong)",
                    color: "var(--text-primary)",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
                  }}
                >
                  <Play className="h-2.5 w-2.5 fill-current text-red-500" />
                  <span>Watch</span>
                  {videoSummary.duration && (
                    <span
                      className="font-mono text-[10px] font-normal tabular-nums"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {videoSummary.duration}
                    </span>
                  )}
                </a>
              )}
              <button
                type="button"
                onClick={handleToggleDetails}
                aria-expanded={detailsOpen}
                aria-label="Toggle video details"
                title="Video details"
                className="pressable inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--bg-subtle)]"
                style={{
                  backgroundColor: detailsOpen ? "var(--bg-subtle)" : undefined,
                  color: detailsOpen ? "var(--text-primary)" : "var(--text-muted)",
                }}
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <span
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px]"
              style={{ color: "var(--text-muted)" }}
            >
              <VideoOff className="h-3 w-3" />
              No suitable video found
            </span>
          )}

          <button
            type="button"
            onClick={() => {
              if (!user) {
                openAuthModal("create");
                return;
              }
              setNoteOpen((v) => !v);
            }}
            aria-expanded={noteOpen}
            aria-label="Toggle optional short note"
            title={note ? "Edit note" : "Add short note"}
            className="pressable relative inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors hover:bg-[var(--bg-subtle)]"
            style={{
              backgroundColor: noteOpen ? "var(--bg-subtle)" : undefined,
              color: noteOpen || note ? "var(--accent-partb-text)" : "var(--text-muted)",
            }}
          >
            <StickyNote className="h-3.5 w-3.5" />
            {note && !noteOpen && (
              <span
                className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: "var(--accent-partb)" }}
              />
            )}
          </button>
        </div>
      </div>

      {/* Lazy-Loaded Video Details (No iframes) */}
      {detailsOpen && (
        <div
          className="fade-slide-in mx-3 mb-2.5 ml-10 rounded-lg px-3 py-2.5 text-xs sm:mx-4 sm:ml-11"
          style={{
            backgroundColor: "var(--bg-subtle)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          {loadingVideo ? (
            <div
              className="flex items-center gap-2"
              style={{ color: "var(--text-muted)" }}
            >
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Loading details…
            </div>
          ) : videoDetails &&
            videoDetails.status === "verified" &&
            videoDetails.url ? (
            <div className="space-y-1">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <a
                  href={videoDetails.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium hover:underline"
                  style={{ color: "var(--text-primary)" }}
                >
                  {videoDetails.title}
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                </a>
                <span
                  className="font-mono text-[10.5px] tabular-nums"
                  style={{ color: "var(--text-muted)" }}
                >
                  {videoDetails.channel} · {videoDetails.duration}
                </span>
              </div>
              {videoDetails.description && (
                <p
                  className="text-[11.5px] leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {videoDetails.description}
                </p>
              )}
            </div>
          ) : (
            <div style={{ color: "var(--text-muted)" }}>No suitable video found.</div>
          )}
        </div>
      )}

      {/* Optional Compact Note */}
      {noteOpen && (
        <div className="fade-slide-in mx-3 mb-2.5 ml-10 sm:mx-4 sm:ml-11">
          <textarea
            value={note}
            onChange={(e) => updateNote(topic.topicId, e.target.value)}
            placeholder="Quick reminder, formula, or common MCQ trap…"
            rows={2}
            maxLength={1000}
            className="w-full resize-y rounded-lg px-3 py-2 text-xs outline-none transition-colors"
            style={{
              backgroundColor: "var(--bg-canvas)",
              border: "1px solid var(--border-strong)",
              color: "var(--text-primary)",
            }}
          />
          <div
            className="mt-1 flex justify-between font-mono text-[10px]"
            style={{ color: "var(--text-muted)" }}
          >
            <span>Optional · auto-saves</span>
            <span className="tabular-nums">{note.length}/1000</span>
          </div>
        </div>
      )}
    </div>
  );
}
