"use client";

import { motion } from "framer-motion";
import { Rocket, ArrowRight } from "lucide-react";
import Link from "next/link";
import { APODCard } from "@/components/dashboard/apod-card";
import { ISSTracker } from "@/components/dashboard/iss-tracker";
import { AsteroidCard } from "@/components/dashboard/asteroid-card";
import { SolarCard } from "@/components/dashboard/solar-card";
import { CrewCard } from "@/components/dashboard/crew-card";
import { MarsRoversCard } from "@/components/sky/mars-rovers-card";
import { EtchedBanner } from "@/components/ui/etched-banner";
import { NasaSectionPlate } from "@/components/ui/nasa-section-plate";
import { useLocale } from "@/lib/i18n";

export default function SpacePage() {
  const { t, locale } = useLocale();

  return (
    <div className="min-h-screen w-full pt-28 pb-24 px-4 md:px-8 lg:px-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <EtchedBanner
          preset="ember"
          eyebrow={t.common.liveMonitor}
          titlePre={t.space.titlePre}
          titleItalic={t.space.titleItalic}
          subtitle={t.space.subtitle}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            <section className="space-y-3">
              <NasaSectionPlate
                variant="apod"
                compact
                title={t.dashboard.sections.apod}
                subtitle={
                  locale === "tr"
                    ? "NASA Günlük Gökbilim Arşivi"
                    : "NASA Daily Imagery Archive"
                }
              />
              <APODCard />
            </section>
            <section className="space-y-3">
              <NasaSectionPlate
                variant="orbit"
                compact
                title={t.dashboard.sections.asteroids}
                subtitle="NASA NeoWs"
              />
              <AsteroidCard />
            </section>
            <section className="space-y-3">
              <NasaSectionPlate
                variant="mars-live"
                compact
                title={t.sky.marsLiveTitle}
                subtitle={t.sky.sections.marsLiveCap}
                rightSlot={<LiveBadge label={t.common.live} />}
              />
              <div className="[&:not(:has(>section.glass-card))]:glass-panel [&:has(>div[aria-busy])]:p-5">
                <MarsRoversCard />
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <section className="space-y-3">
              <NasaSectionPlate
                variant="orbit"
                compact
                title={t.dashboard.sections.iss}
                subtitle="wheretheiss.at · SGP4"
                rightSlot={<LiveBadge label={t.common.live} />}
              />
              <ISSTracker />
            </section>
            <section className="space-y-3">
              <NasaSectionPlate
                variant="solar"
                compact
                title={t.dashboard.sections.solar}
                subtitle="NOAA SWPC · SDO 171Å"
                rightSlot={<LiveBadge label={t.common.live} />}
              />
              <SolarCard />
            </section>
            <section className="space-y-3">
              <NasaSectionPlate
                variant="good-to-know"
                compact
                title={t.dashboard.sections.crew}
                subtitle={
                  locale === "tr"
                    ? "Güncel Yörünge Mürettebatı"
                    : "Active Orbital Roster"
                }
                rightSlot={<LiveBadge label={t.common.live} />}
              />
              <div className="glass-panel p-5 [&:has(>[role=status])]:p-0">
                <CrewCard />
              </div>
            </section>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Link
            href="/launches"
            className="group flex items-center justify-between glass-card p-5 hover:border-[var(--border-strong)] transition-all"
          >
            <div className="flex items-center gap-3.5">
              <div className="icon-tile w-10 h-10 rounded-xl flex items-center justify-center">
                <Rocket className="w-5 h-5 text-[var(--accent)]" />
              </div>
              <div>
                <div className="text-[var(--text)] font-medium text-sm">
                  {t.space.launchesLinkTitle}
                </div>
                <div className="text-[var(--text-faint)] text-xs">
                  {t.space.launchesLinkSub}
                </div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all" />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

function LiveBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)]/60 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-dim)]">
      <span className="live-dot" />
      {label}
    </span>
  );
}
