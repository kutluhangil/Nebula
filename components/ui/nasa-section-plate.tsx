"use client";

import type { ReactNode } from "react";

export type NasaPlateVariant =
  | "apod"
  | "orbit"
  | "solar"
  | "seismic"
  | "mars-live"
  | "mars-archive"
  | "lunar"
  | "constellations"
  | "good-to-know"
  | "launches"
  | "timeline"
  | "news"
  | "favorites"
  | "briefing"
  | "weather";

const PLATE_META: Record<
  NasaPlateVariant,
  { fig: string; code: string; accent: string }
> = {
  apod: { fig: "FIG. A-01", code: "DEEP FIELD · OPTICS", accent: "#e05640" },
  orbit: { fig: "FIG. B-02", code: "SGP4 · LEO EPHEMERIS", accent: "#639bff" },
  solar: { fig: "FIG. S-03", code: "SDO · CORONAL FLUX", accent: "#f59e0b" },
  seismic: { fig: "FIG. E-04", code: "USGS · LITHOSPHERE", accent: "#e05640" },
  "mars-live": { fig: "FIG. M-05", code: "MARS 2020 · MSL", accent: "#e05640" },
  "mars-archive": { fig: "FIG. M-06", code: "INSIGHT · ELYSIUM", accent: "#d97706" },
  lunar: { fig: "FIG. L-07", code: "EPHEMERIS · SYNODIC", accent: "#94a3b8" },
  constellations: { fig: "FIG. C-08", code: "CELESTIAL · ASTROLABE", accent: "#a855f7" },
  "good-to-know": { fig: "FIG. R-09", code: "MONOGRAPH · READING", accent: "#10b981" },
  launches: { fig: "FIG. V-10", code: "PAD · BALLISTIC ARC", accent: "#ff7a38" },
  timeline: { fig: "FIG. T-11", code: "CHRONO · EVENT AXIS", accent: "#e05640" },
  news: { fig: "FIG. N-12", code: "DSN · PRESS WIRE", accent: "#639bff" },
  favorites: { fig: "FIG. F-13", code: "VAULT · ARCHIVE", accent: "#f59e0b" },
  briefing: { fig: "FIG. D-00", code: "PLANET · TELEMETRY", accent: "#e05640" },
  weather: { fig: "FIG. W-14", code: "SKY · SEEING INDEX", accent: "#10b981" },
};

