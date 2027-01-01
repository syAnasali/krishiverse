"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Droplets,
  Minus,
  Plus,
} from "lucide-react";
import { CROPS } from "@/data/crops";
import {
  useActiveFarm,
  useLocation,
  useWeather,
  useWeatherScenario,
} from "@/hooks/useFarmState";
import { recommendCrops } from "@/lib/engines";
import { useLanguage } from "@/lib/i18n/context";
import { RECOMMEND_COPY } from "@/lib/i18n/recommend";
import type {
  AreaUnit,
  DrainageLevel,
  PhBucket,
  Season,
  SoilType,
  WaterLevel,
} from "@/lib/schemas";
import {
  AREA_UNIT_LABELS,
  formatINR,
  getDefaultSeasonTempC,
  getTodayIsoLocal,
  toAcres,
} from "@/lib/units";
import { AnimatedNumber } from "./AnimatedNumber";
import { CropArt } from "./CropArt";
import { LocationStrip } from "./LocationStrip";
import { ScoreDial } from "./ScoreDial";

const SEASONS: Season[] = ["kharif", "rabi", "zaid"];
const SOILS: SoilType[] = ["alluvial", "black", "loamy", "red", "clay", "sandy"];
const WATERS: WaterLevel[] = ["low", "medium", "high"];
const PH_OPTIONS: PhBucket[] = ["acidic", "neutral", "alkaline", "unknown"];
const DRAINAGES: DrainageLevel[] = ["poor", "moderate", "well"];
const AREA_UNITS: AreaUnit[] = ["acre", "hectare", "bigha"];

const SOIL_SWATCH: Record<SoilType, string> = {
  alluvial: "#b99c72",
  black: "#3e3730",
  loamy: "#7a5b3e",
  red: "#a45338",
  clay: "#7c7567",
  sandy: "#d2b47c",
};

function StepNum({ num }: { num: string }) {
  return (
    <span className="font-mono text-[0.74rem] font-semibold text-forest tabular">
      {num}
    </span>
  );
}

