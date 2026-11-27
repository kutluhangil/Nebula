"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { format, formatDistanceToNow } from "date-fns";
import { ExternalLink } from "lucide-react";
import { useLocale } from "@/lib/i18n";

export interface SpaceflightArticle {
  id: number;
  title: string;
  url: string;
  image_url: string;
  news_site: string;
  summary: string;
  published_at: string;
  updated_at: string;
  featured: boolean;
}

interface NewsCardProps {
  article: SpaceflightArticle;
  index: number;
}

function DeepSpaceReticlePlaceholder({ label }: { label: string }) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,var(--surface-hover)_0%,var(--surface-2)_75%)] text-[var(--text-faint)]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 120"
        className="h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeWidth="0.7" opacity="0.45">
          {/* Corner calibration brackets */}
          <path d="M18 28 V14 H32" />
          <path d="M222 28 V14 H208" />
          <path d="M18 92 V106 H32" />
          <path d="M222 92 V106 H208" />
          {/* Crosshair axes with center aperture gap */}
          <line x1="36" y1="60" x2="104" y2="60" />
          <line x1="136" y1="60" x2="204" y2="60" />
          <line x1="120" y1="12" x2="120" y2="44" />
          <line x1="120" y1="76" x2="120" y2="108" />
          {/* Concentric deep-space reticle rings */}
          <circle cx="120" cy="60" r="38" strokeDasharray="2 3" />
          <circle cx="120" cy="60" r="22" />
          <circle cx="120" cy="60" r="7" />
        </g>
        <ellipse
          cx="120"
          cy="60"
          rx="62"
          ry="16"
          transform="rotate(-14 120 60)"
          stroke="var(--accent)"
          strokeWidth="0.9"
          strokeDasharray="3 2"
          opacity="0.7"
        />
        <circle cx="120" cy="60" r="2.2" fill="var(--accent)" opacity="0.9" />
      </svg>
      <span className="absolute right-3 bottom-3 rounded border border-[var(--border)] bg-[var(--surface-1)]/85 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[var(--text-faint)] uppercase">
        {label}
      </span>
    </div>
  );
}

export function NewsCard({ article, index }: NewsCardProps) {
  const { t, locale, dateLocale } = useLocale();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const imageFailed = Boolean(article.image_url && failedUrl === article.image_url);

  const publishedDate = article.published_at ? new Date(article.published_at) : null;
  const hasValidDate =
    publishedDate !== null && !Number.isNaN(publishedDate.getTime());

  return (
    <motion.a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel group flex h-full min-w-0 flex-col overflow-hidden"
    >
      <div className="relative h-48 w-full shrink-0 overflow-hidden bg-[var(--surface-2)] md:h-56">
        {article.image_url && !imageFailed ? (
          <Image
            src={article.image_url}
            alt={article.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            unoptimized
            onError={() => setFailedUrl(article.image_url)}
          />
        ) : (
          <DeepSpaceReticlePlaceholder
            label={locale === "tr" ? "DSN // GÖRSEL YOK" : "DSN // NO OPTICAL FEED"}
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--surface-1)] via-transparent to-transparent" />

        <div className="absolute top-4 left-4 max-w-[calc(100%-2rem)]">
          <span className="inline-block max-w-full truncate rounded-full border border-[var(--border)] bg-[var(--surface-1)]/90 px-2.5 py-1 font-mono text-[10px] font-medium tracking-wider text-[var(--text)] uppercase backdrop-blur-md">
            {article.news_site}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="mb-3 line-clamp-3 break-words font-serif text-lg font-medium leading-snug text-[var(--text)] transition-colors group-hover:text-[var(--accent)] md:text-xl">
          {article.title}
        </h3>
        <p className="mb-4 line-clamp-3 flex-1 break-words text-sm font-light leading-relaxed text-[var(--text-dim)]">
          {article.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
          <span className="min-w-0 truncate font-mono text-xs tracking-wide text-[var(--text-faint)]">
            {hasValidDate ? (
              <time
                dateTime={publishedDate.toISOString()}
                title={format(publishedDate, "PPP p", { locale: dateLocale })}
              >
                {format(publishedDate, "d MMM yyyy", { locale: dateLocale })} ·{" "}
                {formatDistanceToNow(publishedDate, {
                  addSuffix: true,
                  locale: dateLocale,
                })}
              </time>
            ) : (
              article.published_at
            )}
          </span>
          <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-[var(--text-faint)] transition-colors group-hover:text-[var(--accent)]">
            {t.news.readArticle}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </motion.a>
  );
}
