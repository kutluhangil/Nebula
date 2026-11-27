"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  magnitudeColor,
  axisTick,
  axisLineProps,
  gridProps,
  axisLabel,
  ChartFrame,
  TooltipShell,
} from "@/lib/dataviz";
import { useLocale } from "@/lib/i18n";

interface Quake {
  properties: { mag: number; place: string };
  geometry: { coordinates: [number, number, number] };
}

interface Point {
  depth: number;
  mag: number;
  place: string;
  color: string;
}

function TooltipBox({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: Point }>;
}) {
  const { locale } = useLocale();
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <TooltipShell>
      <div className="text-xs text-[var(--text-dim)] max-w-[200px] truncate">
        {p.place}
      </div>
      <div className="tabular font-mono text-sm text-[var(--text)] mt-0.5">
        M{p.mag.toFixed(1)}
        <span className="text-[var(--text-faint)] mx-1.5">·</span>
        {p.depth.toFixed(0)} km {locale === "tr" ? "derinlik" : "deep"}
      </div>
    </TooltipShell>
  );
}

/**
 * Depth × magnitude scatter — every recorded M4.0+ event this week, showing
 * how deep it struck against how strong it was. Points carry the shared
 * severity colour so they map onto the same scale as the bars and the seismic
 * map. This plots the events we have, not a rate, so it is unaffected by the
 * feed's 100-event cap.
 */
export function DepthChart({
  earthquakes,
  isLoading = false,
  isError = false,
}: {
  earthquakes: Quake[];
  isLoading?: boolean;
  isError?: boolean;
}) {
  const { t, locale } = useLocale();
  const data = useMemo<Point[]>(
    () =>
      earthquakes
        .filter((q) => Number.isFinite(q.geometry?.coordinates?.[2]))
        .map((q) => ({
          depth: q.geometry.coordinates[2],
          mag: q.properties.mag,
          place: q.properties.place,
          color: magnitudeColor(q.properties.mag),
        })),
    [earthquakes]
  );

  return (
    <ChartFrame
      eyebrow={t.earth.depthScatter}
      caption={isLoading || isError ? "—" : `${data.length} ${t.earth.depthCaption}`}
    >
      {isLoading ? (
        <div className="h-56 w-full rounded-xl skeleton" aria-busy="true" />
      ) : isError ? (
        <div className="h-56 w-full flex items-center justify-center text-xs font-mono text-[var(--text-faint)] text-center px-4">
          {t.dashboard.earthquakes.unavailable}
        </div>
      ) : data.length === 0 ? (
        <div className="h-56 w-full flex items-center justify-center text-xs font-mono text-[var(--text-faint)] text-center px-4">
          {locale === "tr"
            ? "Seçili filtreler için deprem verisi yok."
            : "No earthquakes match the active filters."}
        </div>
      ) : (
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 8, right: 8, bottom: 16, left: -12 }}>
              <CartesianGrid {...gridProps} vertical />
              <XAxis
                type="number"
                dataKey="depth"
                name={locale === "tr" ? "Derinlik" : "Depth"}
                unit="km"
                tick={axisTick}
                axisLine={axisLineProps}
                tickLine={false}
                label={{
                  value: locale === "tr" ? "DERİNLİK (KM)" : "DEPTH (KM)",
                  position: "insideBottom",
                  offset: -2,
                  style: axisLabel,
                }}
              />
              <YAxis
                type="number"
                dataKey="mag"
                name={locale === "tr" ? "Büyüklük" : "Magnitude"}
                // The page filters by threshold, so a fixed floor of 4 left an
                // empty band under every M5+ view. Follow the data instead.
                domain={["dataMin - 0.2", "dataMax + 0.2"]}
                allowDecimals={false}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <ZAxis range={[36, 36]} />
              <Tooltip
                cursor={{ stroke: "var(--border-strong)", strokeDasharray: "3 3" }}
                content={<TooltipBox />}
              />
              <Scatter
                data={data}
                isAnimationActive={false}
                fillOpacity={0.85}
                stroke="var(--surface-1)"
                strokeWidth={2}
              >
                {data.map((p, i) => (
                  <Cell key={i} fill={p.color} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
    </ChartFrame>
  );
}
