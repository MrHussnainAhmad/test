const preloadedThumbnails = new Set<string>();

export function preloadVideoThumbnail(videoId: string): void {
  if (typeof window === "undefined" || !videoId) return;
  if (preloadedThumbnails.has(videoId)) return;
  preloadedThumbnails.add(videoId);
  const img = new Image();
  img.decoding = "async";
  img.src = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}
