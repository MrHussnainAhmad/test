"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, Check, ExternalLink, Loader2, X } from "lucide-react";
import { preloadVideoThumbnail } from "@/lib/video-preload";
import { useStudyProgress } from "@/components/StudyProgressProvider";

export function VideoPlayerModal() {
  const {
    activeVideo,
    nextVideo,
    playNextVideo,
    closeVideoPlayer,
    isCompleted,
    toggleTopic,
  } = useStudyProgress();
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => {
    setIframeLoaded(false);
    if (nextVideo?.videoId) {
      preloadVideoThumbnail(nextVideo.videoId);
    }
  }, [activeVideo?.videoId, nextVideo?.videoId]);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeVideoPlayer();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeVideo, closeVideoPlayer]);

  if (!activeVideo) return null;

  const checked = isCompleted(activeVideo.topicId);
  const encodedId = encodeURIComponent(activeVideo.videoId);
  const embedSrc = `https://www.youtube.com/embed/${encodedId}?autoplay=1&rel=0&playsinline=1`;
  const thumbSrc = `https://i.ytimg.com/vi/${encodedId}/hqdefault.jpg`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Revision video: ${activeVideo.topicTitle}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeVideoPlayer();
      }}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl shadow-2xl"
        style={{
          backgroundColor: "var(--bg-surface)",
          border: "1px solid var(--border-strong)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-4 py-3 sm:px-5"
          style={{ borderBottom: "1px solid var(--border-subtle)" }}
        >
          <div className="min-w-0">
            <div
              className="truncate text-[13.5px] font-semibold leading-snug"
              style={{ color: "var(--text-primary)" }}
            >
              {activeVideo.topicTitle}
            </div>
            <div
              className="mt-0.5 truncate text-[11.5px]"
              style={{ color: "var(--text-muted)" }}
            >
              {activeVideo.title ?? "Revision video"}
              {activeVideo.channel ? ` · ${activeVideo.channel}` : ""}
              {activeVideo.duration ? ` · ${activeVideo.duration}` : ""}
            </div>
          </div>
          <button
            type="button"
            onClick={closeVideoPlayer}
            aria-label="Close video player"
            className="shrink-0 rounded-md p-1.5 transition-colors hover:bg-[var(--bg-subtle)]"
            style={{ color: "var(--text-muted)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Instant thumbnail facade + eager cached youtube.com embed */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {!iframeLoaded && (
            <>
              <img
                src={thumbSrc}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover opacity-80"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <div className="inline-flex items-center gap-2 rounded-full bg-black/75 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Starting video…
                </div>
              </div>
            </>
          )}
          <iframe
            key={activeVideo.videoId}
            src={embedSrc}
            title={activeVideo.title ?? activeVideo.topicTitle}
            loading="eager"
            onLoad={() => setIframeLoaded(true)}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className={`relative z-10 h-full w-full border-0 transition-opacity duration-200 ${
              iframeLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>

        {/* Footer */}
        <div
          className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5"
          style={{
            borderTop: "1px solid var(--border-subtle)",
            backgroundColor: "var(--bg-canvas)",
          }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {activeVideo.keywords && activeVideo.keywords.length > 0 && (
              <>
                <span
                  className="font-mono text-[10px] font-medium uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  More:
                </span>
                {activeVideo.keywords.map((kw) => (
                  <a
                    key={kw}
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(kw)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded px-1.5 py-0.5 font-mono text-[10.5px] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    style={{
                      color: "var(--text-muted)",
                      border: "1px solid var(--border-subtle)",
                    }}
                  >
                    {kw}
                  </a>
                ))}
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2">
            <a
              href={activeVideo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium transition-colors hover:bg-[var(--bg-subtle)]"
              style={{ color: "var(--text-muted)" }}
            >
              Open on YouTube
              <ExternalLink className="h-3 w-3" />
            </a>
            {checked && nextVideo ? (
              <button
                type="button"
                onClick={playNextVideo}
                title={`Next: ${nextVideo.topicTitle}`}
                className="pressable inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--text-primary)",
                  color: "var(--bg-surface)",
                }}
              >
                Next video
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : checked ? (
              <button
                type="button"
                onClick={() => toggleTopic(activeVideo.topicId)}
                className="pressable inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--accent-sec2-soft)",
                  color: "var(--accent-sec2-text)",
                  border: "1px solid var(--accent-sec2)",
                }}
              >
                <Check className="h-3.5 w-3.5" />
                Completed
              </button>
            ) : (
              <button
                type="button"
                onClick={() => toggleTopic(activeVideo.topicId)}
                className="pressable inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: "var(--text-primary)",
                  color: "var(--bg-surface)",
                }}
              >
                <Check className="h-3.5 w-3.5" />
                Mark complete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
