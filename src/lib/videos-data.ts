import rawVideos from "@/data/videos.json";
import type { VideoRecord, VideoSummary } from "@/types/syllabus";

const VIDEOS: VideoRecord[] = rawVideos as VideoRecord[];
const VIDEO_MAP: Record<string, VideoRecord> = Object.fromEntries(
  VIDEOS.map((v) => [v.topicId, v])
);
const VIDEO_SUMMARY_MAP: Record<string, VideoSummary> = Object.fromEntries(
  VIDEOS.map((v) => [
    v.topicId,
    {
      topicId: v.topicId,
      status: v.status,
      videoId: v.status === "verified" ? v.videoId : null,
      url: v.status === "verified" ? v.url : null,
      title: v.status === "verified" ? v.title : null,
      channel: v.status === "verified" ? v.channel : null,
      duration: v.status === "verified" ? v.duration : null,
    },
  ])
);

export function getAllVideos(): VideoRecord[] {
  return VIDEOS;
}

export function getVideoMap(): Record<string, VideoRecord> {
  return VIDEO_MAP;
}

export function getVideoSummaryMap(): Record<string, VideoSummary> {
  return VIDEO_SUMMARY_MAP;
}