function PlateArtwork({
  variant,
  accent,
}: {
  variant: NasaPlateVariant;
  accent: string;
}) {
  switch (variant) {
    case "apod":
    case "constellations":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45">
            <circle cx="92" cy="32" r="24" strokeDasharray="2 2" />
            <circle cx="92" cy="32" r="14" />
            <ellipse cx="92" cy="32" rx="44" ry="12" transform="rotate(-14 92 32)" />
            <line x1="12" y1="32" x2="170" y2="32" opacity="0.35" />
            <line x1="92" y1="4" x2="92" y2="60" opacity="0.35" />
          </g>
          <g fill="none" stroke={accent} strokeWidth="1" opacity="0.9">
            <polyline points="36,44 62,22 92,32 118,16 146,28" />
            <circle cx="62" cy="22" r="2" fill={accent} />
            <circle cx="92" cy="32" r="2.5" fill={accent} />
            <circle cx="118" cy="16" r="2" fill={accent} />
            <circle cx="146" cy="28" r="1.5" fill={accent} />
          </g>
        </svg>
      );
    case "orbit":
    case "timeline":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45">
            <line x1="10" y1="32" x2="170" y2="32" />
            <path d="M18 32 Q54 8 90 32 T162 32" strokeDasharray="3 2" />
            <circle cx="90" cy="32" r="18" />
            <ellipse cx="90" cy="32" rx="48" ry="14" transform="rotate(11 90 32)" />
          </g>
          <g stroke={accent} fill="none" strokeWidth="1.1">
            <path d="M18 32 Q54 54 90 32 T162 32" />
            <circle cx="54" cy="43" r="2.4" fill={accent} />
            <circle cx="134" cy="22" r="2.4" fill={accent} />
          </g>
        </svg>
      );
    case "solar":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.4">
            <circle cx="90" cy="54" r="38" strokeDasharray="2 2" />
            <circle cx="90" cy="54" r="30" />
            <line x1="40" y1="54" x2="90" y2="12" />
            <line x1="140" y1="54" x2="90" y2="12" />
          </g>
          <g fill="none" stroke={accent} strokeWidth="1.1">
            <path d="M56 54 A34 34 0 0 1 124 54" />
            <path d="M72 24 C78 6 92 6 96 22" />
            <path d="M104 26 C112 10 124 16 118 32" />
            <circle cx="90" cy="14" r="1.8" fill={accent} />
          </g>
        </svg>
      );
    case "seismic":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.4">
            <circle cx="46" cy="32" r="22" strokeDasharray="2 2" />
            <circle cx="46" cy="32" r="13" />
            <line x1="12" y1="32" x2="170" y2="32" />
          </g>
          <polyline
            fill="none"
            stroke={accent}
            strokeWidth="1.1"
            points="12,32 58,32 66,24 72,42 79,10 86,54 93,18 100,44 107,28 114,34 168,32"
          />
          <circle cx="46" cy="32" r="2.5" fill={accent} />
        </svg>
      );
    case "mars-live":
    case "mars-archive":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45">
            <path d="M10 52 Q52 40 94 46 T170 42" />
            <path d="M18 58 Q74 48 164 56" opacity="0.5" />
            <circle cx="136" cy="20" r="10" strokeDasharray="2 2" />
          </g>
          <g fill="none" stroke={accent} strokeWidth="1.1">
            <rect x="66" y="29" width="26" height="12" rx="1.5" />
            <line x1="84" y1="29" x2="84" y2="14" />
            <rect x="79" y="10" width="11" height="5" rx="1" />
            <circle cx="69" cy="45" r="3" />
            <circle cx="79" cy="45" r="3" />
            <circle cx="90" cy="45" r="3" />
          </g>
        </svg>
      );
    case "launches":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45">
            <line x1="20" y1="54" x2="164" y2="54" />
            <rect x="34" y="18" width="10" height="36" />
            <line x1="34" y1="28" x2="44" y2="28" />
            <line x1="34" y1="38" x2="44" y2="38" />
            <line x1="34" y1="46" x2="44" y2="46" />
          </g>
          <g fill="none" stroke={accent} strokeWidth="1.1">
            <path d="M52 54 C62 24 102 12 158 14" strokeDasharray="3 2" />
            <polygon points="154,10 164,14 154,18" fill={accent} />
            <path d="M50 54 L50 22 L54 15 L58 22 L58 54" />
          </g>
        </svg>
      );
    case "lunar":
    case "weather":
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45">
            <circle cx="52" cy="32" r="18" />
            <circle cx="90" cy="32" r="18" strokeDasharray="2 2" />
            <circle cx="128" cy="32" r="18" />
            <line x1="16" y1="32" x2="164" y2="32" opacity="0.35" />
          </g>
          <path
            d="M90 14 A18 18 0 0 1 90 50 A10 18 0 0 0 90 14 Z"
            fill={accent}
            opacity="0.85"
          />
        </svg>
      );
    case "good-to-know":
    case "favorites":
    case "news":
    case "briefing":
    default:
      return (
        <svg viewBox="0 0 180 64" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.45">
            <rect x="26" y="10" width="54" height="44" rx="2" />
            <rect x="86" y="10" width="68" height="44" rx="2" />
            <line x1="34" y1="22" x2="72" y2="22" />
            <line x1="34" y1="30" x2="68" y2="30" />
            <line x1="34" y1="38" x2="62" y2="38" />
            <circle cx="120" cy="32" r="14" strokeDasharray="2 2" />
          </g>
          <g fill="none" stroke={accent} strokeWidth="1.05">
            <ellipse cx="120" cy="32" rx="22" ry="7" transform="rotate(-18 120 32)" />
            <circle cx="120" cy="32" r="4" fill={accent} />
          </g>
        </svg>
      );
  }
}

interface NasaSectionPlateProps {
  variant: NasaPlateVariant;
  title?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  compact?: boolean;
}

/**
 * NASA archival technical plate header strip. Renders a crisp vector line
 * engraving alongside section typography so every observatory header carries
 * consistent monograph instrumentation across light and dark themes.
 */
export function NasaSectionPlate({
  variant,
  title,
  subtitle,
  rightSlot,
  compact = false,
}: NasaSectionPlateProps) {
  const meta = PLATE_META[variant];

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 ${
        compact ? "px-3.5 py-2.5" : "px-4 py-3 md:px-5 md:py-3.5"
      } flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
    >
      <div className="flex items-center gap-4 min-w-0">
        {/* Engraved NASA sketch medallion */}
        <div className="relative w-28 sm:w-36 h-12 rounded-lg border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--text-dim)] overflow-hidden shrink-0 px-1.5 py-0.5">
          <PlateArtwork variant={variant} accent={meta.accent} />
          <span
            className="absolute bottom-1 left-1.5 font-mono text-[8px] tracking-[0.14em] uppercase opacity-75"
            style={{ color: meta.accent }}
          >
            {meta.fig}
          </span>
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.18em] uppercase text-[var(--text-faint)]">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: meta.accent }}
            />
            <span className="truncate">{meta.code}</span>
          </div>
          {title && (
            <h2 className="font-serif text-lg md:text-xl text-[var(--text)] leading-tight truncate mt-0.5">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-xs text-[var(--text-dim)] truncate mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {rightSlot && <div className="shrink-0 flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
}
