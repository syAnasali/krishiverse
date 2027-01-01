"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  ChevronDown,
  Droplets,
  ShieldAlert,
  SlidersHorizontal,
  Wind,
  X,
} from "lucide-react";
import { CROPS, getCropBySlug } from "@/data/crops";
import {
  useActiveFarm,
  useChecklists,
  useLocation,
  useTodayIso,
  useWeather,
  useWeatherScenario,
} from "@/hooks/useFarmState";
import { buildDailyPlan, scanDiseaseRisks } from "@/lib/engines";
import { useLanguage } from "@/lib/i18n/context";
import { DASHBOARD_COPY, riskLabel } from "@/lib/i18n/dashboard";
import type { AreaUnit, CropSlug } from "@/lib/schemas";
import {
  AREA_UNIT_LABELS,
  addDaysIso,
  formatNumber,
  getTodayIsoLocal,
  toAcres,
} from "@/lib/units";
import { describeWeatherCode } from "@/lib/weather";
import { AnimatedNumber } from "./AnimatedNumber";
import { CropArt } from "./CropArt";
import { LocationStrip } from "./LocationStrip";
import {
  RiskPulseDot,
  WeatherAmbient,
  deriveAmbientMode,
} from "./WeatherAmbient";
import { WeatherIcon } from "./WeatherIcon";

const AREA_UNITS: AreaUnit[] = ["acre", "hectare", "bigha"];

function formatShortDay(isoDate: string, index: number, lang: "en" | "hi"): string {
  if (index === 0) return lang === "en" ? "Today" : "आज";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    weekday: "short",
    timeZone: "UTC",
  }).format(dt);
}

function formatReadableDate(isoDate: string, lang: "en" | "hi"): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y || 2026, (m || 1) - 1, d || 1));
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(dt);
}

