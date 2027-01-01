import type { LocalizedText } from "./i18n/types";
import { ForecastDaySchema, type ForecastDay } from "./schemas";
import type { SavedLocation, WeatherScenario } from "./storage";
import { addDaysIso, getTodayIsoLocal } from "./units";

export type WeatherIconKind = "sun" | "partly" | "cloud" | "fog" | "rain" | "storm";

export interface WeatherBundle {
  source: "live" | "cache" | "fallback" | "scenario";
  scenario: WeatherScenario;
  locationName: string;
  fetchedAtIso: string;
  currentTempC: number;
  currentHumidityPct: number;
  avgTempC: number;
  days: ForecastDay[];
  note?: LocalizedText;
}

export interface GeocodingResult {
  name: string;
  admin1?: string;
  country?: string;
  lat: number;
  lon: number;
}

export const WEATHER_SCENARIO_LABELS: Record<
  WeatherScenario,
  { label: LocalizedText; hint: LocalizedText }
> = {
  live: {
    label: { en: "Live forecast", hi: "लाइव मौसम" },
    hint: { en: "Open-Meteo 7-day data", hi: "Open-Meteo 7-दिन पूर्वानुमान" },
  },
  heavy_rain: {
    label: { en: "Demo: Heavy rain", hi: "डेमो: भारी बारिश" },
    hint: { en: "Shows paused irrigation & drainage alert", hi: "सिंचाई रोक व जलभराव चेतावनी दिखाता है" },
  },
  humid_blight: {
    label: { en: "Demo: Humid risk", hi: "डेमो: अधिक नमी" },
    hint: { en: "Triggers blight / blast fungal alerts", hi: "झुलसा / ब्लास्ट रोग चेतावनी सक्रिय करता है" },
  },
  heatwave: {
    label: { en: "Demo: Heatwave", hi: "डेमो: तेज गर्मी" },
    hint: { en: "Shows heat stress & early watering call", hi: "गर्मी तनाव व जल्दी सिंचाई सलाह दिखाता है" },
  },
};

const CACHE_PREFIX = "krishiverse.weatherCache.";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

