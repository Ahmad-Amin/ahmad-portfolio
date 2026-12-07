// Resolved once from the @TechWithSwag handle (channel IDs are permanent, so
// there's no need to re-resolve the handle to an ID on every request).
export const TECHWITHSWAG_CHANNEL_ID = "UCW5W5TuR0oIPRkW-lqEAs8g";

export interface YoutubeVideo {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  publishedAt: string;
  views: number;
}

function unescapeXml(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extract(pattern: RegExp, text: string): string | null {
  return text.match(pattern)?.[1] ?? null;
}

export interface ChannelStats {
  // null when the channel owner has hidden their subscriber count.
  subscribers: number | null;
  videos: number;
  views: number;
}

export async function getChannelStats(channelId: string): Promise<ChannelStats | null> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return null;

  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${channelId}&key=${key}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) return null;

    const json = (await res.json()) as {
      items?: {
        statistics: {
          subscriberCount?: string;
          hiddenSubscriberCount?: boolean;
          videoCount: string;
          viewCount: string;
        };
      }[];
    };

    const stats = json.items?.[0]?.statistics;
    if (!stats) return null;

    return {
      subscribers: stats.hiddenSubscriberCount ? null : Number(stats.subscriberCount ?? 0),
      videos: Number(stats.videoCount),
      views: Number(stats.viewCount),
    };
  } catch {
    return null;
  }
}

interface UploadItem {
  snippet?: {
    title?: string;
    publishedAt?: string;
    thumbnails?: Record<string, { url?: string }>;
  };
  contentDetails?: { videoId?: string; videoPublishedAt?: string };
}

interface UploadsPage {
  items: UploadItem[];
  nextPageToken?: string;
}

// A channel's uploads live in a playlist whose id is the channel id with "UC" swapped
// for "UU". The Data API lists it for 1 quota unit per call, 50 videos at a time.
function uploadsPlaylistId(channelId: string): string | null {
  return channelId.startsWith("UC") ? `UU${channelId.slice(2)}` : null;
}

async function fetchUploadsPage(
  key: string,
  playlistId: string,
  maxResults: number,
  pageToken?: string,
): Promise<UploadsPage | null> {
  const res = await fetch(
    `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&playlistId=${playlistId}&maxResults=${maxResults}${pageToken ? `&pageToken=${pageToken}` : ""}&key=${key}`,
    { next: { revalidate: 3600 } },
  );
  if (!res.ok) return null;
  const json = (await res.json()) as { items?: UploadItem[]; nextPageToken?: string };
  return { items: json.items ?? [], nextPageToken: json.nextPageToken };
}

// Private and deleted videos still show up in the playlist, with placeholder titles.
function isPublicUpload(item: UploadItem): boolean {
  return (
    Boolean(item.contentDetails?.videoId) &&
    !/^(private|deleted) video$/i.test(item.snippet?.title ?? "")
  );
}

// View counts aren't in the playlist response, so ask for them, 50 ids per call.
async function fetchViewCounts(key: string, ids: string[]): Promise<Map<string, number>> {
  const views = new Map<string, number>();
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50).join(",");
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/videos?part=statistics&id=${batch}&key=${key}`,
      { next: { revalidate: 3600 } },
    );
    if (!res.ok) continue;
    const stats = (await res.json()) as {
      items?: { id: string; statistics?: { viewCount?: string } }[];
    };
    for (const entry of stats.items ?? []) views.set(entry.id, Number(entry.statistics?.viewCount ?? 0));
  }
  return views;
}

function toVideo(item: UploadItem, views: Map<string, number>): YoutubeVideo {
  const id = item.contentDetails!.videoId!;
  const thumbs = item.snippet?.thumbnails ?? {};
  return {
    id,
    title: item.snippet?.title ?? "",
    url: `https://www.youtube.com/watch?v=${id}`,
    thumbnailUrl: (thumbs.medium ?? thumbs.high ?? thumbs.default)?.url ?? "",
    publishedAt: item.contentDetails?.videoPublishedAt ?? item.snippet?.publishedAt ?? "",
    views: views.get(id) ?? 0,
  };
}

