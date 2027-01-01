"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import type { Lang } from "@/lib/i18n/types";
import type { ActiveFarm } from "@/lib/schemas";
import {
  readActiveFarm,
  readChecklistMap,
  readLocation,
  replaceChecklistMap,
  writeActiveFarm,
  writeLocation,
  type SavedLocation,
} from "@/lib/storage";
import { getSupabaseBrowserClient, isSupabaseConfigured } from "./client";
import {
  activateFarmPlot,
  createFarmPlot,
  deleteFarmPlot,
  farmRowToActiveFarm,
  fetchProfitSnapshots,
  fetchUserChecklists,
  fetchUserFarms,
  fetchUserProfile,
  updateFarmPlot,
  updateUserProfile,
  upsertChecklistItem,
  type FarmRow,
  type ProfitSnapshotRow,
  type UserProfileRow,
} from "./db";

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  user: User | null;
  profile: UserProfileRow | null;
  farms: FarmRow[];
  activeFarmId: string | null;
  snapshots: ProfitSnapshotRow[];
  refreshAccountData: () => Promise<void>;
  signOut: () => Promise<void>;
  syncFarmChange: (farm: ActiveFarm) => Promise<void>;
  syncChecklistToggle: (itemKey: string, checked: boolean) => Promise<void>;
  syncLocationChange: (loc: SavedLocation) => Promise<void>;
  syncLangChange: (lang: Lang) => Promise<void>;
  addPlot: (farm: ActiveFarm, plotName: string) => Promise<{ error: string | null }>;
  switchPlot: (farmId: string) => Promise<void>;
  removePlot: (farmId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(configured);
  const [profile, setProfile] = useState<UserProfileRow | null>(null);
  const [farms, setFarms] = useState<FarmRow[]>([]);
  const [snapshots, setSnapshots] = useState<ProfitSnapshotRow[]>([]);
  const [activeFarmId, setActiveFarmId] = useState<string | null>(null);

  const syncedUserIdRef = useRef<string | null>(null);

  const hydrateFromCloud = useCallback(async (currentUser: User) => {
    const uid = currentUser.id;
    const [fetchedProfile, fetchedFarms, fetchedChecklists, cloudSnapshots] =
      await Promise.all([
        fetchUserProfile(uid),
        fetchUserFarms(uid),
        fetchUserChecklists(uid),
        fetchProfitSnapshots(uid),
      ]);
    let cloudProfile = fetchedProfile;
    let cloudFarms = fetchedFarms;
    let cloudChecklists = fetchedChecklists;

    // First-time sign-in bridge: if cloud has no plots yet, import guest localStorage farm + checklists!
    if (cloudFarms.length === 0) {
      const localFarm = readActiveFarm();
      if (localFarm) {
        const created = await createFarmPlot(uid, localFarm, "Main Plot", true);
        if (created.data) {
          cloudFarms = [created.data];
        }
      }
      const localChecks = readChecklistMap();
      const checkedEntries = Object.entries(localChecks).filter(([, v]) => v);
      if (checkedEntries.length > 0 && Object.keys(cloudChecklists).length === 0) {
        await Promise.all(
          checkedEntries.map(([key, val]) =>
            upsertChecklistItem(uid, key, val, cloudFarms[0]?.id ?? null)
          )
        );
        cloudChecklists = localChecks;
      }
      if (cloudProfile && !cloudProfile.default_location) {
        const localLoc = readLocation();
        await updateUserProfile(uid, { default_location: localLoc });
        cloudProfile = { ...cloudProfile, default_location: localLoc };
      }
    }

    setProfile(cloudProfile);
    setFarms(cloudFarms);
    setSnapshots(cloudSnapshots);

    const activeRow =
      cloudFarms.find((f) => f.is_active) ?? cloudFarms[0] ?? null;
    setActiveFarmId(activeRow?.id ?? null);

    if (activeRow) {
      writeActiveFarm(farmRowToActiveFarm(activeRow));
    }
    if (Object.keys(cloudChecklists).length > 0) {
      replaceChecklistMap(cloudChecklists);
    }
    if (cloudProfile?.default_location) {
      writeLocation(cloudProfile.default_location);
    }
    if (cloudProfile?.preferred_lang) {
      try {
        window.localStorage.setItem("krishiverse.lang", cloudProfile.preferred_lang);
        window.dispatchEvent(new Event("krishiverse:lang-change"));
      } catch {
        // Ignore.
      }
    }
  }, []);

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;

    supabase.auth.getUser().then(async ({ data }) => {
      if (!mounted) return;
      const u = data.user ?? null;
      setUser(u);
      if (u && syncedUserIdRef.current !== u.id) {
        syncedUserIdRef.current = u.id;
        await hydrateFromCloud(u);
      }
      if (mounted) setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return;
        const u = session?.user ?? null;
        setUser(u);
        if (!u) {
          syncedUserIdRef.current = null;
          setProfile(null);
          setFarms([]);
          setSnapshots([]);
          setActiveFarmId(null);
        } else if (syncedUserIdRef.current !== u.id) {
          syncedUserIdRef.current = u.id;
          await hydrateFromCloud(u);
        }
        if (mounted) setLoading(false);
      }
    );

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [configured, hydrateFromCloud]);

  const refreshAccountData = useCallback(async () => {
    if (!user) return;
    const [cloudProfile, cloudFarms, cloudSnapshots] = await Promise.all([
      fetchUserProfile(user.id),
      fetchUserFarms(user.id),
      fetchProfitSnapshots(user.id),
    ]);
    setProfile(cloudProfile);
    setFarms(cloudFarms);
    setSnapshots(cloudSnapshots);
    const activeRow =
      cloudFarms.find((f) => f.is_active) ?? cloudFarms[0] ?? null;
    setActiveFarmId(activeRow?.id ?? null);
  }, [user]);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    syncedUserIdRef.current = null;
    setUser(null);
    setProfile(null);
    setFarms([]);
    setSnapshots([]);
    setActiveFarmId(null);
  }, []);

  const syncFarmChange = useCallback(
    async (farm: ActiveFarm) => {
      if (!user) return;
      if (activeFarmId) {
        const { error } = await updateFarmPlot(user.id, activeFarmId, farm);
        if (!error) {
          setFarms((prev) =>
            prev.map((row) =>
              row.id === activeFarmId
                ? {
                    ...row,
                    crop_slug: farm.cropSlug,
                    sowing_date: farm.sowingDate,
                    area_value: farm.areaValue,
                    area_unit: farm.areaUnit,
                    soil_type: farm.soilType ?? null,
                    water_level: farm.waterLevel ?? null,
                    season: farm.season ?? null,
                    location_name: farm.locationName ?? null,
                    lat: farm.lat ?? null,
                    lon: farm.lon ?? null,
                  }
                : row
            )
          );
        }
      } else {
        const { data } = await createFarmPlot(user.id, farm, "Main Plot", true);
        if (data) {
          setFarms([data]);
          setActiveFarmId(data.id);
        }
      }
    },
    [user, activeFarmId]
  );

  const syncChecklistToggle = useCallback(
    async (itemKey: string, checked: boolean) => {
      if (!user) return;
      await upsertChecklistItem(user.id, itemKey, checked, activeFarmId);
    },
    [user, activeFarmId]
  );

  const syncLocationChange = useCallback(
    async (loc: SavedLocation) => {
      if (!user) return;
      await updateUserProfile(user.id, { default_location: loc });
    },
    [user]
  );

  const syncLangChange = useCallback(
    async (lang: Lang) => {
      if (!user) return;
      await updateUserProfile(user.id, { preferred_lang: lang });
    },
    [user]
  );

  const addPlot = useCallback(
    async (farm: ActiveFarm, plotName: string) => {
      if (!user) return { error: "Not signed in" };
      const { data, error } = await createFarmPlot(user.id, farm, plotName, true);
      if (data) {
        setFarms((prev) => [
          data,
          ...prev.map((f) => ({ ...f, is_active: false })),
        ]);
        setActiveFarmId(data.id);
        writeActiveFarm(farmRowToActiveFarm(data));
      }
      return { error };
    },
    [user]
  );

  const switchPlot = useCallback(
    async (farmId: string) => {
      if (!user) return;
      const target = farms.find((f) => f.id === farmId);
      if (!target) return;
      await activateFarmPlot(user.id, farmId);
      setFarms((prev) =>
        prev.map((f) => ({ ...f, is_active: f.id === farmId }))
      );
      setActiveFarmId(farmId);
      writeActiveFarm(farmRowToActiveFarm(target));
    },
    [user, farms]
  );

  const removePlot = useCallback(
    async (farmId: string) => {
      if (!user) return;
      await deleteFarmPlot(user.id, farmId);
      const remaining = farms.filter((f) => f.id !== farmId);
      setFarms(remaining);
      if (activeFarmId === farmId) {
        const next = remaining[0] ?? null;
        setActiveFarmId(next?.id ?? null);
        if (next) {
          await activateFarmPlot(user.id, next.id);
          writeActiveFarm(farmRowToActiveFarm(next));
        }
      }
    },
    [user, farms, activeFarmId]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      user,
      profile,
      farms,
      activeFarmId,
      snapshots,
      refreshAccountData,
      signOut,
      syncFarmChange,
      syncChecklistToggle,
      syncLocationChange,
      syncLangChange,
      addPlot,
      switchPlot,
      removePlot,
    }),
    [
      configured,
      loading,
      user,
      profile,
      farms,
      activeFarmId,
      snapshots,
      refreshAccountData,
      signOut,
      syncFarmChange,
      syncChecklistToggle,
      syncLocationChange,
      syncLangChange,
      addPlot,
      switchPlot,
      removePlot,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
