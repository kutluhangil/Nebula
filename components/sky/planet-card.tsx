"use client";

import { Orbit } from "lucide-react";
import { PLANETS, pickForDay } from "@/lib/sky-data";
import { useNow } from "@/hooks/use-now";
import { SkyCard } from "@/components/sky/sky-card";
import { useLocale } from "@/lib/i18n";

const PLANET_NAME_TR: Record<string, string> = {
  Mercury: "Merkür",
  Venus: "Venüs",
  Earth: "Dünya",
  Mars: "Mars",
  Jupiter: "Jüpiter",
  Saturn: "Satürn",
  Uranus: "Uranüs",
  Neptune: "Neptün",
};

/** Years read better than five-digit day counts past Mars. */
function orbitalPeriod(days: number, locale: "en" | "tr"): string {
  const numberLocale = locale === "tr" ? "tr-TR" : "en-US";
  if (days < 1000) {
    return locale === "tr"
      ? `${days.toLocaleString(numberLocale)} Dünya günü`
      : `${days.toLocaleString(numberLocale)} Earth days`;
  }
  const years = (days / 365.25).toFixed(1);
  return locale === "tr" ? `${years} Dünya yılı` : `${years} Earth years`;
}

/** A solar day past Mercury runs to thousands of hours. */
function dayLength(hours: number, locale: "en" | "tr"): string {
  if (hours < 100) {
    return locale === "tr" ? `${hours.toFixed(1)} sa` : `${hours.toFixed(1)} h`;
  }
  const earthDays = (hours / 24).toFixed(1);
  return locale === "tr"
    ? `${earthDays} Dünya günü`
    : `${earthDays} Earth days`;
}

export function PlanetCard() {
  const { locale, t } = useLocale();
  const now = useNow();
  const planet = now === null ? null : pickForDay(PLANETS, new Date(now));
  const numberLocale = locale === "tr" ? "tr-TR" : "en-US";

  return (
    <SkyCard
      title={locale === "tr" ? t.sky.cardTitles.planet : "Planet of the Day"}
      icon={Orbit}
      kind="curated"
      source={
        locale === "tr"
          ? "NASA Gezegen Bilgi Formu (nssdc.gsfc.nasa.gov), uydu sayıları 2025 itibarıyla"
          : planet?.source ?? PLANETS[0].source
      }
    >
      {planet === null ? (
        <div className="h-52 skeleton rounded-[var(--r-md)]" aria-busy="true" />
      ) : (
        <div className="flex flex-col gap-6">
          <div>
            <div className="display-3 text-[var(--text)]">
              {locale === "tr"
                ? PLANET_NAME_TR[planet.name] ?? planet.name
                : planet.name}
            </div>
            <div className="text-[var(--text-dim)] text-sm mt-1 tabular">
              {locale === "tr"
                ? `Güneş'ten ${planet.distanceFromSunMillionKm.toLocaleString(numberLocale)} milyon km uzakta`
                : `${planet.distanceFromSunMillionKm.toLocaleString(numberLocale)} million km from the Sun`}
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3">
            <Cell
              label={locale === "tr" ? "Çap" : "Diameter"}
              value={`${planet.diameterKm.toLocaleString(numberLocale)} km`}
            />
            <Cell
              label={locale === "tr" ? "Gün" : "Day"}
              value={dayLength(planet.dayLengthHours, locale)}
            />
            <Cell
              label={locale === "tr" ? "Yıl" : "Year"}
              value={orbitalPeriod(planet.yearLengthDays, locale)}
            />
            <Cell
              label={locale === "tr" ? "Ort. sıcaklık" : "Mean temp"}
              value={`${planet.meanTemperatureC} °C`}
            />
            <Cell
              label={locale === "tr" ? "Kütle" : "Mass"}
              value={`${(planet.massKg / 1e24).toLocaleString(numberLocale)} × 10²⁴ kg`}
            />
            <Cell
              label={locale === "tr" ? "Uydular" : "Moons"}
              value={planet.moons.toLocaleString(numberLocale)}
            />
          </dl>
        </div>
      )}
    </SkyCard>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="inset-well px-3.5 py-3">
      <dt className="eyebrow">{label}</dt>
      <dd className="text-[var(--text)] text-sm font-mono mt-1.5 tabular">
        {value}
      </dd>
    </div>
  );
}