function cacheKeyFor(lat: number, lon: number): string {
  return `${CACHE_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

export function describeWeatherCode(code?: number): {
  label: LocalizedText;
  icon: WeatherIconKind;
} {
  if (code === undefined || code === 0) {
    return { label: { en: "Clear", hi: "साफ" }, icon: "sun" };
  }
  if (code <= 2) {
    return { label: { en: "Partly cloudy", hi: "हल्के बादल" }, icon: "partly" };
  }
  if (code === 3) {
    return { label: { en: "Overcast", hi: "घने बादल" }, icon: "cloud" };
  }
  if (code === 45 || code === 48) {
    return { label: { en: "Foggy", hi: "कोहरा" }, icon: "fog" };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: { en: "Rain", hi: "बारिश" }, icon: "rain" };
  }
  if (code >= 95) {
    return { label: { en: "Storm", hi: "आँधी-तूफान" }, icon: "storm" };
  }
  return { label: { en: "Cloudy", hi: "बादल" }, icon: "cloud" };
}

function computeAvgTemp(days: ForecastDay[]): number {
  if (days.length === 0) return 24;
  const total = days.reduce((sum, d) => sum + (d.tempMinC + d.tempMaxC) / 2, 0);
  return Math.round((total / days.length) * 10) / 10;
}

/** Open-Meteo raw response parser with safe fallback to hourly humidity aggregation. */
export function parseOpenMeteoResponse(
  payload: unknown,
  locationName: string,
  fetchedAtIso: string
): WeatherBundle {
  const data = payload as {
    current?: {
      temperature_2m?: number;
      relative_humidity_2m?: number;
    };
    daily?: {
      time?: string[];
      temperature_2m_min?: number[];
      temperature_2m_max?: number[];
      precipitation_sum?: number[];
      precipitation_probability_max?: number[];
      wind_speed_10m_max?: number[];
      et0_fao_evapotranspiration?: number[];
      weather_code?: number[];
      relative_humidity_2m_mean?: number[];
      relative_humidity_2m_max?: number[];
    };
    hourly?: {
      time?: string[];
      relative_humidity_2m?: number[];
    };
  };

  const daily = data.daily;
  if (!daily?.time || daily.time.length === 0) {
    throw new Error("Missing daily forecast array");
  }

  // Build daily average humidity fallback from hourly data if daily mean absent
  const hourlyHumidityByDate = new Map<string, { sum: number; count: number }>();
  if (data.hourly?.time && data.hourly.relative_humidity_2m) {
    for (let i = 0; i < data.hourly.time.length; i += 1) {
      const datePart = data.hourly.time[i].slice(0, 10);
      const val = data.hourly.relative_humidity_2m[i];
      if (typeof val === "number" && Number.isFinite(val)) {
        const entry = hourlyHumidityByDate.get(datePart) ?? { sum: 0, count: 0 };
        entry.sum += val;
        entry.count += 1;
        hourlyHumidityByDate.set(datePart, entry);
      }
    }
  }

  const days: ForecastDay[] = daily.time.slice(0, 7).map((date, idx) => {
    const hourlyAgg = hourlyHumidityByDate.get(date);
    const fallbackHumidity = hourlyAgg
      ? Math.round(hourlyAgg.sum / hourlyAgg.count)
      : 60;
    const rawHumidity =
      daily.relative_humidity_2m_mean?.[idx] ??
      daily.relative_humidity_2m_max?.[idx] ??
      fallbackHumidity;

    return ForecastDaySchema.parse({
      date,
      tempMinC: Math.round((daily.temperature_2m_min?.[idx] ?? 18) * 10) / 10,
      tempMaxC: Math.round((daily.temperature_2m_max?.[idx] ?? 29) * 10) / 10,
      humidityPct: Math.max(0, Math.min(100, Math.round(rawHumidity))),
      rainMm: Math.max(0, Math.round((daily.precipitation_sum?.[idx] ?? 0) * 10) / 10),
      rainProbPct: Math.max(
        0,
        Math.min(100, Math.round(daily.precipitation_probability_max?.[idx] ?? 0))
      ),
      windKmh: Math.max(0, Math.round((daily.wind_speed_10m_max?.[idx] ?? 8) * 10) / 10),
      et0Mm:
        daily.et0_fao_evapotranspiration?.[idx] !== undefined
          ? Math.max(0, Math.round(daily.et0_fao_evapotranspiration[idx] * 10) / 10)
          : undefined,
      weatherCode: daily.weather_code?.[idx],
    });
  });

  const currentTempC =
    typeof data.current?.temperature_2m === "number"
      ? Math.round(data.current.temperature_2m * 10) / 10
      : Math.round(((days[0].tempMinC + days[0].tempMaxC) / 2) * 10) / 10;

  const currentHumidityPct =
    typeof data.current?.relative_humidity_2m === "number"
      ? Math.round(data.current.relative_humidity_2m)
      : days[0].humidityPct;

  return {
    source: "live",
    scenario: "live",
    locationName,
    fetchedAtIso,
    currentTempC,
    currentHumidityPct,
    avgTempC: computeAvgTemp(days),
    days,
  };
}

/** Deterministic weather scenarios for offline demo reliability (clearly labeled in UI). */
export function buildScenarioWeather(
  scenario: Exclude<WeatherScenario, "live">,
  locationName: string,
  startDateIso = getTodayIsoLocal()
): WeatherBundle {
  const templates: Record<
    Exclude<WeatherScenario, "live">,
    Array<Omit<ForecastDay, "date">>
  > = {
    heavy_rain: [
      { tempMinC: 21, tempMaxC: 26, humidityPct: 90, rainMm: 28, rainProbPct: 92, windKmh: 26, weatherCode: 65 },
      { tempMinC: 20, tempMaxC: 25, humidityPct: 92, rainMm: 36, rainProbPct: 95, windKmh: 29, weatherCode: 95 },
      { tempMinC: 21, tempMaxC: 27, humidityPct: 86, rainMm: 14, rainProbPct: 75, windKmh: 18, weatherCode: 63 },
      { tempMinC: 21, tempMaxC: 29, humidityPct: 78, rainMm: 4, rainProbPct: 45, windKmh: 12, weatherCode: 80 },
      { tempMinC: 20, tempMaxC: 30, humidityPct: 72, rainMm: 0, rainProbPct: 20, windKmh: 10, weatherCode: 2 },
      { tempMinC: 20, tempMaxC: 31, humidityPct: 68, rainMm: 0, rainProbPct: 10, windKmh: 9, weatherCode: 1 },
      { tempMinC: 19, tempMaxC: 31, humidityPct: 64, rainMm: 0, rainProbPct: 10, windKmh: 8, weatherCode: 0 },
    ],
    humid_blight: [
      { tempMinC: 16, tempMaxC: 22, humidityPct: 89, rainMm: 6, rainProbPct: 70, windKmh: 11, weatherCode: 53 },
      { tempMinC: 15, tempMaxC: 21, humidityPct: 92, rainMm: 8, rainProbPct: 78, windKmh: 10, weatherCode: 61 },
      { tempMinC: 16, tempMaxC: 23, humidityPct: 87, rainMm: 4, rainProbPct: 60, windKmh: 9, weatherCode: 45 },
      { tempMinC: 17, tempMaxC: 24, humidityPct: 82, rainMm: 1, rainProbPct: 35, windKmh: 8, weatherCode: 3 },
      { tempMinC: 17, tempMaxC: 25, humidityPct: 74, rainMm: 0, rainProbPct: 20, windKmh: 9, weatherCode: 2 },
      { tempMinC: 16, tempMaxC: 26, humidityPct: 66, rainMm: 0, rainProbPct: 10, windKmh: 9, weatherCode: 1 },
      { tempMinC: 16, tempMaxC: 27, humidityPct: 60, rainMm: 0, rainProbPct: 5, windKmh: 8, weatherCode: 0 },
    ],
    heatwave: [
      { tempMinC: 24, tempMaxC: 39, humidityPct: 28, rainMm: 0, rainProbPct: 5, windKmh: 16, weatherCode: 0 },
      { tempMinC: 25, tempMaxC: 41, humidityPct: 24, rainMm: 0, rainProbPct: 0, windKmh: 19, weatherCode: 0 },
      { tempMinC: 25, tempMaxC: 40, humidityPct: 26, rainMm: 0, rainProbPct: 0, windKmh: 17, weatherCode: 0 },
      { tempMinC: 24, tempMaxC: 38, humidityPct: 30, rainMm: 0, rainProbPct: 5, windKmh: 13, weatherCode: 1 },
      { tempMinC: 23, tempMaxC: 37, humidityPct: 34, rainMm: 0, rainProbPct: 10, windKmh: 12, weatherCode: 1 },
      { tempMinC: 22, tempMaxC: 36, humidityPct: 38, rainMm: 0, rainProbPct: 10, windKmh: 11, weatherCode: 2 },
      { tempMinC: 22, tempMaxC: 35, humidityPct: 40, rainMm: 0, rainProbPct: 15, windKmh: 10, weatherCode: 2 },
    ],
  };

  const days = templates[scenario].map((t, idx) =>
    ForecastDaySchema.parse({ ...t, date: addDaysIso(startDateIso, idx) })
  );

  return {
    source: "scenario",
    scenario,
    locationName,
    fetchedAtIso: new Date().toISOString(),
    currentTempC: Math.round(((days[0].tempMinC + days[0].tempMaxC) / 2) * 10) / 10,
    currentHumidityPct: days[0].humidityPct,
    avgTempC: computeAvgTemp(days),
    days,
    note: WEATHER_SCENARIO_LABELS[scenario].hint,
  };
}

function buildOfflineFallback(locationName: string): WeatherBundle {
  const start = getTodayIsoLocal();
  const base = [
    { tempMinC: 17, tempMaxC: 28, humidityPct: 58, rainMm: 0, rainProbPct: 10, windKmh: 9, weatherCode: 1 },
    { tempMinC: 18, tempMaxC: 29, humidityPct: 55, rainMm: 0, rainProbPct: 10, windKmh: 8, weatherCode: 0 },
    { tempMinC: 17, tempMaxC: 28, humidityPct: 60, rainMm: 0, rainProbPct: 15, windKmh: 10, weatherCode: 2 },
    { tempMinC: 18, tempMaxC: 29, humidityPct: 62, rainMm: 0, rainProbPct: 15, windKmh: 9, weatherCode: 2 },
    { tempMinC: 18, tempMaxC: 30, humidityPct: 56, rainMm: 0, rainProbPct: 10, windKmh: 8, weatherCode: 1 },
    { tempMinC: 17, tempMaxC: 29, humidityPct: 54, rainMm: 0, rainProbPct: 5, windKmh: 8, weatherCode: 0 },
    { tempMinC: 17, tempMaxC: 28, humidityPct: 57, rainMm: 0, rainProbPct: 10, windKmh: 9, weatherCode: 1 },
  ];
  const days = base.map((d, i) =>
    ForecastDaySchema.parse({ ...d, date: addDaysIso(start, i) })
  );
  return {
    source: "fallback",
    scenario: "live",
    locationName,
    fetchedAtIso: new Date().toISOString(),
    currentTempC: 24,
    currentHumidityPct: 58,
    avgTempC: computeAvgTemp(days),
    days,
    note: {
      en: "Offline baseline forecast shown | reconnect to refresh live Open-Meteo data.",
      hi: "ऑफ़लाइन अनुमानित मौसम दिखाया गया है | लाइव Open-Meteo डेटा हेतु इंटरनेट से जुड़ें।",
    },
  };
}

function readCachedWeather(key: string): WeatherBundle | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WeatherBundle;
    if (!Array.isArray(parsed.days) || parsed.days.length === 0) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedWeather(key: string, bundle: WeatherBundle): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(bundle));
  } catch {
    // Ignore quota errors.
  }
}

export async function fetchWeatherBundle(
  location: SavedLocation,
  scenario: WeatherScenario = "live",
  forceRefresh = false
): Promise<WeatherBundle> {
  if (scenario !== "live") {
    return buildScenarioWeather(scenario, location.name);
  }

  const key = cacheKeyFor(location.lat, location.lon);
  const cached = readCachedWeather(key);
  if (
    !forceRefresh &&
    cached &&
    Date.now() - Date.parse(cached.fetchedAtIso) < CACHE_TTL_MS
  ) {
    return { ...cached, source: "cache", locationName: location.name };
  }

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lon}` +
    `&current=temperature_2m,relative_humidity_2m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean,et0_fao_evapotranspiration` +
    `&hourly=relative_humidity_2m` +
    `&timezone=auto&forecast_days=7`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!response.ok) {
      throw new Error(`Open-Meteo HTTP ${response.status}`);
    }

    const payload = await response.json();
    const liveBundle = parseOpenMeteoResponse(
      payload,
      location.name,
      new Date().toISOString()
    );
    writeCachedWeather(key, liveBundle);
    return liveBundle;
  } catch {
    if (cached) {
      return {
        ...cached,
        source: "cache",
        locationName: location.name,
        note: {
          en: "Showing last saved forecast (network unavailable).",
          hi: "पिछला सहेजा गया मौसम दिखाया गया है (इंटरनेट अनुपलब्ध)।",
        },
      };
    }
    return buildOfflineFallback(location.name);
  }
}

export async function searchLocations(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}` +
    `&count=6&language=en&format=json`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        name: string;
        admin1?: string;
        country?: string;
        latitude: number;
        longitude: number;
      }>;
    };
    return (data.results ?? []).map((item) => ({
      name: item.name,
      admin1: item.admin1,
      country: item.country,
      lat: item.latitude,
      lon: item.longitude,
    }));
  } catch {
    return [];
  }
}
