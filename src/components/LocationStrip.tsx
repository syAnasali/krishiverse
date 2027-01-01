"use client";

import { useState } from "react";
import {
  ChevronDown,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { DISTRICT_PRESETS } from "@/data/districts";
import { useLanguage } from "@/lib/i18n/context";
import type { SoilType } from "@/lib/schemas";
import type { SavedLocation, WeatherScenario } from "@/lib/storage";
import {
  WEATHER_SCENARIO_LABELS,
  describeWeatherCode,
  searchLocations,
  type GeocodingResult,
  type WeatherBundle,
} from "@/lib/weather";
import { WeatherIcon } from "./WeatherIcon";

interface LocationStripProps {
  location: SavedLocation;
  onLocationChange: (next: SavedLocation) => void;
  scenario: WeatherScenario;
  onScenarioChange: (next: WeatherScenario) => void;
  weather: WeatherBundle | null;
  loading: boolean;
  onRefresh: () => void;
  onSuggestSoil?: (soil: SoilType) => void;
}

const SCENARIO_ORDER: WeatherScenario[] = [
  "live",
  "heavy_rain",
  "humid_blight",
  "heatwave",
];

export function LocationStrip({
  location,
  onLocationChange,
  scenario,
  onScenarioChange,
  weather,
  loading,
  onRefresh,
  onSuggestSoil,
}: LocationStripProps) {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const today = weather?.days[0];
  const condition = describeWeatherCode(today?.weatherCode);

  const sourceLabel =
    scenario !== "live"
      ? t(WEATHER_SCENARIO_LABELS[scenario].label)
      : weather?.source === "live"
        ? lang === "en"
          ? "Live"
          : "लाइव"
        : weather?.source === "cache"
          ? lang === "en"
            ? "Cached"
            : "सहेजा डेटा"
          : lang === "en"
            ? "Offline baseline"
            : "ऑफ़लाइन अनुमान";

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim().length < 2) return;
    setSearching(true);
    const found = await searchLocations(query);
    setResults(found);
    setSearching(false);
  }

  function handleUseGps() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus(
        lang === "en" ? "GPS unavailable in browser" : "ब्राउज़र में GPS उपलब्ध नहीं"
      );
      return;
    }
    setGpsStatus(lang === "en" ? "Locating..." : "खोज रहे हैं...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onLocationChange({
          name: lang === "en" ? "My Location" : "मेरा स्थान",
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4)),
          source: "gps",
        });
        setGpsStatus(null);
        setOpen(false);
      },
      () => {
        setGpsStatus(
          lang === "en"
            ? "Permission denied | pick a district below"
            : "अनुमति अस्वीकृत | नीचे से जिला चुनें"
        );
      },
      { timeout: 7000 }
    );
  }

  return (
    <div className="border-y border-rule py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5 text-[0.85rem]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="inline-flex cursor-pointer items-center gap-1.5 border-b border-forest/60 pb-0.5 font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
          >
            <MapPin className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{location.name}</span>
            {location.region && (
              <span className="hidden opacity-75 font-normal sm:inline">
                , {location.region}
              </span>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
              strokeWidth={2}
            />
          </button>

          {loading && !weather ? (
            <span className="text-subtle">
              {lang === "en" ? "Loading weather..." : "मौसम लोड हो रहा है..."}
            </span>
          ) : (
            weather && (
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-0.5 text-muted tabular">
                <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                  <WeatherIcon
                    kind={condition.icon}
                    className={`h-4 w-4 ${
                      condition.icon === "sun" ? "text-ochre" : "text-forest"
                    }`}
                  />
                  {Math.round(weather.currentTempC)}°C
                </span>
                <span>{t(condition.label)}</span>
                <span>
                  {lang === "en" ? "Humidity" : "नमी"} {weather.currentHumidityPct}%
                </span>
                {today && today.rainMm > 0 && (
                  <span className="font-medium text-forest">{today.rainMm} mm</span>
                )}
              </div>
            )
          )}
        </div>

        <div className="flex items-center gap-3 text-[0.78rem]">
          <span
            className={`inline-flex items-center gap-1.5 font-medium ${
              scenario !== "live"
                ? "text-ochre"
                : weather?.source === "live"
                  ? "text-forest"
                  : "text-muted"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                scenario !== "live"
                  ? "bg-ochre"
                  : weather?.source === "live"
                    ? "bg-forest"
                    : "bg-subtle"
              }`}
            />
            {sourceLabel}
          </span>

          <button
            type="button"
            onClick={onRefresh}
            title={lang === "en" ? "Refresh weather" : "मौसम रीफ्रेश करें"}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[3px] text-muted transition-colors hover:bg-linen hover:text-forest"
          >
            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className={`cursor-pointer border-b-[1.5px] pb-0.5 font-semibold transition-colors ${
              open
                ? "border-forest text-forest"
                : "border-ink/60 text-ink hover:border-forest hover:text-forest"
            }`}
          >
            {open
              ? lang === "en"
                ? "Close"
                : "बंद करें"
              : lang === "en"
                ? "Change location / Demo"
                : "स्थान / डेमो बदलें"}
          </button>
        </div>
      </div>

      {/* Smooth collapsible open drawer */}
      <div className="kv-collapse" data-open={open}>
        <div>
          <div className="mt-4 grid grid-cols-1 gap-7 border-t border-rule pt-4 lg:grid-cols-[1.05fr_1.15fr_0.85fr]">
            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-ink">
                {lang === "en" ? "Search city or town" : "शहर या कस्बा खोजें"}
              </p>
              <form
                onSubmit={handleSearch}
                className="mt-2 flex items-center gap-2 border-b border-ink/60 pb-2 focus-within:border-forest"
              >
                <Search className="h-4 w-4 shrink-0 text-subtle" strokeWidth={1.8} />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    lang === "en" ? "e.g., Nashik, Karnal, Jaipur" : "जैसे: नासिक, करनाल, जयपुर"
                  }
                  className="w-full bg-transparent text-[0.88rem] text-ink placeholder:text-subtle/80 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setResults([]);
                    }}
                    className="cursor-pointer text-subtle hover:text-ink"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="submit"
                  disabled={searching}
                  className="cursor-pointer bg-forest px-3 py-1 text-[0.76rem] font-semibold text-paper hover:bg-forest-hover disabled:opacity-50"
                >
                  {searching ? "..." : lang === "en" ? "Search" : "खोजें"}
                </button>
              </form>

              {results.length > 0 && (
                <ul className="mt-2 divide-y divide-rule/70 border-b border-rule">
                  {results.map((r) => (
                    <li key={`${r.name}-${r.lat}-${r.lon}`}>
                      <button
                        type="button"
                        onClick={() => {
                          onLocationChange({
                            name: r.name,
                            region: r.admin1 ?? r.country,
                            lat: Number(r.lat.toFixed(4)),
                            lon: Number(r.lon.toFixed(4)),
                            source: "search",
                          });
                          setResults([]);
                          setQuery("");
                          setOpen(false);
                        }}
                        className="flex w-full cursor-pointer items-center justify-between py-2 text-left text-[0.84rem] text-ink hover:text-forest"
                      >
                        <span className="font-medium">{r.name}</span>
                        <span className="text-[0.74rem] text-subtle">
                          {[r.admin1, r.country].filter(Boolean).join(", ")}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <button
                type="button"
                onClick={handleUseGps}
                className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-[0.8rem] font-semibold text-forest underline underline-offset-4 hover:text-forest-hover"
              >
                <LocateFixed className="h-3.5 w-3.5" strokeWidth={1.9} />
                {lang === "en" ? "Use my current GPS" : "मेरा वर्तमान GPS उपयोग करें"}
              </button>
              {gpsStatus && (
                <p className="mt-1.5 text-[0.76rem] text-ochre">{gpsStatus}</p>
              )}
            </div>

            <div>
              <p className="text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-ink">
                {lang === "en" ? "Quick farming districts" : "प्रमुख कृषि जिले"}
              </p>
              <div className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2 text-[0.82rem]">
                {DISTRICT_PRESETS.slice(0, 12).map((d) => {
                  const selected = location.name === d.name.en;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        onLocationChange({
                          name: d.name.en,
                          region: d.state.en,
                          lat: d.lat,
                          lon: d.lon,
                          source: "preset",
                        });
                        onSuggestSoil?.(d.commonSoil);
                        setOpen(false);
                      }}
                      className={`cursor-pointer truncate border-b pb-0.5 text-left transition-colors ${
                        selected
                          ? "border-forest font-semibold text-forest"
                          : "border-transparent text-muted hover:border-rule-strong hover:text-ink"
                      }`}
                    >
                      {t(d.name)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-l-[2px] border-ochre pl-4">
              <p className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-ochre">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
                {lang === "en" ? "Demo weather preview" : "डेमो मौसम प्रीव्यू"}
              </p>
              <p className="mt-1 text-[0.74rem] text-muted">
                {lang === "en"
                  ? "Preview how rain, blight & heatwave alerts respond."
                  : "बारिश, झुलसा और गर्मी अलर्ट का लाइव परीक्षण करें।"}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {SCENARIO_ORDER.map((key) => {
                  const active = scenario === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        onScenarioChange(key);
                        setOpen(false);
                      }}
                      className={`cursor-pointer border-b-[2px] px-1 py-1 text-left text-[0.78rem] font-medium transition-colors ${
                        active
                          ? key === "live"
                            ? "border-forest font-semibold text-forest"
                            : "border-ochre font-semibold text-ochre"
                          : "border-transparent text-muted hover:text-ink"
                      }`}
                    >
                      {t(WEATHER_SCENARIO_LABELS[key].label)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
