import { getAllVideos } from "@/lib/videos-data";
import { DashboardClient } from "@/components/DashboardClient";

export default function HomePage() {
  const videoLinks: Record<string, { url: string | null; duration: string | null }> = {};
  for (const v of getAllVideos()) {
    if (v.status === "verified" && v.url) {
      videoLinks[v.topicId] = { url: v.url, duration: v.duration };
    }
  }

  return <DashboardClient videoLinks={videoLinks} />;
}
