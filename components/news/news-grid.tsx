"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, Newspaper, Search, X } from "lucide-react";
import { NewsCard, SpaceflightArticle } from "./news-card";
import { useEffect, useMemo, useState } from "react";
import { useInView } from "react-intersection-observer";
import { fetchJson } from "@/lib/api-client";
import { FeedError } from "@/components/ui/feed-state";
import { NasaSectionPlate } from "@/components/ui/nasa-section-plate";
import { useLocale } from "@/lib/i18n";

interface NewsResponse {
  count: number;
  nextOffset: number | null;
  results: SpaceflightArticle[];
}

export function NewsGrid() {
  const { t, locale } = useLocale();
  const { ref, inView } = useInView();
  const [filterText, setFilterText] = useState("");

  const {
    data,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["space-news"],
    queryFn: ({ pageParam }) =>
      fetchJson<NewsResponse>(`/api/news?offset=${pageParam}`),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
  });

  useEffect(() => {
    if (inView && hasNextPage && !filterText.trim()) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage, filterText]);

  const totalLoaded = useMemo(
    () => data?.pages.reduce((sum, p) => sum + p.results.length, 0) ?? 0,
    [data]
  );

  const articles = useMemo(() => {
    const all = data?.pages.flatMap((p) => p.results) ?? [];
    const q = filterText.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.news_site.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q)
    );
  }, [data, filterText]);

  const countBadge =
    status === "success" ? (
      <span
        aria-live="polite"
        className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-1)] px-3 py-1 font-mono text-[11px] tracking-wider text-[var(--text-dim)]"
      >
        <span
          className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
          aria-hidden="true"
        />
        {filterText.trim()
          ? `${articles.length} / ${totalLoaded} ${
              locale === "tr" ? "eşleşme" : "matches"
            }`
          : `${totalLoaded} ${locale === "tr" ? "haber" : "dispatches"}`}
      </span>
    ) : undefined;

  return (
    <div className="space-y-6">
      <NasaSectionPlate
        variant="news"
        title={t.news.streamTitle}
        subtitle={t.news.poweredBy}
        compact
        rightSlot={countBadge}
      />

      {status === "pending" ? (
        <div className="flex w-full items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--text-faint)]" />
        </div>
      ) : status === "error" ? (
        <div className="glass-panel flex items-center justify-center">
          <FeedError
            title={t.news.unavailable}
            error={error}
            icon={Newspaper}
            onRetry={() => refetch()}
          />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Filter bar */}
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-faint)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t.news.filterPlaceholder}
              aria-label={t.news.filterPlaceholder}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-1)] py-2.5 pr-9 pl-10 text-sm text-[var(--text)] placeholder:text-[var(--text-faint)] transition-colors focus:border-[var(--accent)] focus:outline-none"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText("")}
                aria-label={t.common.close}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[var(--text-faint)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {articles.length === 0 && filterText.trim() ? (
            <div className="surface-card flex flex-col items-center px-6 py-16 text-center">
              <p className="text-sm text-[var(--text-dim)]">
                {locale === "tr"
                  ? "Filtreyle eşleşen haber bulunamadı."
                  : "No loaded dispatches match that filter."}
              </p>
              <button
                type="button"
                onClick={() => setFilterText("")}
                className="mt-4 cursor-pointer rounded-full border border-[var(--border)] bg-[var(--surface-1)] px-4 py-1.5 text-xs font-medium text-[var(--text-dim)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text)]"
              >
                {t.common.all}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article, j) => (
                <NewsCard key={article.id} article={article} index={j % 12} />
              ))}
            </div>
          )}

          <div ref={ref} className="flex items-center justify-center py-8">
            {isFetchingNextPage ? (
              <Loader2 className="h-5 w-5 animate-spin text-[var(--text-faint)]" />
            ) : filterText.trim() ? null : hasNextPage ? (
              <span className="font-mono text-sm text-[var(--text-faint)]">
                {t.news.scrollMore}
              </span>
            ) : (
              <span className="font-mono text-sm text-[var(--text-faint)]">
                {t.news.end}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
