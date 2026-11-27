"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Rocket,
  Calendar,
  MapPin,
  Orbit,
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  Globe,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useModal } from "@/hooks/use-modal";
import { useLocale } from "@/lib/i18n";
import { useNow } from "@/hooks/use-now";
import { Countdown } from "@/components/ui/countdown";
import { FavoriteButton } from "@/components/ui/favorite-button";

export interface LaunchItem {
  id: string;
  name: string;
  date_utc: string;
  success: boolean | null;
  details: string | null;
  links: {
    patch: { small: string | null; large: string | null };
    webcast?: string | null;
    article?: string | null;
    wiki?: string | null;
    agencyUrl?: string | null;
  };
  rocket: string;
  launchpad?: string;
  padLocation?: string | null;
  provider?: string;
  missionType?: string | null;
  orbit?: string | null;
  statusName?: string | null;
}

interface LaunchDetailModalProps {
  launch: LaunchItem | null;
  onClose: () => void;
}

export function LaunchDetailModal({ launch, onClose }: LaunchDetailModalProps) {
  const { t, dateLocale } = useLocale();
  const now = useNow();
  const modalRef = useModal(Boolean(launch), onClose);

  useEffect(() => {
    if (!launch) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [launch, onClose]);

  if (typeof document === "undefined") return null;

  const isFuture =
    launch !== null && now !== null && new Date(launch.date_utc).getTime() > now;

  const externalLinks = launch
    ? (
        [
          launch.links?.webcast
            ? { label: t.launches.watchLive, href: launch.links.webcast, primary: true }
            : null,
          launch.links?.article
            ? { label: t.launches.modal.missionBrief, href: launch.links.article, primary: false }
            : null,
          launch.links?.wiki
            ? { label: t.launches.modal.padWiki, href: launch.links.wiki, primary: false }
            : null,
        ] as Array<{ label: string; href: string; primary: boolean } | null>
      ).filter((x): x is { label: string; href: string; primary: boolean } => x !== null)
    : [];

  return createPortal(
    <AnimatePresence>
      {launch && (
        <motion.div
          key="launch-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="launch-modal-title"
            tabIndex={-1}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] shadow-2xl"
          >
            {/* Header band */}
            <div className="relative p-6 border-b border-[var(--border)] flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden">
                {launch.links?.patch?.large || launch.links?.patch?.small ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={launch.links.patch.large || launch.links.patch.small || ""}
                    alt={launch.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Rocket className="w-7 h-7 text-[var(--accent)]" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="eyebrow-pill">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isFuture
                          ? "bg-[var(--accent)]"
                          : launch.success
                          ? "bg-[var(--accent-green)]"
                          : "bg-[var(--text-faint)]"
                      }`}
                    />
                    {launch.statusName ||
                      (isFuture
                        ? t.launches.modal.upcomingBadge
                        : launch.success
                        ? t.launches.success
                        : launch.success === false
                        ? t.launches.failed
                        : t.launches.modal.pastBadge)}
                  </span>
                  {launch.provider && (
                    <span className="font-mono text-[11px] text-[var(--text-faint)]">
                      {launch.provider}
                    </span>
                  )}
                </div>

                <h2
                  id="launch-modal-title"
                  className="font-serif text-2xl leading-tight text-[var(--text)]"
                >
                  {launch.name}
                </h2>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <FavoriteButton
                  item={{
                    id: `spacex-${launch.id}`,
                    type: "spacex",
                    title: launch.name,
                    subtitle: format(new Date(launch.date_utc), "MMM d, yyyy", {
                      locale: dateLocale,
                    }),
                    imageUrl: launch.links?.patch?.small || undefined,
                    date: launch.date_utc,
                    data: launch,
                  }}
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.common.close}
                  className="w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Countdown when scheduled */}
              {isFuture && (
                <div className="inset-well rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-dim)]">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent)]" />
                    <span>
                      {formatDistanceToNow(new Date(launch.date_utc), {
                        addSuffix: true,
                        locale: dateLocale,
                      })}
                    </span>
                  </div>
                  <Countdown
                    targetDate={launch.date_utc}
                    labels={{
                      days: t.launches.days,
                      hrs: t.launches.hrs,
                      min: t.launches.min,
                      sec: t.launches.sec,
                      windowOpen: t.launches.windowOpen,
                    }}
                  />
                </div>
              )}

              {/* Metadata grid */}
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="inset-well rounded-xl px-3.5 py-3">
                  <dt className="eyebrow flex items-center gap-1.5">
                    <Rocket className="w-3 h-3 text-[var(--accent)]" />
                    {t.launches.modal.rocket}
                  </dt>
                  <dd className="text-sm font-mono text-[var(--text)] mt-1">
                    {launch.rocket}
                  </dd>
                </div>

                <div className="inset-well rounded-xl px-3.5 py-3">
                  <dt className="eyebrow flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-[var(--accent)]" />
                    {t.launches.modal.scheduledUtc}
                  </dt>
                  <dd className="text-sm font-mono text-[var(--text)] mt-1">
                    {format(new Date(launch.date_utc), "PPP · HH:mm", {
                      locale: dateLocale,
                    })}{" "}
                    UTC
                  </dd>
                </div>

                <div className="inset-well rounded-xl px-3.5 py-3">
                  <dt className="eyebrow flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-[var(--accent)]" />
                    {t.launches.modal.launchpad}
                  </dt>
                  <dd className="text-sm text-[var(--text)] mt-1">
                    {launch.launchpad || launch.padLocation || "—"}
                    {launch.launchpad && launch.padLocation ? (
                      <span className="block text-xs text-[var(--text-faint)] mt-0.5">
                        {launch.padLocation}
                      </span>
                    ) : null}
                  </dd>
                </div>

                <div className="inset-well rounded-xl px-3.5 py-3">
                  <dt className="eyebrow flex items-center gap-1.5">
                    <Orbit className="w-3 h-3 text-[var(--accent)]" />
                    {t.launches.modal.orbit}
                  </dt>
                  <dd className="text-sm text-[var(--text)] mt-1">
                    {[launch.orbit, launch.missionType].filter(Boolean).join(" · ") || "—"}
                  </dd>
                </div>
              </dl>

              {/* Description */}
              <div className="space-y-1.5">
                <div className="eyebrow">{t.launches.modal.detailsTitle}</div>
                <p className="text-sm leading-relaxed text-[var(--text-dim)]">
                  {launch.details || t.launches.modal.descriptionFallback}
                </p>
              </div>

              {/* Status + external links */}
              <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-faint)]">
                  {launch.success === true ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5 text-[var(--accent-green)]" />
                      <span>{t.launches.success}</span>
                    </>
                  ) : launch.success === false ? (
                    <>
                      <XCircle className="w-3.5 h-3.5 text-[var(--accent-red)]" />
                      <span>{t.launches.failed}</span>
                    </>
                  ) : (
                    <>
                      <Globe className="w-3.5 h-3.5 text-[var(--accent)]" />
                      <span>Launch Library 2</span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {externalLinks.length > 0 ? (
                    externalLinks.map((lnk) => (
                      <a
                        key={lnk.href}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          lnk.primary
                            ? "btn-primary !min-h-0 !px-3.5 !py-2 !text-xs"
                            : "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-mono text-[var(--text-dim)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
                        }
                      >
                        {lnk.label}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))
                  ) : (
                    <a
                      href={`https://thespacedevs.com/llapi`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-xs font-mono text-[var(--text-dim)] hover:text-[var(--text)] transition-colors"
                    >
                      Launch Library 2
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
