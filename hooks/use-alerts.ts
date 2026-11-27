"use client";

import { useCallback, useEffect } from "react";
import { useWatchlist, type AlertSourceKey } from "@/hooks/use-watchlist";
import { useNotifications } from "@/hooks/use-notifications";
import {
  useEarthquakeAlerts,
  type AlertableQuake,
} from "@/hooks/use-earthquake-alerts";
import { useApodAlerts } from "@/hooks/use-apod-alerts";
import { useLaunchAlerts } from "@/hooks/use-launch-alerts";
import { useSolarAlerts } from "@/hooks/use-solar-alerts";

/**
 * The one alert engine, composed of four sources.
 *
 * This hook must be mounted exactly once: each source deduplicates against the
 * same persisted id set, and a second mount would race it. A source only fires
 * when the master switch is on, the browser has granted permission, and that
 * source's own toggle is on — the browser permission is the outer gate because
 * without it `sendNotification` is a no-op and a card claiming alerts are on
 * would be lying.
 */
export function useAlerts(earthquakes: AlertableQuake[]) {
  const {
    alertsEnabled,
    sources,
    primePending,
    setAlertsEnabled,
    enableWithPriming,
    settlePriming,
  } = useWatchlist();
  const { permission, requestPermission } = useNotifications();

  const active = alertsEnabled && permission === "granted";

  const on = (key: AlertSourceKey) =>
    active && sources[key] && !primePending.includes(key);

  const quake = useEarthquakeAlerts(earthquakes, on("earthquake"));
  const apod = useApodAlerts(on("apod"));
  const launch = useLaunchAlerts(on("launch"));
  const solar = useSolarAlerts(on("solar"));

  // A source that had not loaded when alerts were turned on would otherwise
  // report its first data as new: the backlog burst priming exists to prevent.
  useEffect(() => {
    if (!primePending.length) return;
    const results = { earthquake: quake, apod, launch, solar };
    const arrived = primePending.filter((key) => results[key].ready);
    if (arrived.length) {
      settlePriming(arrived.flatMap((key) => results[key].primeIds), arrived);
    }
  }, [apod, launch, primePending, quake, settlePriming, solar]);

  /**
   * Turning alerts on treats everything already qualifying as seen, so enabling
   * does not immediately fire for the existing backlog. Every source is primed,
   * including the ones whose toggle is currently off — otherwise switching a
   * source on tomorrow would replay whatever it was already showing.
   */
  const enableAlerts = useCallback(async () => {
    const granted = await requestPermission();
    if (granted !== "granted") return;
    const results = { earthquake: quake, apod, launch, solar };
    const keys = Object.keys(results) as AlertSourceKey[];
    enableWithPriming(
      keys.flatMap((key) => results[key].primeIds),
      keys.filter((key) => !results[key].ready)
    );
  }, [apod, enableWithPriming, launch, quake, requestPermission, solar]);

  const disableAlerts = useCallback(
    () => setAlertsEnabled(false),
    [setAlertsEnabled]
  );

  return {
    alertsEnabled,
    permission,
    active,
    enableAlerts,
    disableAlerts,
  };
}
