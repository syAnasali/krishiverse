"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { ActiveFarm } from "@/lib/schemas";
import {
  DEFAULT_LOCATION,
  readActiveFarm,
  readChecklistMap,
  readLocation,
  readWeatherScenario,
  subscribeFarmStore,
  toggleChecklistItem,
  writeActiveFarm,
  writeLocation,
  writeWeatherScenario,
  type SavedLocation,
  type WeatherScenario,
} from "@/lib/storage";
import { fetchWeatherBundle, type WeatherBundle } from "@/lib/weather";
import { getTodayIsoLocal } from "@/lib/units";
import { useAuth } from "@/lib/supabase/auth-context";

const noopSubscribe = () => () => {};

/** Client-only current local ISO date safe for Next.js 16 Cache Components prerendering. */
export function useTodayIso(): string | null {
  return useSyncExternalStore<string | null>(
    noopSubscribe,
    getTodayIsoLocal,
    () => null
  );
}

export function useActiveFarm() {
  const { user, syncFarmChange } = useAuth();
  const farm = useSyncExternalStore<ActiveFarm | null>(
    subscribeFarmStore,
    readActiveFarm,
    () => null
  );

  const setFarm = useCallback(
    (next: ActiveFarm) => {
      writeActiveFarm(next);
      if (user) {
        void syncFarmChange(next);
      }
    },
    [user, syncFarmChange]
  );

  return { farm, setFarm };
}

export function useLocation() {
  const { user, syncLocationChange } = useAuth();
  const location = useSyncExternalStore<SavedLocation>(
    subscribeFarmStore,
    readLocation,
    () => DEFAULT_LOCATION
  );

  const setLocation = useCallback(
    (next: SavedLocation) => {
      writeLocation(next);
      if (user) {
        void syncLocationChange(next);
      }
    },
    [user, syncLocationChange]
  );

  return { location, setLocation };
}

export function useWeatherScenario() {
  const scenario = useSyncExternalStore<WeatherScenario>(
    subscribeFarmStore,
    readWeatherScenario,
    () => "live"
  );
  return { scenario, setScenario: writeWeatherScenario };
}

export function useChecklists() {
  const { user, syncChecklistToggle } = useAuth();
  const map = useSyncExternalStore<Record<string, boolean>>(
    subscribeFarmStore,
    readChecklistMap,
    () => ({})
  );

  const toggleItem = useCallback(
    (itemKey: string) => {
      const nextChecked = !readChecklistMap()[itemKey];
      toggleChecklistItem(itemKey);
      if (user) {
        void syncChecklistToggle(itemKey, nextChecked);
      }
    },
    [user, syncChecklistToggle]
  );

  return { checklistMap: map, toggleItem };
}

export function useWeather(location: SavedLocation, scenario: WeatherScenario) {
  const [bundle, setBundle] = useState<WeatherBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshTick, setRefreshTick] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const isManualRefresh = refreshTick > 0;

    fetchWeatherBundle(location, scenario, isManualRefresh)
      .then((result) => {
        if (!active) return;
        setBundle(result);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [location, scenario, refreshTick]);

  return { weather: bundle, loading, refresh };
}
