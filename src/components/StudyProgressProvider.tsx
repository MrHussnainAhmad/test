"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ALL_TOPICS,
  PART_B_TOPICS,
  SECTION_1_SUBJECTS,
  SECTION_1_TOPICS,
  SECTION_2_SUBJECTS,
  SECTION_2_TOPICS,
  SUBJECTS,
  TECHNICAL_TOPICS,
} from "@/data/syllabus";
import type {
  ProgressEntry,
  ProgressMap,
  UserProfile,
  VideoRecord,
} from "@/types/syllabus";

type SyncStatus = "idle" | "saving" | "saved" | "error" | "unconfigured";

interface PendingChange {
  topicId: string;
  completed?: boolean;
  note?: string;
}

export interface ProgressStats {
  overallCompleted: number;
  overallTotal: number;
  overallRemaining: number;
  overallPct: number;
  weightedPartAPct: number;
  section1Completed: number;
  section1Total: number;
  section1Pct: number;
  section2Completed: number;
  section2Total: number;
  section2Pct: number;
  partBCompleted: number;
  partBTotal: number;
  partBPct: number;
  bySubject: Record<string, { completed: number; total: number; pct: number }>;
}

export interface ActiveVideoPayload {
  topicId: string;
  topicTitle: string;
  videoId: string;
  url: string;
  title: string | null;
  channel: string | null;
  duration: string | null;
  keywords?: string[];
}

interface StudyProgressContextValue {
  user: UserProfile | null;
  progress: ProgressMap;
  needsPinSetup: boolean;
  authModalOpen: boolean;
  authModalMode: "create" | "login";
  openAuthModal: (mode?: "create" | "login") => void;
  closeAuthModal: () => void;
  activeVideo: ActiveVideoPayload | null;
  nextVideo: ActiveVideoPayload | null;
  openVideoPlayer: (
    payload: ActiveVideoPayload,
    queue?: ActiveVideoPayload[]
  ) => void;
  playNextVideo: () => void;
  closeVideoPlayer: () => void;
  stats: ProgressStats;
  sessionCompletedCount: number;
  syncStatus: SyncStatus;
  lastSavedAt: string | null;
  errorMessage: string | null;
  dbConfigured: boolean;
  dbError: string | null;
  isCompleted: (topicId: string) => boolean;
  getNote: (topicId: string) => string;
  toggleTopic: (topicId: string) => void;
  setTopicCompleted: (topicId: string, completed: boolean) => void;
  updateNote: (topicId: string, note: string) => void;
  resetProgress: (scope: string) => Promise<void>;
  setSession: (user: UserProfile, progress: ProgressMap) => void;
  switchUser: () => Promise<void>;
  retrySync: () => void;
  dismissError: () => void;
  getVideoDetails: (topicId: string) => Promise<VideoRecord | null>;
}

const StudyProgressContext = createContext<StudyProgressContextValue | null>(
  null
);

const EMPTY_ENTRY: ProgressEntry = {
  completed: false,
  note: "",
  updatedAt: null,
};

const CHECKBOX_BATCH_MS = 140;
const NOTE_DEBOUNCE_MS = 500;

interface ProviderProps {
  initialUser: UserProfile | null;
  initialProgress: ProgressMap;
  initialNeedsPinSetup?: boolean;
  dbConfigured: boolean;
  dbError: string | null;
  children: React.ReactNode;
}