export function DashboardView() {
  const { lang, t } = useLanguage();
  const { farm, setFarm } = useActiveFarm();
  const { location, setLocation } = useLocation();
  const { scenario, setScenario } = useWeatherScenario();
  const { weather, loading, refresh } = useWeather(location, scenario);
  const { checklistMap, toggleItem } = useChecklists();
  const todayIso = useTodayIso();

  const [quickSlug, setQuickSlug] = useState<CropSlug>("tomato");
  const [quickDaysAgo, setQuickDaysAgo] = useState<number>(60);
  const [quickArea, setQuickArea] = useState<string>("2");
  const [quickUnit, setQuickUnit] = useState<AreaUnit>("acre");

  const [editing, setEditing] = useState(false);
  const [previewStageId, setPreviewStageId] = useState<string | null>(null);
  const [openAlertId, setOpenAlertId] = useState<string | null>(null);

  const crop = farm ? getCropBySlug(farm.cropSlug) ?? null : null;

  const plan = useMemo(() => {
    if (!crop || !farm || !todayIso) return null;
    return buildDailyPlan(
      crop,
      farm.sowingDate,
      todayIso,
      toAcres(farm.areaValue, farm.areaUnit),
      weather?.days
    );
  }, [crop, farm, todayIso, weather]);

  const activeStage = useMemo(() => {
    if (!crop || !plan) return null;
    if (previewStageId) {
      return crop.stages.find((s) => s.id === previewStageId) ?? plan.currentStage;
    }
    return plan.currentStage;
  }, [crop, plan, previewStageId]);

  const riskScan = useMemo(() => {
    if (!crop || !activeStage) return null;
    return scanDiseaseRisks(crop, activeStage.id, weather?.days ?? []);
  }, [crop, activeStage, weather]);

  const highOrModAlerts = useMemo(
    () => (riskScan ? riskScan.alerts.filter((a) => a.riskLevel !== "low") : []),
    [riskScan]
  );

  // Empty state directly on open paper canvas
  if (!farm || !crop) {
    return (
      <div className="flex flex-col gap-6">
        <section className="animate-rise">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
            {t(DASHBOARD_COPY.eyebrow)}
          </p>
          <h1 className="mt-2 font-serif text-[2.15rem] leading-[1.1] font-normal text-ink sm:text-[2.75rem]">
            {t(DASHBOARD_COPY.empty.title)}
          </h1>
          <p className="mt-2 max-w-2xl text-[0.96rem] text-muted">
            {t(DASHBOARD_COPY.empty.subtitle)}
          </p>
        </section>

        <LocationStrip
          location={location}
          onLocationChange={setLocation}
          scenario={scenario}
          onScenarioChange={setScenario}
          weather={weather}
          loading={loading}
          onRefresh={refresh}
        />

        <section className="animate-rise stagger-1 border-t border-ink/80 pt-5">
          <p className="text-[0.76rem] font-semibold uppercase tracking-[0.11em] text-ink">
            {t(DASHBOARD_COPY.empty.orQuick)}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CROPS.map((item) => {
              const selected = quickSlug === item.slug;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => setQuickSlug(item.slug)}
                  className={`cursor-pointer border-b-[3px] pb-3 text-left transition-all ${
                    selected
                      ? "border-forest"
                      : "border-rule opacity-80 hover:border-rule-strong hover:opacity-100"
                  }`}
                >
                  <CropArt slug={item.slug} rounded="rounded-[3px]" className="h-24 w-full" />
                  <span className="mt-2 block font-serif text-[1.18rem] text-ink">
                    {t(item.name)}
                  </span>
                  <span className="text-[0.74rem] text-subtle">
                    {t(item.suitability.durationRangeLabel)}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 border-t border-rule pt-5 sm:grid-cols-2">
            <div>
              <p className="text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-subtle">
                {lang === "en" ? "Crop age today" : "आज फसल की उम्र"}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[0, 25, 60, 95].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setQuickDaysAgo(days)}
                    className={`cursor-pointer rounded-[3px] border px-3 py-1.5 text-[0.82rem] font-medium tabular transition-colors ${
                      quickDaysAgo === days
                        ? "border-forest bg-forest text-paper"
                        : "border-rule text-ink hover:border-forest"
                    }`}
                  >
                    {days === 0
                      ? lang === "en"
                        ? "Just sown"
                        : "आज बोई"
                      : lang === "en"
                        ? `${days}d ago`
                        : `${days} दिन पहले`}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="quick-area"
                className="text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-subtle"
              >
                {t(DASHBOARD_COPY.header.area)}
              </label>
              <div className="mt-2.5 flex flex-wrap items-center gap-3">
                <input
                  id="quick-area"
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={quickArea}
                  onChange={(e) => setQuickArea(e.target.value)}
                  className="h-9 w-24 border-b border-ink/60 bg-transparent font-mono text-[1rem] text-ink tabular focus:border-forest focus:outline-none"
                />
                {AREA_UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setQuickUnit(u)}
                    className={`cursor-pointer border-b-2 pb-0.5 text-[0.82rem] font-medium ${
                      quickUnit === u
                        ? "border-forest text-forest"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {t(AREA_UNIT_LABELS[u])}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => {
                const baseToday = getTodayIsoLocal();
                setFarm({
                  cropSlug: quickSlug,
                  sowingDate: addDaysIso(baseToday, -quickDaysAgo),
                  areaValue: Math.max(0.1, Number.parseFloat(quickArea) || 1),
                  areaUnit: quickUnit,
                  locationName: location.name,
                  lat: location.lat,
                  lon: location.lon,
                });
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] bg-forest px-5 py-2.5 text-[0.92rem] font-semibold text-paper hover:bg-forest-hover"
            >
              {t(DASHBOARD_COPY.empty.startBtn)}
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>

            <Link
              href="/recommend"
              className="border-b border-ink/60 pb-0.5 text-[0.9rem] font-medium text-ink hover:border-forest hover:text-forest"
            >
              {t(DASHBOARD_COPY.empty.findBest)}
            </Link>
          </div>
        </section>
      </div>
    );
  }

  if (!plan || !activeStage || !riskScan) {
    return (
      <div className="py-10 text-[0.9rem] text-muted">
        {lang === "en" ? "Loading field plan..." : "खेत योजना लोड हो रही है..."}
      </div>
    );
  }

  const areaAcres = toAcres(farm.areaValue, farm.areaUnit);
  const stageDosDone = activeStage.dos.filter(
    (_, idx) => checklistMap[`${crop.slug}:${activeStage.id}:do:${idx}`]
  ).length;
  const dosPct = Math.round((stageDosDone / Math.max(1, activeStage.dos.length)) * 100);

  const isPreviewing =
    previewStageId !== null && previewStageId !== plan.currentStage.id;

  const todayForecast = weather?.days[0];
  const todayDesc = describeWeatherCode(todayForecast?.weatherCode);
  const ambientMode = deriveAmbientMode(
    todayDesc.icon,
    todayForecast?.tempMaxC,
    todayForecast?.humidityPct
  );

  const bannerBg =
    ambientMode === "rain"
      ? "bg-[#1d3932]"
      : ambientMode === "heat"
        ? "bg-[#4a2e14]"
        : ambientMode === "mist"
          ? "bg-[#2b4238]"
          : "bg-forest";

  const irrigationStripe =
    plan.irrigation.action === "pause"
      ? "border-ochre"
      : plan.irrigation.action === "irrigate"
        ? "border-forest"
        : "border-rule-strong";

  const sprayStripe =
    riskScan.sprayWindow.status === "avoid"
      ? "border-brick"
      : riskScan.sprayWindow.status === "caution"
        ? "border-ochre"
        : "border-forest";

  return (
    <div className="flex flex-col gap-6">
      {/* Live atmospheric crop header banner */}
      <section
        className={`animate-rise relative overflow-hidden px-5 py-7 text-paper transition-colors duration-700 sm:px-8 ${bannerBg}`}
      >
        <WeatherAmbient mode={ambientMode} />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4 sm:gap-5">
            <CropArt
              slug={crop.slug}
              rounded="rounded-[3px]"
              className="h-20 w-24 border border-paper/25 sm:h-24 sm:w-28"
            />
            <div className="min-w-0">
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#ecd8a4]">
                {t(DASHBOARD_COPY.eyebrow)}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h1 className="font-serif text-[2.1rem] leading-[1.08] font-normal text-paper sm:text-[2.7rem]">
                  {t(crop.name)}
                </h1>
                <span className="font-mono text-[0.9rem] text-[#f4e6bf] tabular">
                  {t(DASHBOARD_COPY.header.dayLabel)}{" "}
                  <AnimatedNumber value={plan.cropAgeDays} durationMs={480} />{" "}
                  {t(DASHBOARD_COPY.header.ofLabel)} {plan.durationDays}
                </span>
              </div>
              <p className="mt-1 text-[0.88rem] text-paper/85 tabular">
                {farm.areaValue} {t(AREA_UNIT_LABELS[farm.areaUnit])} |{" "}
                {plan.isPreSowing
                  ? t(DASHBOARD_COPY.header.preSowing)
                  : plan.isHarvestReady
                    ? t(DASHBOARD_COPY.header.harvestReady)
                    : `${t(DASHBOARD_COPY.header.harvestIn)} ${plan.daysUntilHarvest} ${t(DASHBOARD_COPY.header.daysUnit)} (${formatReadableDate(plan.harvestDateIso, lang)})`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[0.84rem]">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-[#fcfbf7] px-3.5 py-2 font-semibold text-forest transition-colors hover:bg-[#f4e8ca]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
              {editing
                ? t(DASHBOARD_COPY.header.closeEdit)
                : t(DASHBOARD_COPY.header.editField)}
            </button>

            <Link
              href="/storage"
              className="border-b border-paper/55 pb-0.5 font-medium text-paper hover:border-[#f4e6bf] hover:text-[#f4e6bf]"
            >
              {t(DASHBOARD_COPY.header.storageLink)} →
            </Link>

            <Link
              href="/profit"
              className="border-b border-paper/55 pb-0.5 font-medium text-paper hover:border-[#f4e6bf] hover:text-[#f4e6bf]"
            >
              {t(DASHBOARD_COPY.header.profitLink)} →
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-5">
          <div className="flex items-center justify-between text-[0.74rem] text-paper/80 tabular">
            <span>{t(plan.currentStage.name)}</span>
            <span>{plan.progressPct}%</span>
          </div>
          <div className="mt-1.5 h-[3px] w-full bg-paper/20">
            <div
              className="h-full bg-[#ebc06a] transition-all duration-700"
              style={{ width: `${plan.progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Smooth collapsible Edit field bar */}
      <div className="kv-collapse" data-open={editing}>
        <div>
          <section className="grid grid-cols-1 gap-5 border-b border-rule bg-linen/50 px-4 py-4 sm:grid-cols-3 sm:px-6">
            <div>
              <label
                htmlFor="edit-crop"
                className="block text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-subtle"
              >
                {t(DASHBOARD_COPY.header.crop)}
              </label>
              <select
                id="edit-crop"
                value={farm.cropSlug}
                onChange={(e) => {
                  setPreviewStageId(null);
                  setFarm({ ...farm, cropSlug: e.target.value as CropSlug });
                }}
                className="mt-1.5 w-full border-b border-ink/60 bg-transparent pb-1.5 text-[0.92rem] text-ink focus:border-forest focus:outline-none"
              >
                {CROPS.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {t(item.name)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-sowing"
                className="block text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-subtle"
              >
                {t(DASHBOARD_COPY.header.sowingDate)}
              </label>
              <input
                id="edit-sowing"
                type="date"
                value={farm.sowingDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setPreviewStageId(null);
                    setFarm({ ...farm, sowingDate: e.target.value });
                  }
                }}
                className="mt-1.5 w-full border-b border-ink/60 bg-transparent pb-1.5 font-mono text-[0.9rem] text-ink focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-area"
                className="block text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-subtle"
              >
                {t(DASHBOARD_COPY.header.area)}
              </label>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 border-b border-ink/60 pb-1">
                <input
                  id="edit-area"
                  type="number"
                  min="0.1"
                  step="0.5"
                  value={farm.areaValue}
                  onChange={(e) => {
                    const val = Number.parseFloat(e.target.value);
                    if (Number.isFinite(val) && val > 0) {
                      setFarm({ ...farm, areaValue: val });
                    }
                  }}
                  className="w-20 bg-transparent font-mono text-[0.95rem] text-ink tabular focus:outline-none"
                />
                {AREA_UNITS.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setFarm({ ...farm, areaUnit: u })}
                    className={`cursor-pointer border-b-2 pb-0.5 text-[0.8rem] font-medium ${
                      farm.areaUnit === u
                        ? "border-forest text-forest"
                        : "border-transparent text-muted hover:text-ink"
                    }`}
                  >
                    {t(AREA_UNIT_LABELS[u])}
                  </button>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <LocationStrip
        location={location}
        onLocationChange={setLocation}
        scenario={scenario}
        onScenarioChange={setScenario}
        weather={weather}
        loading={loading}
        onRefresh={refresh}
      />

      {/* Open horizontal growth-stage stepper (zero stacked cards!) */}
      <section aria-label={t(DASHBOARD_COPY.timeline.heading)}>
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
          <p className="text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-ink">
            {t(DASHBOARD_COPY.timeline.heading)}
            <span className="ml-2 font-normal normal-case tracking-normal text-muted">
              | {lang === "en" ? "tap any stage to preview" : "किसी भी चरण पर टैप करें"}
            </span>
          </p>
          {isPreviewing && (
            <button
              type="button"
              onClick={() => setPreviewStageId(null)}
              className="cursor-pointer border-b border-forest pb-0.5 text-[0.78rem] font-semibold text-forest"
            >
              {t(DASHBOARD_COPY.timeline.backCurrent)}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-6">
          {crop.stages.map((stage, idx) => {
            const isCurrent = idx === plan.stageIndex;
            const isPast = idx < plan.stageIndex;
            const isSelected = activeStage.id === stage.id;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setPreviewStageId(stage.id)}
                className="group cursor-pointer text-left"
              >
                <div
                  className={`h-[3px] w-full transition-colors ${
                    isSelected
                      ? "bg-forest"
                      : isCurrent
                        ? "bg-forest/70"
                        : isPast
                          ? "bg-forest/35"
                          : "bg-rule group-hover:bg-rule-strong"
                  }`}
                />
                <p
                  className={`mt-2 font-mono text-[0.7rem] tabular ${
                    isSelected ? "font-semibold text-forest" : "text-subtle"
                  }`}
                >
                  D{stage.startDay}-{stage.endDay}
                  {isCurrent && (
                    <span className="ml-1.5 font-sans font-semibold text-forest">
                      | {lang === "en" ? "Now" : "अभी"}
                    </span>
                  )}
                </p>
                <p
                  className={`mt-0.5 text-[0.84rem] leading-snug ${
                    isSelected
                      ? "font-semibold text-ink"
                      : isPast
                        ? "text-muted"
                        : "text-ink/80 group-hover:text-ink"
                  }`}
                >
                  {t(stage.name)}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Open 2-column broadsheet workspace */}
      <div className="grid grid-cols-1 gap-10 border-t border-rule pt-7 lg:grid-cols-[1.22fr_0.95fr] lg:items-start lg:gap-12">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-8">
          <section className={`border-l-[3px] py-4 pl-5 pr-4 ${irrigationStripe}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-ink">
                <Droplets className="h-4 w-4 text-forest" strokeWidth={2} />
                {t(DASHBOARD_COPY.irrigation.heading)}
              </p>
              {activeStage.irrigation.critical && (
                <span className="text-[0.7rem] font-semibold uppercase tracking-[0.09em] text-ochre">
                  {t(DASHBOARD_COPY.irrigation.critical)}
                </span>
              )}
            </div>

            <p className="mt-1.5 font-serif text-[1.45rem] leading-snug text-ink">
              {isPreviewing
                ? activeStage.irrigation.intervalDays === 0
                  ? t(DASHBOARD_COPY.irrigation.noneNeeded)
                  : `${lang === "en" ? "Target every" : "लक्ष्य हर"} ${activeStage.irrigation.intervalDays} ${t(DASHBOARD_COPY.irrigation.everyDays)}`
                : t(plan.irrigation.headline)}
            </p>
            <p className="mt-1 text-[0.9rem] leading-relaxed text-muted">
              {isPreviewing
                ? t(activeStage.irrigation.guidance)
                : t(plan.irrigation.reason)}
            </p>

            {!isPreviewing && (
              <dl className="mt-3.5 flex flex-wrap gap-x-8 gap-y-2 border-t border-black/10 pt-2.5 text-[0.82rem]">
                <div>
                  <dt className="text-subtle">{t(DASHBOARD_COPY.irrigation.rain48h)}</dt>
                  <dd className="font-mono font-semibold text-ink tabular">
                    {plan.irrigation.rainNext48hMm} mm
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">{t(DASHBOARD_COPY.irrigation.baseInterval)}</dt>
                  <dd className="font-mono font-semibold text-ink tabular">
                    {plan.irrigation.baseIntervalDays === 0
                      ? "-"
                      : `${plan.irrigation.baseIntervalDays} ${t(DASHBOARD_COPY.irrigation.everyDays)}`}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Do's & Don'ts open ledger */}
          <section>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-[1.45rem] text-ink">
                {t(activeStage.name)}
              </h2>
              <span className="font-mono text-[0.76rem] font-medium text-forest tabular">
                {stageDosDone}/{activeStage.dos.length}{" "}
                {t(DASHBOARD_COPY.checklist.completedSuffix)}
              </span>
            </div>

            <div className="mb-5 h-[3px] w-full bg-rule">
              <div
                className="h-full bg-forest transition-all duration-500"
                style={{ width: `${dosPct}%` }}
              />
            </div>

            <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
              <div>
                <h3 className="border-b border-ink/75 pb-2 text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-forest">
                  {t(DASHBOARD_COPY.checklist.dosHeading)}
                </h3>
                <ul className="divide-y divide-rule/75">
                  {activeStage.dos.map((item, idx) => {
                    const key = `${crop.slug}:${activeStage.id}:do:${idx}`;
                    const checked = Boolean(checklistMap[key]);
                    return (
                      <li key={item.en}>
                        <button
                          type="button"
                          onClick={() => toggleItem(key)}
                          className="flex w-full cursor-pointer items-start gap-3 py-3 text-left transition-colors hover:bg-linen/45"
                        >
                          <span
                            className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[2px] border transition-colors ${
                              checked
                                ? "animate-check-pop border-forest bg-forest text-paper"
                                : "border-rule-strong bg-transparent"
                            }`}
                          >
                            {checked && <Check className="h-3 w-3" strokeWidth={2.6} />}
                          </span>
                          <span
                            className={`text-[0.88rem] leading-snug ${
                              checked ? "text-subtle line-through" : "text-ink"
                            }`}
                          >
                            {t(item)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <h3 className="border-b border-ink/75 pb-2 text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-brick">
                  {t(DASHBOARD_COPY.checklist.dontsHeading)}
                </h3>
                <ul className="divide-y divide-rule/75">
                  {activeStage.donts.map((item) => (
                    <li
                      key={item.en}
                      className="flex items-start gap-2.5 py-3 text-[0.88rem] leading-snug text-ink"
                    >
                      <X
                        className="mt-0.5 h-4 w-4 shrink-0 text-brick"
                        strokeWidth={2.2}
                      />
                      <span>{t(item)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Manure & Nutrient open table */}
          <section className="border-t border-rule pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
              <h3 className="text-[0.76rem] font-semibold uppercase tracking-[0.11em] text-ink">
                {t(DASHBOARD_COPY.nutrients.heading)}
              </h3>
              <span className="text-[0.78rem] font-medium text-forest tabular">
                {t(DASHBOARD_COPY.nutrients.scaledFor)} {farm.areaValue}{" "}
                {t(AREA_UNIT_LABELS[farm.areaUnit])}
              </span>
            </div>

            {activeStage.nutrients.length === 0 ? (
              <p className="border-t border-rule py-3 text-[0.88rem] text-muted">
                {t(DASHBOARD_COPY.nutrients.noneThisStage)}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[0.86rem]">
                  <thead>
                    <tr className="border-y border-rule text-[0.72rem] uppercase tracking-[0.09em] text-subtle">
                      <th className="py-2 pr-3 font-semibold">
                        {t(DASHBOARD_COPY.nutrients.inputCol)}
                      </th>
                      <th className="py-2 pr-3 font-semibold">
                        {t(DASHBOARD_COPY.nutrients.timingCol)}
                      </th>
                      <th className="py-2 pr-3 text-right font-semibold">
                        {t(DASHBOARD_COPY.nutrients.totalCol)}
                      </th>
                      <th className="hidden py-2 text-right font-semibold sm:table-cell">
                        {t(DASHBOARD_COPY.nutrients.perAcreCol)}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule/75">
                    {activeStage.nutrients.map((n) => {
                      const scaled =
                        Math.round(n.amountPerAcre * Math.max(0.1, areaAcres) * 100) /
                        100;
                      return (
                        <tr key={n.name.en}>
                          <td className="py-2.5 pr-3 font-medium text-ink">
                            {t(n.name)}
                          </td>
                          <td className="py-2.5 pr-3 text-muted">{t(n.timing)}</td>
                          <td className="py-2.5 pr-3 text-right font-mono font-semibold text-forest tabular whitespace-nowrap">
                            {formatNumber(scaled)} {t(n.unit)}
                          </td>
                          <td className="hidden py-2.5 text-right font-mono text-subtle tabular sm:table-cell whitespace-nowrap">
                            {formatNumber(n.amountPerAcre)} {t(n.unit)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!isPreviewing && plan.nutrientsUpcoming.length > 0 && plan.nextStage && (
              <p className="mt-3 border-t border-rule/70 pt-2.5 text-[0.82rem] text-muted">
                <strong className="text-ink">
                  {t(DASHBOARD_COPY.nutrients.upcomingHeading)} ({t(plan.nextStage.name)}):
                </strong>{" "}
                {plan.nutrientsUpcoming
                  .map((n) => `${t(n.name)} ${formatNumber(n.amount)} ${t(n.unit)}`)
                  .join(" | ")}
              </p>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-7 lg:border-l lg:border-rule lg:pl-10">
          <section className={`border-l-[3px] py-3.5 pl-4 pr-3 ${sprayStripe}`}>
            <p className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-ink">
              <Wind className="h-3.5 w-3.5" strokeWidth={2} />
              {t(DASHBOARD_COPY.weather.sprayHeading)}
            </p>
            <p className="mt-1 font-serif text-[1.28rem] leading-snug text-ink">
              {t(riskScan.sprayWindow.headline)}
            </p>
            <p className="mt-0.5 text-[0.85rem] text-muted">
              {t(riskScan.sprayWindow.reason)}
            </p>
          </section>

          {weather && (
            <section className="border-t border-rule pt-4">
              <p className="text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-ink">
                {t(DASHBOARD_COPY.weather.heading)}
              </p>
              <div className="mt-3 grid grid-cols-7 divide-x divide-rule/70 border-y border-rule py-3 text-center text-[0.74rem] tabular">
                {weather.days.slice(0, 7).map((day, idx) => {
                  const desc = describeWeatherCode(day.weatherCode);
                  return (
                    <div
                      key={day.date}
                      className={`flex flex-col items-center gap-1 px-0.5 ${
                        idx === 0 ? "font-semibold text-forest" : "text-muted"
                      }`}
                    >
                      <span className="truncate text-[0.68rem]">
                        {formatShortDay(day.date, idx, lang)}
                      </span>
                      <WeatherIcon
                        kind={desc.icon}
                        className={`h-4 w-4 ${
                          desc.icon === "rain" || desc.icon === "storm"
                            ? "text-forest"
                            : desc.icon === "sun"
                              ? "text-ochre"
                              : "text-muted"
                        }`}
                      />
                      <span className="font-mono text-[0.74rem] text-ink">
                        {Math.round(day.tempMaxC)}°
                      </span>
                      <span className="font-mono text-[0.66rem] text-subtle">
                        {Math.round(day.tempMinC)}°
                      </span>
                      <span
                        className={`font-mono text-[0.66rem] ${
                          day.humidityPct >= 80
                            ? "font-semibold text-ochre"
                            : "text-subtle"
                        }`}
                      >
                        {day.humidityPct}%
                      </span>
                      <span
                        className={`font-mono text-[0.62rem] whitespace-nowrap ${
                          day.rainMm >= 4
                            ? "font-semibold text-forest"
                            : "text-subtle/70"
                        }`}
                      >
                        {day.rainMm > 0 ? `${Math.round(day.rainMm)}mm` : "-"}
                      </span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-2 text-[0.7rem] text-subtle">
                {lang === "en"
                  ? "Day | Sky | High | Low | Humidity | Rain (mm)"
                  : "दिन | मौसम | अधिकतम | न्यूनतम | नमी | बारिश (मिमी)"}
              </p>
            </section>
          )}

          {riskScan.hazards.length > 0 && (
            <section className="border-t border-rule pt-4">
              <p className="inline-flex items-center gap-1.5 text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-brick">
                <AlertTriangle className="h-4 w-4" strokeWidth={2} />
                {t(DASHBOARD_COPY.weather.hazardsHeading)}
              </p>
              <ul className="mt-2.5 divide-y divide-rule/80">
                {riskScan.hazards.map((h) => (
                  <li
                    key={h.kind}
                    className={`border-l-2 py-2.5 pl-3 ${
                      h.severity === "high" ? "border-brick" : "border-ochre"
                    }`}
                  >
                    <p className="text-[0.88rem] font-semibold text-ink">
                      {t(h.title)}
                    </p>
                    <p className="mt-0.5 text-[0.82rem] text-muted">
                      {t(h.advice)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Open Disease & Pest Watch ledger */}
          <section className="border-t border-ink/80 pt-4">
            <div className="flex items-center justify-between gap-2 pb-2">
              <h3 className="inline-flex items-center gap-1.5 text-[0.76rem] font-semibold uppercase tracking-[0.11em] text-ink">
                <ShieldAlert className="h-4 w-4 text-forest" strokeWidth={2} />
                {t(DASHBOARD_COPY.weather.diseasesHeading)}
              </h3>
              <span className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.05em]">
                <RiskPulseDot level={riskScan.highestRisk} />
                <span
                  className={
                    riskScan.highestRisk === "high"
                      ? "text-brick"
                      : riskScan.highestRisk === "moderate"
                        ? "text-ochre"
                        : "text-forest"
                  }
                >
                  {t(riskLabel(riskScan.highestRisk))}
                </span>
              </span>
            </div>

            <ul className="divide-y divide-rule border-b border-rule">
              {riskScan.alerts.map((alert) => {
                const isOpen =
                  openAlertId === alert.rule.id ||
                  (openAlertId === null &&
                    alert.riskLevel === "high" &&
                    highOrModAlerts[0]?.rule.id === alert.rule.id);

                const stripe =
                  alert.riskLevel === "high"
                    ? "border-brick"
                    : alert.riskLevel === "moderate"
                      ? "border-ochre"
                      : "border-rule";

                return (
                  <li key={alert.rule.id} className={`border-l-[3px] py-4 pl-4 ${stripe}`}>
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="inline-flex items-center gap-2 font-serif text-[1.18rem] text-ink">
                        <RiskPulseDot level={alert.riskLevel} />
                        {t(alert.rule.name)}
                      </h4>
                      <span
                        className={`shrink-0 text-[0.7rem] font-semibold uppercase tracking-[0.08em] ${
                          alert.riskLevel === "high"
                            ? "text-brick"
                            : alert.riskLevel === "moderate"
                              ? "text-ochre"
                              : "text-subtle"
                        }`}
                      >
                        {t(riskLabel(alert.riskLevel))}
                      </span>
                    </div>

                    <p className="mt-1 text-[0.84rem] leading-relaxed text-muted">
                      {t(alert.triggerSummary)}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenAlertId(isOpen ? "__none__" : alert.rule.id)
                      }
                      aria-expanded={isOpen}
                      className="mt-2 inline-flex cursor-pointer items-center gap-1 border-b border-forest/50 pb-0.5 text-[0.78rem] font-semibold text-forest hover:border-forest"
                    >
                      {isOpen
                        ? t(DASHBOARD_COPY.weather.hideDetails)
                        : t(DASHBOARD_COPY.weather.showDetails)}
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={2}
                      />
                    </button>

                    <div className="kv-collapse" data-open={isOpen}>
                      <div>
                        <div className="mt-3 space-y-3 border-t border-rule/80 pt-3 text-[0.83rem]">
                          <div>
                            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.09em] text-subtle">
                              {t(DASHBOARD_COPY.weather.symptoms)}
                            </p>
                            <ul className="mt-1 space-y-1 text-ink/90">
                              {alert.rule.symptoms.map((s) => (
                                <li key={s.en} className="flex items-start gap-2">
                                  <span
                                    aria-hidden="true"
                                    className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-subtle"
                                  />
                                  <span>{t(s)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.09em] text-forest">
                              {t(DASHBOARD_COPY.weather.precautions)}
                            </p>
                            <ul className="mt-1 space-y-1 text-ink/90">
                              {alert.rule.precautions.map((p) => (
                                <li key={p.en} className="flex items-start gap-2">
                                  <Check
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest"
                                    strokeWidth={2.4}
                                  />
                                  <span>{t(p)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <p className="border-t border-rule/60 pt-2 text-[0.78rem] text-muted">
                            {t(alert.rule.sprayNote)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="mt-3 text-[0.75rem] text-subtle">
              {t(DASHBOARD_COPY.header.clearDemoHint)}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
