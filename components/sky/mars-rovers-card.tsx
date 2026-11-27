"use client";

import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Thermometer,
  Camera,
  ImageOff,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { format, type Locale as DateFnsLocale } from "date-fns";
import { fetchJson } from "@/lib/api-client";
import { FeedError, FeedSkeleton } from "@/components/ui/feed-state";
import { useLocale } from "@/lib/i18n";

interface CuriosityPayload {
  sol: number | null;
  terrestrialDate: string | null;
  minTempC: number | null;
  maxTempC: number | null;
  pressurePa: number | null;
  atmoOpacity: string | null;
  uvIndex: string | null;
  sunrise: string | null;
  sunset: string | null;
  source: string;
}

interface PerseverancePhoto {
  sol: number | null;
  dateTakenUtc: string | null;
  instrument: string;
  title: string;
  imageUrl: string;
}

interface MarsRoversPayload {
  curiosity?: CuriosityPayload | null;
  perseverancePhotos?: PerseverancePhoto[];
}

const OPACITY_TR: Record<string, string> = {
  Sunny: "Güneşli",
  Cloudy: "Bulutlu",
  Dusty: "Tozlu",
  Windy: "Rüzgarlı",
};

const UV_TR: Record<string, string> = {
  Low: "Düşük",
  Moderate: "Orta",
  High: "Yüksek",
  Very_High: "Çok Yüksek",
  "Very High": "Çok Yüksek",
};

function formatDateLabel(
  value: string | null,
  dateLocale: DateFnsLocale
): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return format(parsed, "d MMM yyyy", { locale: dateLocale });
}

