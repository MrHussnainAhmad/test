import type { SubjectDefinition, VideoSummary } from "@/types/syllabus";
import { getTopicSearchKeywords } from "@/lib/topic-keywords";
import type { ActiveVideoPayload } from "@/components/StudyProgressProvider";
import type { DashboardVideoInfo } from "@/components/DashboardClient";

export function buildSubjectVideoQueue(
  subject: SubjectDefinition,
  videoSummaries: Record<string, VideoSummary>
): ActiveVideoPayload[] {
  const queue: ActiveVideoPayload[] = [];
  for (const g of subject.groups) {
    for (const t of g.topics) {
      const vid = videoSummaries[t.topicId];
      if (vid?.status === "verified" && vid.videoId && vid.url) {
        queue.push({
          topicId: t.topicId,
          topicTitle: t.title,
          videoId: vid.videoId,
          url: vid.url,
          title: vid.title,
          channel: vid.channel,
          duration: vid.duration,
          keywords: getTopicSearchKeywords(t),
        });
      }
    }
  }
  return queue;
}

export function buildTechnicalVideoQueue(
  subjects: SubjectDefinition[],
  videoLinks: Record<string, DashboardVideoInfo>
): ActiveVideoPayload[] {
  const queue: ActiveVideoPayload[] = [];
  for (const s of subjects) {
    for (const g of s.groups) {
      for (const t of g.topics) {
        const vid = videoLinks[t.topicId];
        if (vid?.videoId && vid.url) {
          queue.push({
            topicId: t.topicId,
            topicTitle: t.title,
            videoId: vid.videoId,
            url: vid.url,
            title: vid.title,
            channel: vid.channel,
            duration: vid.duration,
            keywords: getTopicSearchKeywords(t),
          });
        }
      }
    }
  }
  return queue;
}
