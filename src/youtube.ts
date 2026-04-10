import { Innertube } from "youtubei.js";

export interface TranscriptResult {
  videoId: string;
  title: string;
  author: string;
  transcript: string;
  publishedAt?: string;
  url: string;
}

let yt: Innertube | null = null;

async function getClient(): Promise<Innertube> {
  if (!yt) yt = await Innertube.create({ lang: "en", location: "US" });
  return yt;
}

export function extractVideoId(urlOrId: string): string {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const pat of patterns) {
    const m = urlOrId.match(pat);
    if (m) return m[1];
  }
  throw new Error(`Cannot extract video ID from: ${urlOrId}`);
}

export async function getTranscript(urlOrId: string): Promise<TranscriptResult> {
  const client = await getClient();
  const videoId = extractVideoId(urlOrId);
  const info = await client.getInfo(videoId);

  const transcriptInfo = await info.getTranscript();
  const segments = transcriptInfo?.transcript?.content?.body?.initial_segments;

  if (!segments || segments.length === 0) {
    throw new Error(`No transcript available for video: ${videoId}`);
  }

  const transcript = segments
    .map((seg: any) => {
      const text = seg.snippet?.text || seg.snippet?.toString() || "";
      return text.trim();
    })
    .filter((t: string) => t.length > 0)
    .join(" ");

  const title = info.basic_info?.title || "Unknown";
  const author = info.basic_info?.author || "Unknown";
  const publishedAt = info.primary_info?.published?.text || undefined;

  return {
    videoId,
    title,
    author,
    transcript,
    publishedAt,
    url: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

export async function searchVideos(query: string, maxResults = 10): Promise<Array<{ videoId: string; title: string; author: string; url: string }>> {
  const client = await getClient();
  const results = await client.search(query, { type: "video" });

  const videos: Array<{ videoId: string; title: string; author: string; url: string }> = [];
  for (const item of results.results || []) {
    if (videos.length >= maxResults) break;
    const v = item as any;
    if (v.id) {
      videos.push({
        videoId: v.id,
        title: v.title?.text || v.title?.toString() || "Unknown",
        author: v.author?.name || "Unknown",
        url: `https://www.youtube.com/watch?v=${v.id}`,
      });
    }
  }
  return videos;
}
