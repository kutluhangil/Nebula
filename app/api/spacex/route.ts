import { NextResponse } from "next/server";
import { withTimeout, upstreamError } from "@/lib/upstream";
import { getCached, getStale, setCached } from "@/lib/server-cache";

// The r-spacex API (api.spacexdata.com) is deprecated and offline. The Launch
// Library 2 API (thespacedevs) is the reliable, key-free replacement. We filter
// by launch service provider id 121 (SpaceX) and map results to the shape the
// UI consumes, caching briefly to respect LL2's anonymous hourly limit.

interface LL2Url {
  priority?: number;
  url: string;
}

interface LL2Launch {
  id: string;
  url?: string;
  name: string;
  net: string;
  status?: { abbrev?: string; name?: string; description?: string };
  mission?: {
    name?: string;
    type?: string;
    description?: string | null;
    orbit?: { name?: string; abbrev?: string } | null;
  } | null;
  image?: string | null;
  launch_service_provider?: { name?: string; abbrev?: string };
  rocket?: { configuration?: { name?: string; full_name?: string } };
  pad?: {
    name?: string;
    wiki_url?: string;
    location?: { name?: string; country_code?: string };
  };
  vidURLs?: LL2Url[] | null;
  infoURLs?: LL2Url[] | null;
}

export interface MappedLaunch {
  id: string;
  name: string;
  date_utc: string;
  success: boolean | null;
  details: string | null;
  links: {
    patch: { small: string | null; large: string | null };
    webcast: string | null;
    article: string | null;
    wiki: string | null;
    agencyUrl: string | null;
  };
  rocket: string;
  launchpad: string;
  padLocation: string | null;
  provider: string;
  missionType: string | null;
  orbit: string | null;
  statusName: string | null;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function topUrl(urls: LL2Url[] | null | undefined): string | null {
  if (!urls?.length) return null;
  const ranked = [...urls].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  return ranked[0]?.url ?? null;
}

function mapLaunch(l: LL2Launch, upcoming: boolean): MappedLaunch {
  const abbrev = l.status?.abbrev;
  const webcast = topUrl(l.vidURLs);
  const article = topUrl(l.infoURLs);
  const wiki = l.pad?.wiki_url || null;
  return {
    id: l.id,
    name: l.name,
    date_utc: l.net,
    success: upcoming
      ? null
      : abbrev === "Success"
      ? true
      : abbrev === "Failure"
      ? false
      : null,
    details: l.mission?.description ?? l.status?.description ?? null,
    links: {
      patch: { small: l.image ?? null, large: l.image ?? null },
      webcast,
      article,
      wiki,
      agencyUrl: l.url ?? null,
    },
    rocket: l.rocket?.configuration?.full_name ?? l.rocket?.configuration?.name ?? "Falcon 9",
    launchpad: l.pad?.name ?? "",
    padLocation: l.pad?.location?.name ?? null,
    provider: l.launch_service_provider?.name ?? "SpaceX",
    missionType: l.mission?.type ?? null,
    orbit: l.mission?.orbit?.name ?? null,
    statusName: l.status?.name ?? l.status?.abbrev ?? null,
  };
}

async function assertOk(res: Response, label: string): Promise<void> {
  if (res.ok) return;

  const body = await res.text().catch(() => "");
  const retryAfter = res.headers.get("retry-after");

  throw new Error(
    `Launch Library ${label} responded ${res.status}${
      retryAfter ? ` (retry after ${retryAfter}s)` : ""
    }: ${body.slice(0, 200)}`
  );
}

const HISTORY_WINDOW = 20;

interface LaunchRecord {
  sampled: number;
  success: number;
  failure: number;
  unresolved: number;
  earliestUtc: string | null;
  latestUtc: string | null;
}

function buildRecord(launches: LL2Launch[]): LaunchRecord {
  let success = 0;
  let failure = 0;
  let unresolved = 0;

  for (const launch of launches) {
    const abbrev = launch.status?.abbrev;
    if (abbrev === "Success") success += 1;
    else if (abbrev === "Failure") failure += 1;
    else unresolved += 1;
  }

  const times = launches
    .map((launch) => launch.net)
    .filter((net): net is string => Boolean(net) && !Number.isNaN(Date.parse(net)))
    .sort();

  return {
    sampled: launches.length,
    success,
    failure,
    unresolved,
    earliestUtc: times[0] ?? null,
    latestUtc: times[times.length - 1] ?? null,
  };
}

export async function GET(request: Request) {
  const scopeAll = new URL(request.url).searchParams.get("scope") === "all";
  const cacheKey = `spacex:${scopeAll ? "all" : "spacex"}`;
  const cached = getCached<Record<string, unknown>>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const filterParam = scopeAll ? "" : "&lsp__id=121";
    const base = "https://ll.thespacedevs.com/2.2.0/launch";
    const [prevRes, upRes] = await Promise.all([
      fetch(
        `${base}/previous/?limit=${scopeAll ? 12 : HISTORY_WINDOW}${filterParam}&mode=detailed`,
        withTimeout({ next: { revalidate: 3600 } })
      ),
      fetch(
        `${base}/upcoming/?limit=${scopeAll ? 10 : 6}${filterParam}&mode=detailed`,
        withTimeout({ next: { revalidate: 3600 } })
      ),
    ]);

    await assertOk(prevRes, "previous");
    await assertOk(upRes, "upcoming");

    const prev = await prevRes.json();
    const up = await upRes.json();

    const previous: LL2Launch[] = prev.results ?? [];
    const latest: MappedLaunch | null = previous[0]
      ? mapLaunch(previous[0], false)
      : null;
    const upcoming: MappedLaunch[] = (up.results ?? []).map((l: LL2Launch) =>
      mapLaunch(l, true)
    );

    const payload = {
      latest,
      previous: previous.map((l) => mapLaunch(l, false)),
      upcoming,
      record: buildRecord(previous),
    };
    setCached(cacheKey, payload, CACHE_TTL_MS);

    return NextResponse.json(payload);
  } catch (error) {
    const stale = getStale<Record<string, unknown>>(cacheKey);
    if (stale) {
      return NextResponse.json(stale);
    }
    console.error("SpaceX API error:", error);
    return NextResponse.json(
      { error: upstreamError("Launch Library 2", error) },
      { status: 502 }
    );
  }
}