/** Live surface dispatches from Curiosity REMS and Perseverance raw cameras. */
export function MarsRoversCard() {
  const { locale, t, dateLocale } = useLocale();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useQuery<MarsRoversPayload>({
      queryKey: ["mars-rovers"],
      queryFn: () => fetchJson<MarsRoversPayload>("/api/mars?mode=rovers"),
      staleTime: 1000 * 60 * 30,
    });

  const allPhotos = (data?.perseverancePhotos ?? []).filter((p) =>
    Boolean(p.imageUrl)
  );
  const loadedPhotos = allPhotos.filter((p) => !failedImages[p.imageUrl]);

  const closeLightbox = useCallback(() => setActivePhotoIndex(null), []);

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowRight" && loadedPhotos.length > 1) {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev + 1) % loadedPhotos.length
        );
      } else if (event.key === "ArrowLeft" && loadedPhotos.length > 1) {
        setActivePhotoIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + loadedPhotos.length) % loadedPhotos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhotoIndex, loadedPhotos.length, closeLightbox]);

  if (isLoading) {
    return (
      <section
        aria-label={t.sky.marsLiveTitle}
        className="glass-card rounded-2xl p-6 space-y-5"
      >
        <FeedSkeleton rows={5} />
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section
        aria-label={t.sky.marsLiveTitle}
        className="glass-card rounded-2xl p-6 space-y-5"
      >
        <FeedError
          title={t.sky.marsRoversUnavailable}
          error={error}
          icon={Thermometer}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      </section>
    );
  }

  const curiosity = data.curiosity ?? null;
  const opacityDisplay = curiosity?.atmoOpacity
    ? locale === "tr"
      ? OPACITY_TR[curiosity.atmoOpacity] ?? curiosity.atmoOpacity
      : curiosity.atmoOpacity
    : "—";
  const uvDisplay = curiosity?.uvIndex
    ? locale === "tr"
      ? UV_TR[curiosity.uvIndex] ?? curiosity.uvIndex.replace(/_/g, " ")
      : curiosity.uvIndex.replace(/_/g, " ")
    : "—";
  const curiosityDate = curiosity
    ? formatDateLabel(curiosity.terrestrialDate, dateLocale)
    : null;

  const activePhoto =
    activePhotoIndex !== null ? loadedPhotos[activePhotoIndex] ?? null : null;

  return (
    <>
      <section
        aria-label={t.sky.marsLiveTitle}
        className="glass-card rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-3">
          <div>
            <span className="eyebrow text-[var(--accent-green)]">
              {t.sky.kinds.live}
            </span>
            <h3 className="font-serif text-2xl font-normal tracking-tight text-[var(--text)] mt-1">
              {t.sky.marsLiveTitle}
            </h3>
          </div>
          <span className="eyebrow-pill shrink-0">
            <Thermometer
              className="h-3 w-3 text-[var(--accent)]"
              aria-hidden="true"
            />
            NASA Mars 2020 · MSL
          </span>
        </div>

        {curiosity && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-dim)]">
              <span className="font-medium text-[var(--text)]">
                {t.sky.curiosityWeather}
              </span>
              <span className="font-mono text-[11px]">
                {curiosity.sol !== null ? `Sol ${curiosity.sol}` : ""}
                {curiosityDate
                  ? `${curiosity.sol !== null ? " · " : ""}${curiosityDate}`
                  : ""}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="inset-well rounded-lg px-3 py-2">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  {t.sky.highLow}
                </div>
                <div className="text-sm font-mono font-semibold text-[var(--text)] mt-0.5 tabular">
                  {curiosity.maxTempC !== null ? `${curiosity.maxTempC}°C` : "—"}{" "}
                  /{" "}
                  {curiosity.minTempC !== null ? `${curiosity.minTempC}°C` : "—"}
                </div>
              </div>
              <div className="inset-well rounded-lg px-3 py-2">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  {t.sky.pressure}
                </div>
                <div className="text-sm font-mono font-semibold text-[var(--text)] mt-0.5 tabular">
                  {curiosity.pressurePa !== null
                    ? `${curiosity.pressurePa} Pa`
                    : "—"}
                </div>
              </div>
              <div className="inset-well rounded-lg px-3 py-2">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  {t.sky.opacity}
                </div>
                <div className="text-sm font-mono font-semibold text-[var(--text)] mt-0.5">
                  {opacityDisplay}
                </div>
              </div>
              <div className="inset-well rounded-lg px-3 py-2">
                <div className="text-[10px] font-mono uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  {t.sky.uvDaylight}
                </div>
                <div className="text-sm font-mono font-semibold text-[var(--text)] mt-0.5 truncate tabular">
                  {uvDisplay}
                  {curiosity.sunrise && curiosity.sunset
                    ? ` · ${curiosity.sunrise}–${curiosity.sunset}`
                    : ""}
                </div>
              </div>
            </div>
          </div>
        )}

        {allPhotos.length > 0 && (
          <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[var(--text)] flex items-center gap-1.5">
                <Camera
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  aria-hidden="true"
                />
                {t.sky.perseveranceCam}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-faint)]">
                {t.sky.jezeroCrater}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {allPhotos.map((photo, idx) => {
                const failed = Boolean(failedImages[photo.imageUrl]);
                const loadedIdx = loadedPhotos.findIndex(
                  (p) => p.imageUrl === photo.imageUrl
                );

                return (
                  <figure
                    key={`${photo.imageUrl}-${idx}`}
                    className="rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface-2)] group"
                  >
                    {failed ? (
                      <div className="aspect-square flex flex-col items-center justify-center gap-1.5 p-3 text-center bg-[var(--surface-3)] text-[var(--text-faint)]">
                        <ImageOff className="h-5 w-5" aria-hidden="true" />
                        <span className="text-[10px] font-mono">
                          {locale === "tr"
                            ? "Kare yüklenemedi"
                            : "Frame unavailable"}
                        </span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setActivePhotoIndex(loadedIdx >= 0 ? loadedIdx : 0)
                        }
                        aria-label={
                          locale === "tr"
                            ? `${photo.title} karesini büyüt`
                            : `Expand ${photo.title}`
                        }
                        className="relative block w-full aspect-square overflow-hidden bg-[var(--surface-3)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          loading="lazy"
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [photo.imageUrl]: true,
                            }))
                          }
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute top-2 right-2 w-6 h-6 rounded-md bg-black/55 text-white/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <Maximize2 className="h-3 w-3" aria-hidden="true" />
                        </span>
                      </button>
                    )}
                    <figcaption className="px-2 py-1.5 text-[10px] font-mono text-[var(--text-dim)] truncate">
                      {photo.sol !== null ? `Sol ${photo.sol} · ` : ""}
                      {photo.instrument}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ backgroundColor: "var(--modal-scrim)" }}
          onClick={closeLightbox}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.title}
            className="relative max-w-4xl max-h-[90vh] w-full glass-card rounded-2xl p-3 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.title}
              className="rounded-xl object-contain max-h-[74vh] w-auto mx-auto"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="min-w-0">
                <p className="font-serif text-base text-[var(--text)] truncate">
                  {activePhoto.title}
                </p>
                <p className="font-mono text-xs text-[var(--text-faint)] mt-0.5">
                  {activePhoto.sol !== null ? `Sol ${activePhoto.sol} · ` : ""}
                  {activePhoto.instrument}
                  {activePhoto.dateTakenUtc
                    ? ` · ${
                        formatDateLabel(activePhoto.dateTakenUtc, dateLocale) ??
                        activePhoto.dateTakenUtc
                      }`
                    : ""}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {loadedPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev - 1 + loadedPhotos.length) %
                              loadedPhotos.length
                        )
                      }
                      aria-label={
                        locale === "tr" ? "Önceki kare" : "Previous frame"
                      }
                      className="w-8 h-8 rounded-lg bezel text-[var(--text-dim)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActivePhotoIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % loadedPhotos.length
                        )
                      }
                      aria-label={
                        locale === "tr" ? "Sonraki kare" : "Next frame"
                      }
                      className="w-8 h-8 rounded-lg bezel text-[var(--text-dim)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}
                <a
                  href={activePhoto.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-dim)] text-xs font-medium hover:text-[var(--text)] transition-colors"
                >
                  {locale === "tr" ? "Ham Görsel" : "Raw"}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={closeLightbox}
              className="absolute top-5 right-5 w-8 h-8 rounded-lg bezel text-[var(--text-dim)] hover:text-[var(--text)] flex items-center justify-center cursor-pointer"
              aria-label={t.common.closeFullscreen}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
