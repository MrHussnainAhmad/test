import { PART_B_SUBJECT } from "@/data/syllabus";
import { getVideoSummaryMap } from "@/lib/videos-data";
import { PartBClient } from "@/components/PartBClient";

export default function PartBPage() {
  const videoMap = getVideoSummaryMap();
  const partBVideos: typeof videoMap = {};
  for (const g of PART_B_SUBJECT.groups) {
    for (const t of g.topics) {
      if (videoMap[t.topicId]) {
        partBVideos[t.topicId] = videoMap[t.topicId];
      }
    }
  }

  return <PartBClient subject={PART_B_SUBJECT} videoSummaries={partBVideos} />;
}
