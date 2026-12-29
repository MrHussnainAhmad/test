const preloadedThumbnails = new Set<string>();
let originsWarmed = false;

export function warmYouTubeOrigins(): void {
  if (typeof document === "undefined" || originsWarmed) return;
  originsWarmed = true;

  const hints: Array<{ rel: string; href: string }> = [
    { rel: "preconnect", href: "https://www.youtube.com" },
    { rel: "preconnect", href: "https://i.ytimg.com" },
    { rel: "preconnect", href: "https://www.gstatic.com" },
    { rel: "dns-prefetch", href: "https://googlevideo.com" },
  ];

  for (const { rel, href } of hints) {
    const link = document.createElement("link");
    link.rel = rel;
    link.href = href;
    document.head.appendChild(link);
  }
}

export function preloadVideoThumbnail(videoId: string): void {
  if (typeof window === "undefined" || !videoId) return;
  warmYouTubeOrigins();
  if (preloadedThumbnails.has(videoId)) return;
  preloadedThumbnails.add(videoId);
  const img = new Image();
  img.decoding = "async";
  img.src = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}
