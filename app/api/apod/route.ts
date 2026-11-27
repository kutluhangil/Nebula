import { NextResponse } from "next/server";
import { withTimeout, upstreamError } from "@/lib/upstream";
import { getCached, getStale, setCached } from "@/lib/server-cache";

const MIN_APOD_DATE = "1995-06-16";
const APOD_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface ApodPayload {
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  thumbnail_url?: string;
  media_type: "image" | "video";
  date: string;
  copyright?: string;
  fallbackSource?: string;
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return m ? decodeXmlEntities(m[1]) : "";
}

/**
 * Key-free official NASA fallback when `api.nasa.gov/planetary/apod` hits
 * `DEMO_KEY` rate limits (429): reads NASA's public Image of the Day RSS
 * (`www.nasa.gov/feeds/iotd-feed/`), picking an entry matching the requested
 * day offset so archive stepping keeps working cleanly.
 */
async function fetchNasaIotdFallback(targetDate: string, today: string): Promise<ApodPayload | null> {
  const res = await fetch(
    "https://www.nasa.gov/feeds/iotd-feed/",
    withTimeout({ next: { revalidate: 3600 } })
  );
  if (!res.ok) return null;
  const xml = await res.text();
  const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
  if (!items.length) return null;

  const diffDays = Math.max(
    0,
    Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${targetDate}T00:00:00Z`)) / 86_400_000)
  );
  const picked = items[Math.min(diffDays, items.length - 1)];

  const title = extractTag(picked, "title");
  const explanation = extractTag(picked, "description");
  const enclosureMatch = picked.match(/<enclosure[^>]+url="([^"]+)"/i);
  const url = enclosureMatch?.[1];
  if (!title || !url) return null;

  const pubDateRaw = extractTag(picked, "pubDate");
  const parsedPub = pubDateRaw ? new Date(pubDateRaw) : null;
  const date =
    parsedPub && !Number.isNaN(parsedPub.getTime())
      ? parsedPub.toISOString().split("T")[0]
      : targetDate;

  return {
    title,
    explanation: explanation || title,
    url,
    hdurl: url,
    media_type: "image",
    date,
    copyright: "NASA Image of the Day",
    fallbackSource: "NASA IOTD RSS",
  };
}

export async function GET(request: Request) {
  const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";

  try {
    const today = new Date().toISOString().split("T")[0];
    const requested = new URL(request.url).searchParams.get("date");
    let targetDate = today;

    if (requested !== null) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(requested) ||
        requested > today ||
        requested < MIN_APOD_DATE
      ) {
        return NextResponse.json(
          { error: `Invalid APOD date: expected YYYY-MM-DD between ${MIN_APOD_DATE} and ${today}` },
          { status: 400 }
        );
      }
      targetDate = requested;
    }

    const cacheKey = `apod:${targetDate}`;
    const cached = getCached<ApodPayload>(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    const res = await fetch(
      `https://api.nasa.gov/planetary/apod?api_key=${apiKey}&date=${targetDate}&thumbs=true`,
      withTimeout({ next: { revalidate: 3600 } })
    );

    if (res.ok) {
      const data = (await res.json()) as ApodPayload;
      if (data?.url) {
        setCached(cacheKey, data, APOD_CACHE_TTL_MS);
        return NextResponse.json(data);
      }
    }

    // Fallback cleanly to stale cache or NASA's key-free Image of the Day RSS
    // when DEMO_KEY hits rate limits (429) or APOD is temporarily unresponsive.
    const stale = getStale<ApodPayload>(cacheKey);
    if (stale) {
      return NextResponse.json(stale);
    }

    const fallback = await fetchNasaIotdFallback(targetDate, today).catch(() => null);
    if (fallback) {
      setCached(cacheKey, fallback, 15 * 60 * 1000);
      return NextResponse.json(fallback);
    }

    const body = await res.text().catch(() => "");
    throw new Error(
      `NASA APOD responded ${res.status} using ${
        process.env.NASA_API_KEY ? "the configured NASA_API_KEY" : "DEMO_KEY"
      }: ${body.slice(0, 200)}`
    );
  } catch (error) {
    console.error("APOD API error:", error);
    return NextResponse.json(
      {
        error: upstreamError("NASA APOD", error),
      },
      { status: 502 }
    );
  }
}
