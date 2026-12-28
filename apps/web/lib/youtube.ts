/**
 * YouTube Utility functions for extraction, oEmbed metadata fetching, duration parsing, and fallbacks.
 */

export interface YouTubeMetadata {
  videoId: string;
  title: string;
  author: string;
  description: string;
  thumbnailUrl: string;
  hqThumbnailUrl: string;
  embedUrl: string;
  duration?: string;
  durationSeconds?: number;
  year?: string;
  success: boolean;
}

export interface YouTubePageDetails {
  durationSeconds?: number;
  duration?: string;
  year?: string;
  description?: string;
}

/**
 * Decodes common HTML entities returned inside YouTube meta tags.
 */
function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

/**
 * Cleans up a raw YouTube description by normalizing whitespace and removing trailing hashtag walls.
 */
export function cleanYouTubeDescription(raw: string): string {
  if (!raw) return "";
  const lines = raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !/^(#\S+\s*)+$/.test(line));
  return lines.join("\n").slice(0, 1200).trim();
}

/**
 * Extracts the 11-character YouTube video ID from various URL formats.
 */
export function extractYouTubeId(url: string): string {
  if (!url) return "";
  const trimmed = url.trim();

  // If already an 11-char ID
  if (/^[\w-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  const match = trimmed.match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/|live\/))([\w-]{11})/i
  );

  return match ? match[1] : "";
}

/**
 * Formats seconds into a concise human-readable duration (e.g. "2h 05m", "32m 10s", "3m 33s", "45s").
 */
export function formatDurationSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "";
  const rounded = Math.round(totalSeconds);
  const hours = Math.floor(rounded / 3600);
  const minutes = Math.floor((rounded % 3600) / 60);
  const seconds = rounded % 60;

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  }
  if (minutes > 0) {
    return seconds > 0 ? `${minutes}m ${String(seconds).padStart(2, "0")}s` : `${minutes}m`;
  }
  return `${seconds}s`;
}

/**
 * Parses an ISO 8601 duration string (e.g. "PT1H45M12S") into total seconds.
 */
export function parseIsoDuration(iso: string): number | undefined {
  if (!iso) return undefined;
  const match = iso.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
  if (!match) return undefined;
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = match[2] ? Number(match[2]) : 0;
  const seconds = match[3] ? Number(match[3]) : 0;
  const total = hours * 3600 + minutes * 60 + seconds;
  return total > 0 ? total : undefined;
}

/**
 * Returns the direct YouTube thumbnail URL for a given video ID or URL.
 */
export function getYouTubeThumbnail(
  videoIdOrUrl: string,
  quality: "maxres" | "hq" | "default" = "maxres"
): string {
  const id = extractYouTubeId(videoIdOrUrl);
  if (!id) return "";

  if (quality === "maxres") {
    return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
  }
  if (quality === "hq") {
    return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
  }
  return `https://img.youtube.com/vi/${id}/default.jpg`;
}

/**
 * Generates the clean YouTube embed URL for video playback.
 */
export function getYouTubeEmbedUrl(videoIdOrUrl: string, autoplay: boolean = false): string {
  const id = extractYouTubeId(videoIdOrUrl);
  if (!id) return videoIdOrUrl;
  return `https://www.youtube-nocookie.com/embed/${id}${autoplay ? "?autoplay=1" : ""}`;
}

/**
 * Server-side extraction of duration and publish year from the public YouTube watch page.
 * Validates videoId strictly before constructing the HTTPS URL.
 */
export async function fetchYouTubePageDetails(videoId: string): Promise<YouTubePageDetails> {
  if (typeof window !== "undefined") return {};
  if (!/^[\w-]{11}$/.test(videoId)) return {};

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 3600 },
    });
    clearTimeout(timeoutId);

    if (!res.ok) return {};
    const html = await res.text();

    let durationSeconds: number | undefined;
    const lengthMatch = html.match(/"lengthSeconds":"(\d+)"/);
    if (lengthMatch) {
      const parsed = Number(lengthMatch[1]);
      if (Number.isFinite(parsed) && parsed > 0) {
        durationSeconds = parsed;
      }
    }

    if (!durationSeconds) {
      const isoMatch = html.match(/itemprop="duration"\s+content="(PT[^"]+)"/i);
      if (isoMatch) {
        durationSeconds = parseIsoDuration(isoMatch[1]);
      }
    }

    let year: string | undefined;
    const dateMatch =
      html.match(/"publishDate":"(\d{4})-\d{2}-\d{2}/) ||
      html.match(/"uploadDate":"(\d{4})-\d{2}-\d{2}/) ||
      html.match(/itemprop="(?:publishDate|uploadDate)"\s+content="(\d{4})-\d{2}-\d{2}/i);
    if (dateMatch) {
      year = dateMatch[1];
    }

    let description: string | undefined;
    const shortDescMatch = html.match(/"shortDescription":"((?:\\.|[^"\\])*)"/);
    if (shortDescMatch) {
      try {
        const parsed = JSON.parse(`"${shortDescMatch[1]}"`) as string;
        const cleaned = cleanYouTubeDescription(parsed);
        if (cleaned) description = cleaned;
      } catch {
        // Fallback to meta tag below
      }
    }

    if (!description) {
      const metaDescMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
      if (metaDescMatch) {
        const cleaned = cleanYouTubeDescription(decodeHtmlEntities(metaDescMatch[1]));
        if (cleaned) description = cleaned;
      }
    }

    return {
      durationSeconds,
      duration: durationSeconds ? formatDurationSeconds(durationSeconds) : undefined,
      year,
      description,
    };
  } catch {
    return {};
  }
}

/**
 * Fetches original YouTube video metadata via public oEmbed plus server-side duration/year lookup.
 * Falls back gracefully to direct thumbnail and title parsing if offline or rate limited.
 */
export async function fetchYouTubeMetadata(urlOrId: string): Promise<YouTubeMetadata> {
  const videoId = extractYouTubeId(urlOrId);

  const fallback: YouTubeMetadata = {
    videoId,
    title: videoId ? `YouTube Video (${videoId})` : "",
    author: "One Roof Studios",
    description: "",
    thumbnailUrl: videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : "",
    hqThumbnailUrl: videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "",
    embedUrl: videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : "",
    success: false,
  };

  if (!videoId) return fallback;

  const pageDetailsPromise: Promise<YouTubePageDetails> =
    typeof window === "undefined"
      ? fetchYouTubePageDetails(videoId)
      : Promise.resolve({});

  const oembedPromise = (async () => {
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}&format=json`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(oembedUrl, {
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        return (await res.json()) as {
          title?: string;
          author_name?: string;
          thumbnail_url?: string;
        };
      }
    } catch {
      // Network / CORS / offline fallback
    }
    return null;
  })();

  const [oembed, pageDetails] = await Promise.all([oembedPromise, pageDetailsPromise]);

  if (oembed) {
    const cleanAuthor = (oembed.author_name || fallback.author).trim();
    return {
      videoId,
      title: (oembed.title || fallback.title).trim(),
      author: cleanAuthor,
      description:
        pageDetails.description ||
        (oembed.title ? `Official release from ${cleanAuthor}.` : ""),
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      hqThumbnailUrl:
        oembed.thumbnail_url || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}`,
      duration: pageDetails.duration,
      durationSeconds: pageDetails.durationSeconds,
      year: pageDetails.year,
      success: true,
    };
  }

  return {
    ...fallback,
    description: pageDetails.description || "",
    duration: pageDetails.duration,
    durationSeconds: pageDetails.durationSeconds,
    year: pageDetails.year,
    success: !!videoId,
  };
}