export function StudyProgressProvider({
  initialUser,
  initialProgress,
  initialNeedsPinSetup = false,
  dbConfigured,
  dbError,
  children,
}: ProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [progress, setProgress] = useState<ProgressMap>(initialProgress);
  const [needsPinSetup, setNeedsPinSetup] = useState<boolean>(
    initialNeedsPinSetup
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"create" | "login">(
    "create"
  );

  const openAuthModal = useCallback((mode: "create" | "login" = "create") => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const [activeVideo, setActiveVideo] = useState<ActiveVideoPayload | null>(
    null
  );
  const [videoQueue, setVideoQueue] = useState<ActiveVideoPayload[]>([]);

  const openVideoPlayer = useCallback(
    (payload: ActiveVideoPayload, queue?: ActiveVideoPayload[]) => {
      setActiveVideo(payload);
      setVideoQueue(queue && queue.length > 0 ? queue : [payload]);
    },
    []
  );

  const nextVideo = useMemo<ActiveVideoPayload | null>(() => {
    if (!activeVideo || videoQueue.length === 0) return null;
    const idx = videoQueue.findIndex(
      (item) => item.topicId === activeVideo.topicId
    );
    if (idx < 0 || idx >= videoQueue.length - 1) return null;
    return videoQueue[idx + 1];
  }, [activeVideo, videoQueue]);

  const playNextVideo = useCallback(() => {
    if (!nextVideo) return;
    setActiveVideo(nextVideo);
  }, [nextVideo]);

  const closeVideoPlayer = useCallback(() => {
    setActiveVideo(null);
  }, []);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    !dbConfigured ? "unconfigured" : dbError ? "error" : "idle"
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(dbError);
  const [sessionCompletedCount, setSessionCompletedCount] = useState(0);

  // Refs for race-free optimistic rollback & batched writes
  const lastConfirmedRef = useRef<ProgressMap>({ ...initialProgress });
  const pendingRef = useRef<Map<string, PendingChange>>(new Map());
  const failedRef = useRef<PendingChange[]>([]);
  const flushTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflightRef = useRef<boolean>(false);
  const videoCacheRef = useRef<Map<string, VideoRecord>>(new Map());
  const videoInflightRef = useRef<Map<string, Promise<VideoRecord | null>>>(
    new Map()
  );

  const flushPending = useCallback(
    async (options?: { keepalive?: boolean }) => {
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }

      if (!dbConfigured) {
        pendingRef.current.clear();
        return;
      }

      if (pendingRef.current.size === 0) return;
      if (inflightRef.current && !options?.keepalive) {
        // Re-schedule shortly so the queued changes flush right after current flight
        flushTimerRef.current = setTimeout(() => {
          void flushPending();
        }, 120);
        return;
      }

      const batch = Array.from(pendingRef.current.values());
      pendingRef.current.clear();

      const body = JSON.stringify({ updates: batch });

      if (options?.keepalive) {
        try {
          void fetch("/api/progress", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body,
            keepalive: true,
          });
        } catch {
          // Best-effort unload flush
        }
        return;
      }

      inflightRef.current = true;
      setSyncStatus("saving");
      setErrorMessage(null);

      try {
        const res = await fetch("/api/progress", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body,
        });

        if (!res.ok) {
          let msg = `Save failed (HTTP ${res.status}). Restored previous state.`;
          try {
            const payload = (await res.json()) as { error?: string };
            if (payload.error) msg = `${payload.error}`;
          } catch {
            // Keep default message
          }
          throw new Error(msg);
        }

        const data = (await res.json()) as { updatedAt?: string };
        const updatedAt = data.updatedAt ?? new Date().toISOString();

        // Advance lastConfirmed snapshot only for fields we sent
        for (const item of batch) {
          const prevConfirmed = lastConfirmedRef.current[item.topicId] ?? EMPTY_ENTRY;
          lastConfirmedRef.current[item.topicId] = {
            completed:
              typeof item.completed === "boolean"
                ? item.completed
                : prevConfirmed.completed,
            note: typeof item.note === "string" ? item.note : prevConfirmed.note,
            updatedAt,
          };
        }

        failedRef.current = [];
        setLastSavedAt(updatedAt);
        setSyncStatus(pendingRef.current.size > 0 ? "saving" : "saved");
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : "Network error while saving progress.";
        failedRef.current = batch;

        // Roll back only the topics that failed AND don't have newer queued edits
        setProgress((prev) => {
          const next = { ...prev };
          for (const item of batch) {
            if (pendingRef.current.has(item.topicId)) continue;
            const confirmed = lastConfirmedRef.current[item.topicId];
            if (confirmed) {
              next[item.topicId] = { ...confirmed };
            } else {
              delete next[item.topicId];
            }
          }
          return next;
        });

        setSyncStatus("error");
        setErrorMessage(
          `${msg} Previous state restored — click Retry to try saving again.`
        );
      } finally {
        inflightRef.current = false;
        if (pendingRef.current.size > 0) {
          flushTimerRef.current = setTimeout(() => {
            void flushPending();
          }, 80);
        }
      }
    },
    [dbConfigured]
  );

  // Flush unsent queue when tab becomes hidden or closes
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === "hidden" && pendingRef.current.size > 0) {
        void flushPending({ keepalive: true });
      }
    };
    const handlePageHide = () => {
      if (pendingRef.current.size > 0) {
        void flushPending({ keepalive: true });
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", handlePageHide);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", handlePageHide);
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
      }
    };
  }, [flushPending]);

  const queueUpdate = useCallback(
    (topicId: string, patch: { completed?: boolean; note?: string }, delayMs: number) => {
      const prev = pendingRef.current.get(topicId);
      pendingRef.current.set(topicId, {
        topicId,
        completed:
          patch.completed !== undefined ? patch.completed : prev?.completed,
        note: patch.note !== undefined ? patch.note : prev?.note,
      });

      if (!dbConfigured) return;

      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
      }
      setSyncStatus("saving");
      flushTimerRef.current = setTimeout(() => {
        void flushPending();
      }, delayMs);
    },
    [dbConfigured, flushPending]
  );

  const setTopicCompleted = useCallback(
    (topicId: string, completed: boolean) => {
      if (!user) {
        openAuthModal("create");
        return;
      }
      setProgress((prev) => {
        const cur = prev[topicId] ?? EMPTY_ENTRY;
        if (cur.completed === completed) return prev;
        setSessionCompletedCount((c) => Math.max(0, c + (completed ? 1 : -1)));
        return {
          ...prev,
          [topicId]: {
            ...cur,
            completed,
            updatedAt: new Date().toISOString(),
          },
        };
      });
      queueUpdate(topicId, { completed }, CHECKBOX_BATCH_MS);
    },
    [openAuthModal, queueUpdate, user]
  );

  const toggleTopic = useCallback(
    (topicId: string) => {
      if (!user) {
        openAuthModal("create");
        return;
      }
      let nextCompleted = false;
      setProgress((prev) => {
        const cur = prev[topicId] ?? EMPTY_ENTRY;
        nextCompleted = !cur.completed;
        setSessionCompletedCount((c) =>
          Math.max(0, c + (nextCompleted ? 1 : -1))
        );
        return {
          ...prev,
          [topicId]: {
            ...cur,
            completed: nextCompleted,
            updatedAt: new Date().toISOString(),
          },
        };
      });
      queueUpdate(topicId, { completed: nextCompleted }, CHECKBOX_BATCH_MS);
    },
    [openAuthModal, queueUpdate, user]
  );

  const updateNote = useCallback(
    (topicId: string, note: string) => {
      if (!user) {
        openAuthModal("create");
        return;
      }
      const clipped = note.slice(0, 1000);
      setProgress((prev) => {
        const cur = prev[topicId] ?? EMPTY_ENTRY;
        if (cur.note === clipped) return prev;
        return {
          ...prev,
          [topicId]: {
            ...cur,
            note: clipped,
            updatedAt: new Date().toISOString(),
          },
        };
      });
      queueUpdate(topicId, { note: clipped }, NOTE_DEBOUNCE_MS);
    },
    [openAuthModal, queueUpdate, user]
  );

  const retrySync = useCallback(() => {
    if (failedRef.current.length === 0) {
      setErrorMessage(null);
      setSyncStatus(dbConfigured ? "idle" : "unconfigured");
      return;
    }
    const toRetry = [...failedRef.current];
    failedRef.current = [];
    // Re-apply optimistic state for retried batch
    setProgress((prev) => {
      const next = { ...prev };
      for (const item of toRetry) {
        const cur = next[item.topicId] ?? EMPTY_ENTRY;
        next[item.topicId] = {
          completed:
            typeof item.completed === "boolean" ? item.completed : cur.completed,
          note: typeof item.note === "string" ? item.note : cur.note,
          updatedAt: new Date().toISOString(),
        };
        pendingRef.current.set(item.topicId, item);
      }
      return next;
    });
    void flushPending();
  }, [dbConfigured, flushPending]);

  const dismissError = useCallback(() => {
    setErrorMessage(null);
    if (syncStatus === "error") {
      setSyncStatus(dbConfigured ? "idle" : "unconfigured");
    }
  }, [dbConfigured, syncStatus]);

  const resetProgress = useCallback(
    async (scope: string) => {
      // Cancel pending writes for affected topics
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      pendingRef.current.clear();
      failedRef.current = [];

      if (dbConfigured) {
        setSyncStatus("saving");
        const res = await fetch(
          `/api/progress?scope=${encodeURIComponent(scope)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          let msg = `Reset failed (HTTP ${res.status})`;
          try {
            const d = (await res.json()) as { error?: string };
            if (d.error) msg = d.error;
          } catch {
            // ignore
          }
          setSyncStatus("error");
          setErrorMessage(msg);
          throw new Error(msg);
        }
      }

      const matchesScope = (topicId: string): boolean => {
        if (scope === "all") return true;
        const topic = ALL_TOPICS.find((t) => t.topicId === topicId);
        if (!topic) return false;
        if (scope === "technical") return topic.section !== "part-b";
        if (scope === "part-b") return topic.section === "part-b";
        return topic.subjectSlug === scope;
      };

      setProgress((prev) => {
        const next: ProgressMap = {};
        for (const [tid, entry] of Object.entries(prev)) {
          if (!matchesScope(tid)) next[tid] = entry;
        }
        return next;
      });

      const nextConfirmed: ProgressMap = {};
      for (const [tid, entry] of Object.entries(lastConfirmedRef.current)) {
        if (!matchesScope(tid)) nextConfirmed[tid] = entry;
      }
      lastConfirmedRef.current = nextConfirmed;

      if (dbConfigured) {
        setLastSavedAt(new Date().toISOString());
        setSyncStatus("saved");
        setErrorMessage(null);
      }
    },
    [dbConfigured]
  );

  const getVideoDetails = useCallback(
    async (topicId: string): Promise<VideoRecord | null> => {
      const cached = videoCacheRef.current.get(topicId);
      if (cached) return cached;

      const existing = videoInflightRef.current.get(topicId);
      if (existing) return existing;

      const req = fetch(`/api/videos/${encodeURIComponent(topicId)}`)
        .then(async (res) => {
          if (!res.ok) return null;
          const record = (await res.json()) as VideoRecord;
          videoCacheRef.current.set(topicId, record);
          return record;
        })
        .catch(() => null)
        .finally(() => {
          videoInflightRef.current.delete(topicId);
        });

      videoInflightRef.current.set(topicId, req);
      return req;
    },
    []
  );

  const isCompleted = useCallback(
    (topicId: string) => Boolean(progress[topicId]?.completed),
    [progress]
  );

  const getNote = useCallback(
    (topicId: string) => progress[topicId]?.note ?? "",
    [progress]
  );

  const stats = useMemo<ProgressStats>(() => {
    const pct = (done: number, total: number) =>
      total === 0 ? 0 : Math.round((done / total) * 100);

    const bySubject: Record<
      string,
      { completed: number; total: number; pct: number }
    > = {};

    for (const s of SUBJECTS) {
      const topics = s.groups.flatMap((g) => g.topics);
      let completed = 0;
      for (const t of topics) {
        if (progress[t.topicId]?.completed) completed++;
      }
      bySubject[s.slug] = {
        completed,
        total: topics.length,
        pct: pct(completed, topics.length),
      };
    }

    const section1Completed = SECTION_1_TOPICS.reduce(
      (acc, t) => acc + (progress[t.topicId]?.completed ? 1 : 0),
      0
    );
    const section2Completed = SECTION_2_TOPICS.reduce(
      (acc, t) => acc + (progress[t.topicId]?.completed ? 1 : 0),
      0
    );
    const partBCompleted = PART_B_TOPICS.reduce(
      (acc, t) => acc + (progress[t.topicId]?.completed ? 1 : 0),
      0
    );

    // Strictly technical subjects (Section I + Section II — excludes Part B)
    const overallCompleted = section1Completed + section2Completed;
    const overallTotal = TECHNICAL_TOPICS.length;

    // Weighted Part A readiness using official HEC weights (7.5% × 10 + 8.333% × 3 = 100%)
    const sec1Weighted = SECTION_1_SUBJECTS.reduce((sum, s) => {
      const st = bySubject[s.slug];
      const frac = st.total > 0 ? st.completed / st.total : 0;
      return sum + frac * 7.5;
    }, 0);
    const sec2Weighted = SECTION_2_SUBJECTS.reduce((sum, s) => {
      const st = bySubject[s.slug];
      const frac = st.total > 0 ? st.completed / st.total : 0;
      return sum + frac * (25 / 3);
    }, 0);

    return {
      overallCompleted,
      overallTotal,
      overallRemaining: overallTotal - overallCompleted,
      overallPct: pct(overallCompleted, overallTotal),
      weightedPartAPct: Math.round((sec1Weighted + sec2Weighted) * 10) / 10,
      section1Completed,
      section1Total: SECTION_1_TOPICS.length,
      section1Pct: pct(section1Completed, SECTION_1_TOPICS.length),
      section2Completed,
      section2Total: SECTION_2_TOPICS.length,
      section2Pct: pct(section2Completed, SECTION_2_TOPICS.length),
      partBCompleted,
      partBTotal: PART_B_TOPICS.length,
      partBPct: pct(partBCompleted, PART_B_TOPICS.length),
      bySubject,
    };
  }, [progress]);

  const setSession = useCallback(
    (nextUser: UserProfile, nextProgress: ProgressMap) => {
      if (flushTimerRef.current) {
        clearTimeout(flushTimerRef.current);
        flushTimerRef.current = null;
      }
      pendingRef.current.clear();
      failedRef.current = [];
      lastConfirmedRef.current = { ...nextProgress };
      setUser(nextUser);
      setProgress({ ...nextProgress });
      setNeedsPinSetup(false);
      setAuthModalOpen(false);
      setSessionCompletedCount(0);
      setErrorMessage(null);
      setSyncStatus(dbConfigured ? "idle" : "unconfigured");
    },
    [dbConfigured]
  );

  const switchUser = useCallback(async () => {
    if (pendingRef.current.size > 0 && dbConfigured) {
      await flushPending();
    }
    try {
      await fetch("/api/user", { method: "DELETE" });
    } catch {
      // Clear local profile regardless
    }
    if (flushTimerRef.current) {
      clearTimeout(flushTimerRef.current);
      flushTimerRef.current = null;
    }
    pendingRef.current.clear();
    failedRef.current = [];
    lastConfirmedRef.current = {};
    setUser(null);
    setProgress({});
    setNeedsPinSetup(false);
    setSessionCompletedCount(0);
    setErrorMessage(null);
    setSyncStatus(dbConfigured ? "idle" : "unconfigured");
  }, [dbConfigured, flushPending]);

  const value = useMemo<StudyProgressContextValue>(
    () => ({
      user,
      progress,
      needsPinSetup,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      activeVideo,
      nextVideo,
      openVideoPlayer,
      playNextVideo,
      closeVideoPlayer,
      stats,
      sessionCompletedCount,
      syncStatus,
      lastSavedAt,
      errorMessage,
      dbConfigured,
      dbError,
      isCompleted,
      getNote,
      toggleTopic,
      setTopicCompleted,
      updateNote,
      resetProgress,
      setSession,
      switchUser,
      retrySync,
      dismissError,
      getVideoDetails,
    }),
    [
      user,
      progress,
      needsPinSetup,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      activeVideo,
      nextVideo,
      openVideoPlayer,
      playNextVideo,
      closeVideoPlayer,
      stats,
      sessionCompletedCount,
      syncStatus,
      lastSavedAt,
      errorMessage,
      dbConfigured,
      dbError,
      isCompleted,
      getNote,
      toggleTopic,
      setTopicCompleted,
      updateNote,
      resetProgress,
      setSession,
      switchUser,
      retrySync,
      dismissError,
      getVideoDetails,
    ]
  );

  return (
    <StudyProgressContext.Provider value={value}>
      {children}
    </StudyProgressContext.Provider>
  );
}

export function useStudyProgress(): StudyProgressContextValue {
  const ctx = useContext(StudyProgressContext);
  if (!ctx) {
    throw new Error(
      "useStudyProgress must be used inside StudyProgressProvider"
    );
  }
  return ctx;
}
