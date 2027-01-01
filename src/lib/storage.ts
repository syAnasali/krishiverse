import { DEFAULT_DISTRICT } from "@/data/districts";
import { ActiveFarmSchema, type ActiveFarm } from "./schemas";

export interface SavedLocation {
  name: string;
  region?: string;
  lat: number;
  lon: number;
  source: "preset" | "search" | "gps";
}

export type WeatherScenario = "live" | "heavy_rain" | "humid_blight" | "heatwave";

const KEYS = {
  activeFarm: "krishiverse.activeFarm",
  location: "krishiverse.location",
  weatherScenario: "krishiverse.weatherScenario",
  checklists: "krishiverse.checklists",
} as const;

export const FARM_STORE_EVENT = "krishiverse:store-change";

export const DEFAULT_LOCATION: SavedLocation = {
  name: DEFAULT_DISTRICT.name.en,
  region: DEFAULT_DISTRICT.state.en,
  lat: DEFAULT_DISTRICT.lat,
  lon: DEFAULT_DISTRICT.lon,
  source: "preset",
};

const EMPTY_CHECKLIST: Record<string, boolean> = {};

// Referential snapshot caches required for React useSyncExternalStore
let cachedFarmRaw: string | null | undefined = undefined;
let cachedFarmVal: ActiveFarm | null = null;

let cachedLocRaw: string | null | undefined = undefined;
let cachedLocVal: SavedLocation = DEFAULT_LOCATION;

let cachedChecklistRaw: string | null | undefined = undefined;
let cachedChecklistVal: Record<string, boolean> = EMPTY_CHECKLIST;

function notifyStoreChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(FARM_STORE_EVENT));
  }
}

function safeGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
    notifyStoreChange();
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export function subscribeFarmStore(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key?.startsWith("krishiverse.")) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(FARM_STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(FARM_STORE_EVENT, callback);
  };
}

export function readActiveFarm(): ActiveFarm | null {
  const raw = safeGet(KEYS.activeFarm);
  if (raw === cachedFarmRaw) return cachedFarmVal;
  cachedFarmRaw = raw;
  if (!raw) {
    cachedFarmVal = null;
    return cachedFarmVal;
  }
  try {
    const parsed = ActiveFarmSchema.safeParse(JSON.parse(raw));
    cachedFarmVal = parsed.success ? parsed.data : null;
  } catch {
    cachedFarmVal = null;
  }
  return cachedFarmVal;
}

export function writeActiveFarm(farm: ActiveFarm): void {
  const validated = ActiveFarmSchema.parse(farm);
  const raw = JSON.stringify(validated);
  cachedFarmRaw = raw;
  cachedFarmVal = validated;
  safeSet(KEYS.activeFarm, raw);
}

export function clearActiveFarm(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(KEYS.activeFarm);
    cachedFarmRaw = null;
    cachedFarmVal = null;
    notifyStoreChange();
  } catch {
    // Ignore.
  }
}

export function readLocation(): SavedLocation {
  const raw = safeGet(KEYS.location);
  if (raw === cachedLocRaw) return cachedLocVal;
  cachedLocRaw = raw;
  if (!raw) {
    cachedLocVal = DEFAULT_LOCATION;
    return cachedLocVal;
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SavedLocation>;
    if (
      typeof parsed.name === "string" &&
      typeof parsed.lat === "number" &&
      typeof parsed.lon === "number"
    ) {
      cachedLocVal = {
        name: parsed.name,
        region: typeof parsed.region === "string" ? parsed.region : undefined,
        lat: parsed.lat,
        lon: parsed.lon,
        source:
          parsed.source === "gps" || parsed.source === "search"
            ? parsed.source
            : "preset",
      };
      return cachedLocVal;
    }
  } catch {
    // Fallback below.
  }
  cachedLocVal = DEFAULT_LOCATION;
  return cachedLocVal;
}

export function writeLocation(location: SavedLocation): void {
  const raw = JSON.stringify(location);
  cachedLocRaw = raw;
  cachedLocVal = location;
  safeSet(KEYS.location, raw);
}

export function readWeatherScenario(): WeatherScenario {
  const raw = safeGet(KEYS.weatherScenario);
  if (
    raw === "heavy_rain" ||
    raw === "humid_blight" ||
    raw === "heatwave" ||
    raw === "live"
  ) {
    return raw;
  }
  return "live";
}

export function writeWeatherScenario(scenario: WeatherScenario): void {
  safeSet(KEYS.weatherScenario, scenario);
}

export function readChecklistMap(): Record<string, boolean> {
  const raw = safeGet(KEYS.checklists);
  if (raw === cachedChecklistRaw) return cachedChecklistVal;
  cachedChecklistRaw = raw;
  if (!raw) {
    cachedChecklistVal = EMPTY_CHECKLIST;
    return cachedChecklistVal;
  }
  try {
    const parsed = JSON.parse(raw);
    cachedChecklistVal =
      parsed && typeof parsed === "object"
        ? (parsed as Record<string, boolean>)
        : EMPTY_CHECKLIST;
  } catch {
    cachedChecklistVal = EMPTY_CHECKLIST;
  }
  return cachedChecklistVal;
}

export function toggleChecklistItem(itemKey: string): void {
  const current = readChecklistMap();
  const next = { ...current, [itemKey]: !current[itemKey] };
  const raw = JSON.stringify(next);
  cachedChecklistRaw = raw;
  cachedChecklistVal = next;
  safeSet(KEYS.checklists, raw);
}

export function replaceChecklistMap(nextMap: Record<string, boolean>): void {
  const raw = JSON.stringify(nextMap);
  cachedChecklistRaw = raw;
  cachedChecklistVal = nextMap;
  safeSet(KEYS.checklists, raw);
}