async function getVideosFromApi(channelId: string, limit: number): Promise<YoutubeVideo[] | null> {
  const key = process.env.YOUTUBE_API_KEY;
  const playlistId = uploadsPlaylistId(channelId);
  if (!key || !playlistId) return null;

  try {
    const page = await fetchUploadsPage(key, playlistId, limit + 2);
    if (!page) return null;

    const items = page.items.filter(isPublicUpload).slice(0, limit);
    if (items.length === 0) return [];

    const views = await fetchViewCounts(key, items.map((item) => item.contentDetails!.videoId!));
    return items.map((item) => toVideo(item, views));
  } catch {
    return null;
  }
}

// Reads the whole uploads playlist (up to 200 videos, so 4 pages) and attaches view counts.
const MAX_UPLOAD_PAGES = 4;

async function getAllVideosFromApi(channelId: string): Promise<YoutubeVideo[] | null> {
  const key = process.env.YOUTUBE_API_KEY;
  const playlistId = uploadsPlaylistId(channelId);
  if (!key || !playlistId) return null;

  try {
    const items: UploadItem[] = [];
    let pageToken: string | undefined;
    for (let pageNumber = 0; pageNumber < MAX_UPLOAD_PAGES; pageNumber++) {
      const page = await fetchUploadsPage(key, playlistId, 50, pageToken);
      if (!page) {
        // A failure on the first page means no data; later pages just end the list early.
        if (pageNumber === 0) return null;
        break;
      }
      items.push(...page.items.filter(isPublicUpload));
      pageToken = page.nextPageToken;
      if (!pageToken) break;
    }
    if (items.length === 0) return [];

    const views = await fetchViewCounts(key, items.map((item) => item.contentDetails!.videoId!));
    return items.map((item) => toVideo(item, views));
  } catch {
    return null;
  }
}

function byViewsThenNewest(a: YoutubeVideo, b: YoutubeVideo): number {
  return b.views - a.views || b.publishedAt.localeCompare(a.publishedAt);
}

// Tries the Data API first, then the public RSS feed. YouTube's feed has been known to
// return 404 for stretches at a time, so it's the fallback, not the only source.
export async function getLatestVideos(
  channelId: string,
  limit = 3,
): Promise<YoutubeVideo[] | null> {
  return (await getVideosFromApi(channelId, limit)) ?? (await getVideosFromFeed(channelId, limit));
}

// The most viewed videos, highest first. The Data API can rank the whole channel. The RSS
// fallback only carries the 15 newest videos, so without an API key (or if the API is down)
// this is the most viewed of the recent ones, not of all time.
export async function getTopVideos(channelId: string, limit = 3): Promise<YoutubeVideo[] | null> {
  const all = await getAllVideosFromApi(channelId);
  if (all) return all.sort(byViewsThenNewest).slice(0, limit);

  const recent = await getVideosFromFeed(channelId, 15);
  return recent ? recent.sort(byViewsThenNewest).slice(0, limit) : null;
}

async function getVideosFromFeed(channelId: string, limit: number): Promise<YoutubeVideo[] | null> {
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;

    const xml = await res.text();
    const entries = xml.split("<entry>").slice(1);

    const videos: YoutubeVideo[] = entries.slice(0, limit).map((entry) => {
      const id = extract(/<yt:videoId>(.*?)<\/yt:videoId>/, entry) ?? "";
      const title = unescapeXml(extract(/<title>(.*?)<\/title>/, entry) ?? "");
      const publishedAt = extract(/<published>(.*?)<\/published>/, entry) ?? "";
      const thumbnailUrl = extract(/<media:thumbnail url="(.*?)"/, entry) ?? "";
      const viewsRaw = extract(/<media:statistics views="(.*?)"/, entry);

      return {
        id,
        title,
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnailUrl,
        publishedAt,
        views: viewsRaw ? parseInt(viewsRaw, 10) : 0,
      };
    });

    return videos.filter((video) => video.id !== "");
  } catch {
    return null;
  }
}
