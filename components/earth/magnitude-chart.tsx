"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  MAGNITUDE_BANDS,
  magnitudeColor,
  axisTick,
  axisLineProps,
  gridProps,
  cursorFill,
  axisLabel,
  ChartFrame,
  TooltipShell,
} from "@/lib/dataviz";
import { useLocale } from "@/lib/i18n";

interface Quake {
  properties: { mag: number };
}

function TooltipBox({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: { band: string } }>;
  label?: string;
}) {
  const { locale } = useLocale();
  if (!active || !payload?.length) return null;
  return (
    <TooltipShell>
      <div className="font-mono text-xs text-[var(--text-dim)]">
        M{label}–{(Number(label) + 0.5).toFixed(1)} · {payload[0].payload.band}
      </div>
      <div className="tabular font-mono text-lg text-[var(--text)]">
        {payload[0].value}
        <span className="text-[var(--text-faint)] text-xs ml-1">
          {locale === "tr" ? "olay" : "events"}
        </span>
      </div>
    </TooltipShell>
  );
}

const BAND_LABELS_TR: Record<string, string> = {
  Minor: "Hafif",
  Moderate: "Orta",
  Strong: "Güçlü",
  Major: "Büyük",
};

/** The band a magnitude falls in, for the tooltip's written label. */
function bandLabel(mag: number, locale: "en" | "tr"): string {
  const band = MAGNITUDE_BANDS.find((b) => mag >= b.min && mag < b.max);
  const en = band?.label ?? MAGNITUDE_BANDS[MAGNITUDE_BANDS.length - 1].label;
  return locale === "tr" ? BAND_LABELS_TR[en] ?? en : en;
}

const BIN_WIDTH = 0.5;

export function MagnitudeChart({
  earthquakes,
  isLoading = false,
  isError = false,
}: {
  earthquakes: Quake[];
  isLoading?: boolean;
  isError?: boolean;
}) {
  const { t, locale } = useLocale();
  const data = useMemo(() => {
    const mags = earthquakes.map((q) => q.properties.mag).filter(Number.isFinite);
    if (mags.length === 0) return [];

    const start = Math.floor(Math.min(...mags) / BIN_WIDTH) * BIN_WIDTH;
    const end = Math.floor(Math.max(...mags) / BIN_WIDTH) * BIN_WIDTH;
    const bins: { key: string; band: string; color: string; count: number }[] = [];

    for (let edge = start; edge <= end + 1e-9; edge += BIN_WIDTH) {
      const lower = Number(edge.toFixed(1));
      bins.push({
        key: lower.toFixed(1),
        band: bandLabel(lower, locale),
        color: magnitudeColor(lower),
        count: mags.filter((m) => m >= lower && m < lower + BIN_WIDTH).length,
      });
    }
    return bins;
  }, [earthquakes, locale]);

  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <ChartFrame
      eyebrow={t.earth.magDist}
      caption={isLoading || isError ? "—" : `${total} ${t.earth.magCaption}`}
    >
      {isLoading ? (
        <div className="h-52 w-full rounded-xl skeleton" aria-busy="true" />
      ) : isError ? (
        <div className="h-52 w-full flex items-center justify-center text-xs font-mono text-[var(--text-faint)] text-center px-4">
          {t.dashboard.earthquakes.unavailable}
        </div>
      ) : data.length === 0 ? (
        <div className="h-52 w-full flex items-center justify-center text-xs font-mono text-[var(--text-faint)] text-center px-4">
          {locale === "tr"
            ? "Seçili filtreler için deprem verisi yok."
            : "No earthquakes match the active filters."}
        </div>
      ) : (
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 4, bottom: 16, left: -12 }}>
              <CartesianGrid {...gridProps} />
              <XAxis
                dataKey="key"
                tick={axisTick}
                axisLine={axisLineProps}
                tickLine={false}
                interval="preserveStartEnd"
                label={{
                  value: locale === "tr" ? "BÜYÜKLÜK" : "MAGNITUDE",
                  position: "insideBottom",
                  offset: -2,
                  style: axisLabel,
                }}
              />
              <YAxis
                allowDecimals={false}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip cursor={cursorFill} content={<TooltipBox />} />
              <Bar
                dataKey="count"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
                maxBarSize={64}
              >
                {data.map((d) => (
                  <Cell key={d.key} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartFrame>
  );
}
