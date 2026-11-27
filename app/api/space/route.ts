import { NextResponse } from "next/server";
import { withTimeout, upstreamError } from "@/lib/upstream";
import { getCached, getStale, setCached } from "@/lib/server-cache";

// Near-Earth objects from NASA NEO, with key-free fallback to NASA JPL's SBDB
// Close Approach Data (CAD) API when DEMO_KEY hits rate limits (429).

interface Asteroid {
  id: string;
  name: string;
  is_potentially_hazardous_asteroid: boolean;
  estimated_diameter: {
    kilometers: {
      estimated_diameter_min: number;
      estimated_diameter_max: number;
    };
  };
  close_approach_data: {
    relative_velocity: { kilometers_per_hour: string };
    miss_distance: { kilometers: string };
    close_approach_date: string;
  }[];
}

const AU_TO_KM = 149_597_870.7;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

/** Estimates asteroid diameter range (km) from absolute magnitude H assuming albedo 0.05..0.25. */
function diameterFromH(h: number): { minKm: number; maxKm: number } {
  const factor = Math.pow(10, -0.2 * h);
  return {
    minKm: (1329 / Math.sqrt(0.25)) * factor,
    maxKm: (1329 / Math.sqrt(0.05)) * factor,
  };
}

async function fetchJplCadFallback(today: string): Promise<Asteroid[] | null> {
  const endDate = new Date(Date.now() + 7 * 86_400_000).toISOString().split("T")[0];
  const res = await fetch(
    `https://ssd-api.jpl.nasa.gov/cad.api?date-min=${today}&date-max=${endDate}&nea=true&fullname=true&limit=25`,
    withTimeout({ next: { revalidate: 3600 } })
  );
  if (!res.ok) return null;

  const json = (await res.json()) as {
    fields?: string[];
    data?: (string | null)[][];
  };
  const fields = json.fields ?? [];
  const rows = json.data ?? [];
  if (!rows.length) return null;

  const idx = (name: string) => fields.indexOf(name);
  const iDes = idx("des");
  const iFull = idx("fullname");
  const iCd = idx("cd");
  const iDist = idx("dist");
  const iVrel = idx("v_rel");
  const iH = idx("h");

  return rows.map((row, n) => {
    const des = row[iDes] ?? `NEO-${n + 1}`;
    const fullname = (iFull >= 0 && row[iFull]) || des;
    const distAu = parseFloat(row[iDist] ?? "0.05") || 0.05;
    const vRelKms = parseFloat(row[iVrel] ?? "12") || 12;
    const hVal = parseFloat(row[iH] ?? "24");
    const { minKm, maxKm } = Number.isFinite(hVal)
      ? diameterFromH(hVal)
      : { minKm: 0.03, maxKm: 0.08 };
    const isHazardous = Number.isFinite(hVal) && hVal <= 22.0 && distAu <= 0.05;
    const cd = (row[iCd] ?? today).split(" ")[0];

    return {
      id: des.replace(/\s+/g, "-"),
      name: fullname.trim(),
      is_potentially_hazardous_asteroid: isHazardous,
      estimated_diameter: {
        kilometers: {
          estimated_diameter_min: minKm,
          estimated_diameter_max: maxKm,
        },
      },
      close_approach_data: [
        {
          relative_velocity: {
            kilometers_per_hour: (vRelKms * 3600).toFixed(2),
          },
          miss_distance: {
            kilometers: (distAu * AU_TO_KM).toFixed(2),
          },
          close_approach_date: cd,
        },
      ],
    };
  });
}

function sortAndTrim(asteroids: Asteroid[]) {
  return [...asteroids]
    .sort((a, b) => {
      const hazard =
        Number(b.is_potentially_hazardous_asteroid) -
        Number(a.is_potentially_hazardous_asteroid);
      if (hazard !== 0) return hazard;
      return (
        b.estimated_diameter.kilometers.estimated_diameter_max -
        a.estimated_diameter.kilometers.estimated_diameter_max
      );
    })
    .slice(0, 10);
}

export async function GET() {
  const today = new Date().toISOString().split("T")[0];
  const cacheKey = `space-neo:${today}`;
  const cached = getCached<{ asteroids: Asteroid[]; source?: string }>(cacheKey);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const apiKey = process.env.NASA_API_KEY || "DEMO_KEY";

    const res = await fetch(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${apiKey}`,
      withTimeout({ next: { revalidate: 3600 } })
    );

    if (res.ok) {
      const neoData = await res.json();
      const asteroids = Object.values(
        neoData.near_earth_objects || {}
      ).flat() as Asteroid[];

      const payload = {
        asteroids: sortAndTrim(asteroids),
        source: "NASA NeoWs",
      };
      setCached(cacheKey, payload, CACHE_TTL_MS);
      return NextResponse.json(payload);
    }

    const stale = getStale<{ asteroids: Asteroid[]; source?: string }>(cacheKey);
    if (stale) {
      return NextResponse.json(stale);
    }

    const jplAsteroids = await fetchJplCadFallback(today).catch(() => null);
    if (jplAsteroids?.length) {
      const payload = {
        asteroids: sortAndTrim(jplAsteroids),
        source: "NASA/JPL SBDB Close Approach API",
      };
      setCached(cacheKey, payload, 30 * 60 * 1000);
      return NextResponse.json(payload);
    }

    const body = await res.text().catch(() => "");
    throw new Error(
      `NASA NEO responded ${res.status} using ${
        process.env.NASA_API_KEY ? "the configured NASA_API_KEY" : "DEMO_KEY"
      }: ${body.slice(0, 200)}`
    );
  } catch (error) {
    console.error("Space data API error:", error);
    return NextResponse.json(
      {
        error: upstreamError("NASA NEO", error),
      },
      { status: 502 }
    );
  }
}
