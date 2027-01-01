import type { Lang } from "../i18n/types";
import type {
  ActiveFarm,
  AreaUnit,
  CropCostBreakdown,
  CropSlug,
  Season,
  SoilType,
  WaterLevel,
  YieldScenario,
} from "../schemas";
import type { SavedLocation } from "../storage";
import { getSupabaseBrowserClient } from "./client";

export interface UserProfileRow {
  id: string;
  full_name: string | null;
  preferred_lang: Lang;
  default_location: SavedLocation | null;
}

export interface FarmRow {
  id: string;
  user_id: string;
  plot_name: string;
  crop_slug: CropSlug;
  sowing_date: string;
  area_value: number;
  area_unit: AreaUnit;
  soil_type: SoilType | null;
  water_level: WaterLevel | null;
  season: Season | null;
  location_name: string | null;
  lat: number | null;
  lon: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProfitSnapshotRow {
  id: string;
  user_id: string;
  crop_slug: CropSlug;
  label: string | null;
  area_value: number;
  area_unit: AreaUnit;
  yield_scenario: YieldScenario;
  harvest_month: number;
  selling_price_per_qtl: number;
  cost_overrides: Partial<CropCostBreakdown>;
  net_profit: number;
  created_at: string;
}

export function farmRowToActiveFarm(row: FarmRow): ActiveFarm {
  return {
    cropSlug: row.crop_slug,
    sowingDate: row.sowing_date,
    areaValue: Number(row.area_value),
    areaUnit: row.area_unit,
    soilType: row.soil_type ?? undefined,
    waterLevel: row.water_level ?? undefined,
    season: row.season ?? undefined,
    locationName: row.location_name ?? undefined,
    lat: row.lat ?? undefined,
    lon: row.lon ?? undefined,
  };
}

export async function fetchUserProfile(userId: string): Promise<UserProfileRow | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, preferred_lang, default_location")
    .eq("id", userId)
    .maybeSingle();
  if (error || !data) return null;
  return data as UserProfileRow;
}

export async function updateUserProfile(
  userId: string,
  patch: Partial<Pick<UserProfileRow, "full_name" | "preferred_lang" | "default_location">>
): Promise<{ error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };
  const { error } = await supabase
    .from("profiles")
    .upsert({ id: userId, ...patch }, { onConflict: "id" });
  return { error: error ? error.message : null };
}

export async function fetchUserFarms(userId: string): Promise<FarmRow[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("farms")
    .select("*")
    .eq("user_id", userId)
    .order("is_active", { ascending: false })
    .order("updated_at", { ascending: false });
  if (error || !data) return [];
  return data as FarmRow[];
}

export async function createFarmPlot(
  userId: string,
  farm: ActiveFarm,
  plotName = "Main Plot",
  makeActive = true
): Promise<{ data: FarmRow | null; error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { data: null, error: "Supabase not configured" };

  if (makeActive) {
    await supabase
      .from("farms")
      .update({ is_active: false })
      .eq("user_id", userId)
      .eq("is_active", true);
  }

  const { data, error } = await supabase
    .from("farms")
    .insert({
      user_id: userId,
      plot_name: plotName.trim() || "Main Plot",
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
      is_active: makeActive,
    })
    .select("*")
    .single();

  return {
    data: error ? null : (data as FarmRow),
    error: error ? error.message : null,
  };
}

export async function updateFarmPlot(
  userId: string,
  farmId: string,
  farm: ActiveFarm,
  plotName?: string
): Promise<{ error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };

  const payload: Record<string, unknown> = {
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
  };
  if (plotName !== undefined) {
    payload.plot_name = plotName.trim() || "Main Plot";
  }

  const { error } = await supabase
    .from("farms")
    .update(payload)
    .eq("id", farmId)
    .eq("user_id", userId);

  return { error: error ? error.message : null };
}

export async function activateFarmPlot(
  userId: string,
  farmId: string
): Promise<{ error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };

  await supabase
    .from("farms")
    .update({ is_active: false })
    .eq("user_id", userId);

  const { error } = await supabase
    .from("farms")
    .update({ is_active: true })
    .eq("id", farmId)
    .eq("user_id", userId);

  return { error: error ? error.message : null };
}

export async function deleteFarmPlot(
  userId: string,
  farmId: string
): Promise<{ error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };

  const { error } = await supabase
    .from("farms")
    .delete()
    .eq("id", farmId)
    .eq("user_id", userId);

  return { error: error ? error.message : null };
}

export async function fetchUserChecklists(
  userId: string
): Promise<Record<string, boolean>> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return {};
  const { data, error } = await supabase
    .from("checklist_items")
    .select("item_key, checked")
    .eq("user_id", userId);
  if (error || !data) return {};
  const map: Record<string, boolean> = {};
  for (const row of data as Array<{ item_key: string; checked: boolean }>) {
    map[row.item_key] = Boolean(row.checked);
  }
  return map;
}

export async function upsertChecklistItem(
  userId: string,
  itemKey: string,
  checked: boolean,
  farmId?: string | null
): Promise<{ error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };
  const { error } = await supabase.from("checklist_items").upsert(
    {
      user_id: userId,
      farm_id: farmId ?? null,
      item_key: itemKey,
      checked,
    },
    { onConflict: "user_id,item_key" }
  );
  return { error: error ? error.message : null };
}

export async function fetchProfitSnapshots(
  userId: string
): Promise<ProfitSnapshotRow[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("profit_snapshots")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error || !data) return [];
  return data as ProfitSnapshotRow[];
}

export async function createProfitSnapshot(
  userId: string,
  snapshot: {
    cropSlug: CropSlug;
    label?: string;
    areaValue: number;
    areaUnit: AreaUnit;
    yieldScenario: YieldScenario;
    harvestMonth: number;
    sellingPricePerQtl: number;
    costOverrides: Partial<CropCostBreakdown>;
    netProfit: number;
  }
): Promise<{ data: ProfitSnapshotRow | null; error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { data: null, error: "Supabase not configured" };
  const { data, error } = await supabase
    .from("profit_snapshots")
    .insert({
      user_id: userId,
      crop_slug: snapshot.cropSlug,
      label: snapshot.label?.trim() || null,
      area_value: snapshot.areaValue,
      area_unit: snapshot.areaUnit,
      yield_scenario: snapshot.yieldScenario,
      harvest_month: snapshot.harvestMonth,
      selling_price_per_qtl: snapshot.sellingPricePerQtl,
      cost_overrides: snapshot.costOverrides,
      net_profit: Math.round(snapshot.netProfit),
    })
    .select("*")
    .single();
  return {
    data: error ? null : (data as ProfitSnapshotRow),
    error: error ? error.message : null,
  };
}

export async function deleteProfitSnapshot(
  userId: string,
  snapshotId: string
): Promise<{ error: string | null }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { error: "Supabase not configured" };
  const { error } = await supabase
    .from("profit_snapshots")
    .delete()
    .eq("id", snapshotId)
    .eq("user_id", userId);
  return { error: error ? error.message : null };
}
