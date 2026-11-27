import { create } from "zustand";
import { persist } from "zustand/middleware";

export type EarthquakeThreshold = 4 | 5 | 6;

/** Kp 5 is the G1 storm floor; 6 is G2, 7 is G3. Below 5 is unsettled, not a storm. */
export type SolarThreshold = 5 | 6 | 7;

export type AlertSourceKey = "earthquake" | "apod" | "launch" | "solar";

export type AlertSources = Record<AlertSourceKey, boolean>;

const DEFAULT_SOURCES: AlertSources = {
  earthquake: true,
  apod: true,
  launch: true,
  solar: true,
};

const WATCHLIST_DEFAULTS = {
  earthquakeThreshold: 5 as EarthquakeThreshold,
  tsunamiOnly: false,
  solarThreshold: 5 as SolarThreshold,
  alertsEnabled: false,
  sources: DEFAULT_SOURCES,
};

interface WatchlistState {
  earthquakeThreshold: EarthquakeThreshold;
  tsunamiOnly: boolean;
  solarThreshold: SolarThreshold;
  alertsEnabled: boolean;
  sources: AlertSources;
  knownEventIds: string[];
  /**
   * Sources whose data had not arrived when alerts were turned on. They stay
   * silent until it does, and what then arrives is primed as already on
   * screen. Session-only: not persisted.
   */
  primePending: AlertSourceKey[];
  setEarthquakeThreshold: (threshold: EarthquakeThreshold) => void;
  setTsunamiOnly: (enabled: boolean) => void;
  setSolarThreshold: (threshold: SolarThreshold) => void;
  setAlertsEnabled: (enabled: boolean) => void;
  setSourceEnabled: (source: AlertSourceKey, enabled: boolean) => void;
  rememberEvents: (ids: string[]) => void;
  /** Turns alerts on, marking `ids` seen and holding back `pending` until their data arrives. */
  enableWithPriming: (ids: string[], pending: AlertSourceKey[]) => void;
  /** Marks a held-back source's first data seen and releases it. */
  settlePriming: (ids: string[], sources: AlertSourceKey[]) => void;
}

const remember = (known: string[], ids: string[]) =>
  [...new Set([...known, ...ids])].slice(-200);

export const useWatchlist = create<WatchlistState>()(
  persist(
    (set) => ({
      ...WATCHLIST_DEFAULTS,
      knownEventIds: [],
      primePending: [],
      setEarthquakeThreshold: (earthquakeThreshold) => set({ earthquakeThreshold }),
      setTsunamiOnly: (tsunamiOnly) => set({ tsunamiOnly }),
      setSolarThreshold: (solarThreshold) => set({ solarThreshold }),
      setAlertsEnabled: (alertsEnabled) => set({ alertsEnabled }),
      setSourceEnabled: (source, enabled) =>
        set((state) => ({ sources: { ...state.sources, [source]: enabled } })),
      rememberEvents: (ids) =>
        set((state) => ({ knownEventIds: remember(state.knownEventIds, ids) })),
      enableWithPriming: (ids, pending) =>
        set((state) => ({
          alertsEnabled: true,
          knownEventIds: remember(state.knownEventIds, ids),
          primePending: pending,
        })),
      settlePriming: (ids, sources) =>
        set((state) => ({
          knownEventIds: remember(state.knownEventIds, ids),
          primePending: state.primePending.filter((key) => !sources.includes(key)),
        })),
    }),
    {
      name: "nebula-watchlist",
      partialize: (state) => {
        const persisted: Partial<WatchlistState> = { ...state };
        delete persisted.primePending;
        return persisted;
      },
      /**
       * The default merge is shallow, so a `sources` object persisted before a
       * new source existed would replace the defaults wholesale and leave the
       * new key undefined — silently off, with its toggle rendering unchecked.
       * Merging the map key by key means an added source arrives at its
       * default instead.
       */
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<WatchlistState>;
        return {
          ...current,
          ...saved,
          sources: { ...DEFAULT_SOURCES, ...(saved.sources ?? {}) },
        };
      },
    }
  )
);