export function RecommendView() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const { farm, setFarm } = useActiveFarm();
  const { location, setLocation } = useLocation();
  const { scenario, setScenario } = useWeatherScenario();
  const { weather, loading, refresh } = useWeather(location, scenario);

  const [season, setSeason] = useState<Season>(farm?.season ?? "rabi");
  const [soilType, setSoilType] = useState<SoilType>(farm?.soilType ?? "black");
  const [waterLevel, setWaterLevel] = useState<WaterLevel>(
    farm?.waterLevel ?? "medium"
  );
  const [phBucket, setPhBucket] = useState<PhBucket>("unknown");
  const [drainage, setDrainage] = useState<DrainageLevel>("well");
  const [areaValue, setAreaValue] = useState<string>(
    String(farm?.areaValue ?? 2)
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(farm?.areaUnit ?? "acre");
  const [useLiveTemp, setUseLiveTemp] = useState(false);

  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const [pickingSlug, setPickingSlug] = useState<string | null>(null);
  const [sowingDate, setSowingDate] = useState<string>("");

  const numericArea = Math.max(0.5, Number.parseFloat(areaValue) || 1);
  const areaAcres = toAcres(numericArea, areaUnit);

  const scoredTemp =
    useLiveTemp && weather ? weather.avgTempC : getDefaultSeasonTempC(season);

  const rankings = useMemo(
    () =>
      recommendCrops(
        {
          soilType,
          season,
          waterLevel,
          phBucket,
          drainage,
          avgTempC: scoredTemp,
        },
        CROPS
      ),
    [soilType, season, waterLevel, phBucket, drainage, scoredTemp]
  );

  function bumpArea(delta: number) {
    const next = Math.max(0.5, Math.round((numericArea + delta) * 2) / 2);
    setAreaValue(String(next));
  }

  function handleActivate(slug: "wheat" | "rice" | "cotton" | "chickpea" | "tomato") {
    setFarm({
      cropSlug: slug,
      sowingDate: sowingDate || getTodayIsoLocal(),
      areaValue: numericArea,
      areaUnit,
      soilType,
      waterLevel,
      season,
      locationName: location.name,
      lat: location.lat,
      lon: location.lon,
    });
    router.push("/dashboard");
  }

  return (
    <div className="flex flex-col gap-6">
      <section className="animate-rise flex flex-col gap-2">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
          {t(RECOMMEND_COPY.eyebrow)}
        </p>
        <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-end">
          <h1 className="font-serif text-[2.1rem] leading-[1.08] font-normal tracking-[-0.02em] text-ink sm:text-[2.7rem]">
            {t(RECOMMEND_COPY.title)}
          </h1>
          <p className="max-w-md text-[0.9rem] leading-relaxed text-muted lg:text-right">
            {lang === "en"
              ? "Select steps 01 to 05 on the left. Crops re-rank live beside your plot."
              : "बाईं ओर चरण 01 से 05 चुनें | दाईं ओर फसलें तुरंत रैंक होंगी।"}
          </p>
        </div>
      </section>

      <LocationStrip
        location={location}
        onLocationChange={setLocation}
        scenario={scenario}
        onScenarioChange={setScenario}
        weather={weather}
        loading={loading}
        onRefresh={refresh}
        onSuggestSoil={(soil) => setSoilType(soil)}
      />

      {/* Open broadsheet 2-column layout (zero white box wrapper!) */}
      <div className="grid grid-cols-1 gap-10 pt-2 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-12">
        {/* LEFT: Prominent tactile inputs directly on paper with right hairline divider */}
        <aside className="animate-rise stagger-1 flex flex-col gap-6 lg:sticky lg:top-20 lg:border-r lg:border-rule lg:pr-8">
          <fieldset className="border-t border-ink/80 pt-3">
            <legend className="flex items-center gap-2 pr-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink">
              <StepNum num="01" />
              {t(RECOMMEND_COPY.fields.season)}
            </legend>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {SEASONS.map((key) => {
                const active = season === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSeason(key)}
                    aria-pressed={active}
                    className={`cursor-pointer border-b-[2px] px-1 py-2 text-left transition-colors ${
                      active
                        ? "border-forest text-forest"
                        : "border-rule text-ink hover:border-rule-strong"
                    }`}
                  >
                    <span className="flex items-center justify-between text-[0.86rem] font-semibold">
                      {t(RECOMMEND_COPY.seasons[key].label)}
                      {active && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </span>
                    <span
                      className={`mt-0.5 block text-[0.72rem] ${
                        active ? "text-forest/75" : "text-subtle"
                      }`}
                    >
                      {t(RECOMMEND_COPY.seasons[key].hint)}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="border-t border-rule pt-3">
            <legend className="flex items-center gap-2 pr-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink">
              <StepNum num="02" />
              {t(RECOMMEND_COPY.fields.soil)}
            </legend>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {SOILS.map((key) => {
                const active = soilType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSoilType(key)}
                    aria-pressed={active}
                    className={`flex cursor-pointer items-center gap-2.5 border-l-2 py-1.5 pl-2.5 text-left transition-colors ${
                      active
                        ? "border-forest bg-linen/70 text-forest"
                        : "border-rule hover:border-rule-strong"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: SOIL_SWATCH[key] }}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-[0.83rem] font-semibold ${
                          active ? "text-forest" : "text-ink"
                        }`}
                      >
                        {t(RECOMMEND_COPY.soils[key].label)}
                      </span>
                      <span className="block truncate text-[0.7rem] text-subtle">
                        {t(RECOMMEND_COPY.soils[key].hint)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="border-t border-rule pt-3">
            <legend className="flex items-center gap-2 pr-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink">
              <StepNum num="03" />
              {t(RECOMMEND_COPY.fields.water)}
            </legend>
            <div className="mt-3 flex flex-col gap-1.5">
              {WATERS.map((key, idx) => {
                const active = waterLevel === key;
                const drops = idx + 1;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setWaterLevel(key)}
                    aria-pressed={active}
                    className={`flex cursor-pointer items-center justify-between border-b py-2 text-left transition-colors ${
                      active
                        ? "border-forest text-forest"
                        : "border-rule/75 text-ink hover:border-rule-strong"
                    }`}
                  >
                    <div>
                      <span className="block text-[0.86rem] font-semibold">
                        {t(RECOMMEND_COPY.water[key].label)}
                      </span>
                      <span
                        className={`block text-[0.72rem] ${
                          active ? "text-forest/75" : "text-subtle"
                        }`}
                      >
                        {t(RECOMMEND_COPY.water[key].hint)}
                      </span>
                    </div>
                    <span className="flex shrink-0 items-center gap-0.5">
                      {Array.from({ length: drops }).map((_, i) => (
                        <Droplets
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            active ? "text-forest" : "text-muted"
                          }`}
                          strokeWidth={2}
                        />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-3 border-t border-rule pt-3">
            <p className="flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink">
              <StepNum num="04" />
              {lang === "en" ? "pH & field drainage" : "pH व जल निकासी"}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {PH_OPTIONS.map((key) => {
                const active = phBucket === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPhBucket(key)}
                    aria-pressed={active}
                    className={`cursor-pointer border-b-2 pb-1 text-left text-[0.8rem] font-medium transition-colors ${
                      active
                        ? "border-forest font-semibold text-forest"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {t(RECOMMEND_COPY.ph[key])}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {DRAINAGES.map((key) => {
                const active = drainage === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDrainage(key)}
                    aria-pressed={active}
                    className={`cursor-pointer border-b-2 pb-1 text-left text-[0.78rem] font-medium transition-colors ${
                      active
                        ? "border-forest font-semibold text-forest"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {t(RECOMMEND_COPY.drainage[key])}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-rule pt-3">
            <label
              htmlFor="farm-area-input"
              className="flex items-center gap-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-ink"
            >
              <StepNum num="05" />
              {t(RECOMMEND_COPY.fields.area)}
            </label>

            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => bumpArea(-0.5)}
                aria-label="Decrease area"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[3px] border border-rule-strong text-ink hover:border-forest hover:text-forest"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="farm-area-input"
                type="number"
                min="0.1"
                step="0.5"
                value={areaValue}
                onChange={(e) => setAreaValue(e.target.value)}
                className="h-9 w-20 rounded-[3px] border border-rule-strong bg-transparent text-center font-mono text-[1rem] font-semibold text-ink tabular focus:border-forest focus:outline-none"
              />
              <button
                type="button"
                onClick={() => bumpArea(0.5)}
                aria-label="Increase area"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[3px] border border-rule-strong text-ink hover:border-forest hover:text-forest"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2.5 flex gap-4 text-[0.82rem]">
              {AREA_UNITS.map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setAreaUnit(unit)}
                  className={`cursor-pointer border-b-[2px] pb-0.5 font-medium transition-colors ${
                    areaUnit === unit
                      ? "border-forest text-forest"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t(AREA_UNIT_LABELS[unit])}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-rule/70 pt-2.5 text-[0.76rem] text-muted">
              <span>
                {t(RECOMMEND_COPY.results.tempNote)}:{" "}
                <strong className="font-mono text-ink tabular">
                  ~{Math.round(scoredTemp)}°C
                </strong>
              </span>
              {weather && (
                <button
                  type="button"
                  onClick={() => setUseLiveTemp((v) => !v)}
                  className="cursor-pointer font-medium text-forest underline underline-offset-2"
                >
                  {useLiveTemp
                    ? t(RECOMMEND_COPY.results.useSeasonTemp)
                    : t(RECOMMEND_COPY.results.useLiveTemp)}
                </button>
              )}
            </div>
          </div>
        </aside>

        {/* RIGHT: Clean open hairline ledger rows (no boxed card stack!) */}
        <section aria-labelledby="rankings-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink/80 pb-3">
            <h2
              id="rankings-heading"
              className="font-serif text-[1.5rem] font-normal text-ink"
            >
              {t(RECOMMEND_COPY.results.heading)}
            </h2>
            <p className="text-[0.82rem] text-muted">
              {t(RECOMMEND_COPY.soils[soilType].label)} |{" "}
              {t(RECOMMEND_COPY.seasons[season].label)} |{" "}
              {t(RECOMMEND_COPY.water[waterLevel].label)} |{" "}
              <strong className="font-mono text-ink tabular">
                {numericArea} {t(AREA_UNIT_LABELS[areaUnit])}
              </strong>
            </p>
          </div>

          <ol className="divide-y divide-rule border-b border-rule">
            {rankings.map((item, idx) => {
              const { crop, score, fitLabel, breakdown, reasons, cautions } = item;
              const isExpanded = expandedSlug === crop.slug;
              const isPicking = pickingSlug === crop.slug;
              const isActiveCrop = farm?.cropSlug === crop.slug;
              const isTop = idx === 0;
              const totalFarmProfit = Math.round(
                item.estimatedProfitPerAcre * areaAcres
              );

              const dialTone =
                fitLabel === "strong" || fitLabel === "good"
                  ? "forest"
                  : fitLabel === "moderate"
                    ? "ochre"
                    : "brick";

              return (
                <li
                  key={crop.slug}
                  className={`py-6 transition-colors ${
                    isTop
                      ? "border-l-[3px] border-forest bg-linen/50 pl-4 pr-3 sm:pl-5 sm:pr-4"
                      : "pl-1"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex items-center gap-3 sm:block">
                      <span className="font-mono text-[0.78rem] font-semibold text-subtle tabular sm:hidden">
                        #{idx + 1}
                      </span>
                      <CropArt
                        slug={crop.slug}
                        rounded="rounded-[3px]"
                        className="h-20 w-24 sm:h-24 sm:w-28"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <span className="hidden font-mono text-[0.8rem] text-subtle tabular sm:inline">
                              {String(idx + 1).padStart(2, "0")}
                            </span>
                            <h3 className="font-serif text-[1.5rem] leading-tight text-ink">
                              {t(crop.name)}
                            </h3>
                            <span
                              className={`text-[0.7rem] font-semibold uppercase tracking-[0.09em] ${
                                fitLabel === "strong" || fitLabel === "good"
                                  ? "text-forest"
                                  : fitLabel === "moderate"
                                    ? "text-ochre"
                                    : "text-brick"
                              }`}
                            >
                              {isTop
                                ? lang === "en"
                                  ? "Best fit"
                                  : "सबसे उपयुक्त"
                                : t(RECOMMEND_COPY.fitLabels[fitLabel])}
                            </span>
                            {isActiveCrop && (
                              <span className="inline-flex items-center gap-1 text-[0.74rem] font-semibold text-forest">
                                <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                                {t(RECOMMEND_COPY.results.activeBadge)}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[0.88rem] text-muted">
                            {t(crop.tagline)}
                          </p>
                        </div>

                        <ScoreDial score={score} tone={dialTone} />
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-rule/75 pt-2.5 text-[0.82rem] text-muted tabular">
                        <span>
                          {t(RECOMMEND_COPY.results.estProfit)}:{" "}
                          <AnimatedNumber
                            value={totalFarmProfit}
                            format={formatINR}
                            durationMs={500}
                            className={`font-mono font-semibold ${
                              totalFarmProfit >= 0 ? "text-forest" : "text-brick"
                            }`}
                          />
                        </span>
                        <span>
                          {t(RECOMMEND_COPY.results.duration)}:{" "}
                          <strong className="font-medium text-ink">
                            {t(crop.suitability.durationRangeLabel)}
                          </strong>
                        </span>
                        <span>
                          {t(RECOMMEND_COPY.results.seedRate)}:{" "}
                          <strong className="font-medium text-ink">
                            {t(crop.suitability.seedRatePerAcre)}
                          </strong>
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2 md:gap-5">
                        {reasons.length > 0 && (
                          <ul className="space-y-1 text-[0.84rem] text-ink/90">
                            {reasons.slice(0, 3).map((r) => (
                              <li key={r.en} className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest"
                                  strokeWidth={2.4}
                                />
                                <span>{t(r)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {cautions.length > 0 && (
                          <ul className="space-y-1 text-[0.84rem] text-ochre">
                            {cautions.slice(0, 2).map((c) => (
                              <li key={c.en} className="flex items-start gap-2">
                                <span
                                  aria-hidden="true"
                                  className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-ochre"
                                />
                                <span>{t(c)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-5">
                        {!isPicking ? (
                          <button
                            type="button"
                            onClick={() => {
                              setSowingDate(getTodayIsoLocal());
                              setPickingSlug(crop.slug);
                            }}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-[3px] px-4 py-2 text-[0.86rem] font-semibold transition-all active:scale-[0.97] ${
                              isTop
                                ? "bg-forest text-paper hover:bg-forest-hover"
                                : "border border-forest text-forest hover:bg-forest hover:text-paper"
                            }`}
                          >
                            {t(RECOMMEND_COPY.results.growThis)}
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2.5 border-l-2 border-forest pl-3">
                            <label
                              htmlFor={`sow-${crop.slug}`}
                              className="text-[0.8rem] font-medium text-ink"
                            >
                              {t(RECOMMEND_COPY.results.sowingDateLabel)}
                            </label>
                            <input
                              id={`sow-${crop.slug}`}
                              type="date"
                              value={sowingDate}
                              onChange={(e) => setSowingDate(e.target.value)}
                              className="border-b border-ink/60 bg-transparent pb-0.5 font-mono text-[0.84rem] text-ink focus:border-forest focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleActivate(crop.slug)}
                              className="cursor-pointer rounded-[3px] bg-forest px-3 py-1.5 text-[0.82rem] font-semibold text-paper hover:bg-forest-hover"
                            >
                              {t(RECOMMEND_COPY.results.startPlan)}
                            </button>
                            <button
                              type="button"
                              onClick={() => setPickingSlug(null)}
                              className="cursor-pointer text-[0.8rem] text-muted hover:text-ink"
                            >
                              {t(RECOMMEND_COPY.results.cancel)}
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSlug(isExpanded ? null : crop.slug)
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex cursor-pointer items-center gap-1 border-b border-rule-strong pb-0.5 text-[0.82rem] font-medium text-muted transition-colors hover:border-forest hover:text-ink"
                        >
                          {isExpanded
                            ? t(RECOMMEND_COPY.results.hideBreakdown)
                            : t(RECOMMEND_COPY.results.breakdown)}
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            strokeWidth={2}
                          />
                        </button>
                      </div>

                      <div className="kv-collapse" data-open={isExpanded}>
                        <div>
                          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-rule pt-3 sm:grid-cols-3">
                            {(
                              [
                                ["soil", breakdown.soil, 30],
                                ["seasonTemp", breakdown.seasonTemp, 25],
                                ["water", breakdown.water, 25],
                                ["ph", breakdown.ph, 10],
                                ["drainage", breakdown.drainage, 10],
                              ] as const
                            ).map(([key, value, max]) => (
                              <div key={key} className="min-w-0">
                                <dt className="flex items-baseline justify-between gap-2 text-[0.74rem] text-muted">
                                  <span>
                                    {t(RECOMMEND_COPY.results.scoreParts[key])}
                                  </span>
                                  <span className="shrink-0 font-mono font-medium text-ink tabular">
                                    {value}/{max}
                                  </span>
                                </dt>
                                <div className="mt-1 h-[3px] w-full bg-rule">
                                  <div
                                    className="h-full bg-forest transition-all duration-500"
                                    style={{
                                      width: `${Math.round((value / max) * 100)}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            ))}
                          </dl>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-4 text-[0.76rem] text-subtle">
            {lang === "en"
              ? "Profit estimates use indicative per-acre costs, average yield, and baseline mandi/MSP prices. Adjust exact local rates in Profit."
              : "मुनाफ़ा अनुमान औसत उपज, लागत और अनुमानित MSP/मंडी भाव पर आधारित है। अपनी स्थानीय दरें मुनाफ़ा भाग में बदल सकते हैं।"}
          </p>
        </section>
      </div>
    </div>
  );
}
