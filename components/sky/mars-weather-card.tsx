"use client";

import { useQuery } from "@tanstack/react-query";
import { Thermometer } from "lucide-react";
import { format, type Locale as DateFnsLocale } from "date-fns";
import { fetchJson } from "@/lib/api-client";
import { FeedError } from "@/components/ui/feed-state";
import { SkyCard } from "@/components/sky/sky-card";
import { useLocale } from "@/lib/i18n";

interface Range {
  average: number;
  min: number;
  max: number;
}

interface MarsWeather {
  sol: number | null;
  firstUtc: string | null;
  lastUtc: string | null;
  season: string | null;
  northernSeason: string | null;
  temperatureC: Range | null;
  pressurePa: Range | null;
  windSpeedMs: Range | null;
  archival: true;
  missionEndedOn: string | null;
  source: string;
}

const SEASON_TR: Record<string, string> = {
  winter: "Kış",
  spring: "İlkbahar",
  summer: "Yaz",
  autumn: "Sonbahar",
  fall: "Sonbahar",
};

function utcDay(
  value: string | null,
  dateLocale: DateFnsLocale
): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? null
    : format(parsed, "d MMMM yyyy", { locale: dateLocale });
}

export function MarsWeatherCard() {
  const { locale, t, dateLocale } = useLocale();

  const { data, isLoading, isError, error, refetch, isFetching } =
    useQuery<MarsWeather>({
      queryKey: ["mars"],
      queryFn: () => fetchJson("/api/mars"),
      // The archive does not change; there is nothing to poll for.
      staleTime: Infinity,
    });

  const measuredOn = utcDay(data?.firstUtc ?? null, dateLocale);
  const missionEndFormatted = utcDay(data?.missionEndedOn ?? null, dateLocale);

  const sourceText = data
    ? locale === "tr"
      ? `${data.source}. İniş aracı sessizleşti${
          missionEndFormatted
            ? ` ve görev ${missionEndFormatted} tarihinde sona erdi`
            : ""
        }; bu akış o zamandan beri aynı son pencereyi sunuyor.`
      : `${data.source}. The lander fell silent${
          missionEndFormatted
            ? ` and the mission ended on ${missionEndFormatted}`
            : " and the mission ended"
        }; this feed has served the same final window ever since.`
    : locale === "tr"
      ? "NASA InSight iniş aracı, Elysium Planitia — görev Aralık 2022'de sona erdi"
      : "NASA InSight lander, Elysium Planitia — mission ended December 2022";

  const numberLocale = locale === "tr" ? "tr-TR" : "en-US";
  const seasonLabel = data?.northernSeason
    ? locale === "tr"
      ? SEASON_TR[data.northernSeason.toLowerCase()] ?? data.northernSeason
      : data.northernSeason
    : null;

  return (
    <SkyCard
      title={locale === "tr" ? t.sky.cardTitles.marsWeather : "Mars Weather"}
      icon={Thermometer}
      kind="archive"
      source={sourceText}
    >
      {isLoading ? (
        <div className="h-52 skeleton rounded-[var(--r-md)]" aria-busy="true" />
      ) : isError || !data ? (
        <FeedError
          title={t.sky.marsWeatherUnavailable}
          error={error}
          icon={Thermometer}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : (
        <div className="flex flex-col gap-6">
          {/* The reading is years old. The headline says which sol and which
              date before it says any number, so it cannot be mistaken for the
              weather on Mars today. */}
          <div>
            <div className="eyebrow">
              {data.sol != null
                ? `Sol ${data.sol.toLocaleString(numberLocale)}`
                : "Sol —"}
              {measuredOn ? ` · ${measuredOn}` : ""}
            </div>
            {data.temperatureC &&
              Number.isFinite(data.temperatureC.average) && (
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="display-2 text-[var(--text)] tabular">
                    {data.temperatureC.average.toFixed(1)}
                  </span>
                  <span className="text-[var(--text-dim)] text-sm">
                    {locale === "tr" ? "°C ortalama" : "°C average"}
                  </span>
                </div>
              )}
          </div>

          <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {data.temperatureC &&
              Number.isFinite(data.temperatureC.min) &&
              Number.isFinite(data.temperatureC.max) && (
                <Cell
                  label={locale === "tr" ? "Sıcaklık" : "Temperature"}
                  value={
                    locale === "tr"
                      ? `${data.temperatureC.min.toFixed(1)} ile ${data.temperatureC.max.toFixed(1)} °C`
                      : `${data.temperatureC.min.toFixed(1)} to ${data.temperatureC.max.toFixed(1)} °C`
                  }
                />
              )}
            {data.pressurePa && Number.isFinite(data.pressurePa.average) && (
              <Cell
                label={locale === "tr" ? "Basınç" : "Pressure"}
                value={`${data.pressurePa.average.toFixed(0)} Pa`}
              />
            )}
            {data.windSpeedMs && Number.isFinite(data.windSpeedMs.average) && (
              <Cell
                label={locale === "tr" ? "Rüzgar" : "Wind"}
                value={`${data.windSpeedMs.average.toFixed(1)} m/s`}
              />
            )}
            {seasonLabel && (
              <Cell
                label={locale === "tr" ? "Kuzey mevsimi" : "Northern season"}
                value={seasonLabel}
                capitalize
              />
            )}
          </dl>
        </div>
      )}
    </SkyCard>
  );
}

/**
 * `capitalize` is opt-in: applied to the whole grid it rewrote units and
 * connectives, turning "-95.4 to -4.4 °C" into "To" and "m/s" into "M/S".
 */
function Cell({
  label,
  value,
  capitalize = false,
}: {
  label: string;
  value: string;
  capitalize?: boolean;
}) {
  return (
    <div className="inset-well px-3.5 py-3">
      <dt className="eyebrow">{label}</dt>
      <dd
        className={`text-[var(--text)] text-sm font-mono mt-1.5 tabular ${
          capitalize ? "capitalize" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
