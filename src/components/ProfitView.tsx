"use client";

import { useMemo, useState } from "react";
import { Bookmark, Check, Minus, Plus, RotateCcw } from "lucide-react";
import Link from "next/link";
import { CROPS, getCropBySlug } from "@/data/crops";
import { useActiveFarm, useTodayIso } from "@/hooks/useFarmState";
import { buildDailyPlan, calculateProfit } from "@/lib/engines";
import { useLanguage } from "@/lib/i18n/context";
import { useAuth } from "@/lib/supabase/auth-context";
import { createProfitSnapshot } from "@/lib/supabase/db";
import type {
  AreaUnit,
  CropCostBreakdown,
  CropSlug,
  YieldScenario,
} from "@/lib/schemas";
import {
  AREA_UNIT_LABELS,
  MONTH_LABELS_SHORT,
  formatINR,
  formatNumber,
  getMonthIndexUTC,
  toAcres,
} from "@/lib/units";
import { AnimatedNumber } from "./AnimatedNumber";
import { CropArt } from "./CropArt";
import { PriceTrendChart } from "./PriceTrendChart";

const AREA_UNITS: AreaUnit[] = ["acre", "hectare", "bigha"];
const SCENARIOS: YieldScenario[] = ["low", "avg", "high"];

const COST_FIELDS: Array<{
  key: keyof CropCostBreakdown;
  label: { en: string; hi: string };
}> = [
  { key: "seed", label: { en: "Seed / seedlings", hi: "बीज / पौध" } },
  { key: "manureFertilizer", label: { en: "Manure & fertilizer", hi: "खाद एवं उर्वरक" } },
  { key: "irrigation", label: { en: "Irrigation / power", hi: "सिंचाई / बिजली" } },
  { key: "labor", label: { en: "Field labor", hi: "मजदूरी" } },
  { key: "pestCare", label: { en: "Pest & disease care", hi: "कीट व रोग देखभाल" } },
  { key: "harvestTransport", label: { en: "Harvest & transport", hi: "कटाई व परिवहन" } },
];

export function ProfitView() {
  const { lang, t } = useLanguage();
  const { farm } = useActiveFarm();
  const todayIso = useTodayIso();
  const { user, refreshAccountData } = useAuth();
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");

  const [manualSlug, setManualSlug] = useState<CropSlug | null>(null);
  const selectedSlug: CropSlug = manualSlug ?? farm?.cropSlug ?? "wheat";
  const crop = getCropBySlug(selectedSlug) ?? CROPS[0];

  const [compareMode, setCompareMode] = useState(false);
  const [compareSlug, setCompareSlug] = useState<CropSlug>("chickpea");

  const [areaValue, setAreaValue] = useState<string>(
    String(farm?.areaValue ?? 2)
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>(farm?.areaUnit ?? "acre");
  const [yieldScenario, setYieldScenario] = useState<YieldScenario>("avg");
  const [priceOverrideRaw, setPriceOverrideRaw] = useState<string>("");
  const [costOverrides, setCostOverrides] = useState<Partial<CropCostBreakdown>>({});
  const [manualHarvestMonth, setManualHarvestMonth] = useState<number | null>(null);

  const defaultHarvestMonth = useMemo(() => {
    if (farm && farm.cropSlug === crop.slug && todayIso) {
      const plan = buildDailyPlan(
        crop,
        farm.sowingDate,
        todayIso,
        toAcres(farm.areaValue, farm.areaUnit)
      );
      return getMonthIndexUTC(plan.harvestDateIso);
    }
    return crop.suitability.seasons.includes("rabi") ? 3 : 9;
  }, [crop, farm, todayIso]);

  const harvestMonth = manualHarvestMonth ?? defaultHarvestMonth;
  const numericArea = Math.max(0.5, Number.parseFloat(areaValue) || 1);
  const parsedPriceOverride = Number.parseFloat(priceOverrideRaw);

  const result = useMemo(
    () =>
      calculateProfit(crop, {
        areaValue: numericArea,
        areaUnit,
        yieldScenario,
        sellingPriceOverride:
          Number.isFinite(parsedPriceOverride) && parsedPriceOverride > 0
            ? parsedPriceOverride
            : undefined,
        costPerAcreOverrides: costOverrides,
        harvestMonthIndex: harvestMonth,
      }),
    [
      crop,
      numericArea,
      areaUnit,
      yieldScenario,
      parsedPriceOverride,
      costOverrides,
      harvestMonth,
    ]
  );

  const compareCrop = getCropBySlug(compareSlug) ?? CROPS[3];
  const compareResult = useMemo(() => {
    const compHarvestMonth = compareCrop.suitability.seasons.includes("rabi")
      ? 3
      : 9;
    return calculateProfit(compareCrop, {
      areaValue: numericArea,
      areaUnit,
      yieldScenario,
      harvestMonthIndex: compHarvestMonth,
    });
  }, [compareCrop, numericArea, areaUnit, yieldScenario]);

  const hasCustomEdits =
    priceOverrideRaw.trim() !== "" || Object.keys(costOverrides).length > 0;

  function bumpArea(delta: number) {
    const next = Math.max(0.5, Math.round((numericArea + delta) * 2) / 2);
    setAreaValue(String(next));
  }

  function selectCrop(slug: CropSlug) {
    setManualSlug(slug);
    setPriceOverrideRaw("");
    setCostOverrides({});
    setManualHarvestMonth(null);
    if (slug === compareSlug) {
      setCompareSlug(slug === "wheat" ? "chickpea" : "wheat");
    }
  }

  return (
    <div className="flex flex-col gap-7">
      <section className="animate-rise flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
            {lang === "en" ? "Mandi & Cost Ledger" : "मंडी और लागत बही"}
          </p>
          <h1 className="mt-1.5 font-serif text-[2.1rem] leading-[1.1] font-normal tracking-[-0.02em] text-ink sm:text-[2.7rem]">
            {lang === "en" ? (
              <>
                Count the cost <em className="italic text-forest">before harvest week</em>
              </>
            ) : (
              "कटाई से पहले लागत और भाव तौल लें"
            )}
          </h1>
          <p className="mt-1 text-[0.9rem] text-muted">
            {lang === "en"
              ? "Adjust area, yield, local mandi rate, and costs | profit and sell-vs-store advice update live."
              : "रकबा, उपज, स्थानीय मंडी भाव और लागत बदलें | मुनाफ़ा व बेचने/रोकने की सलाह तुरंत अपडेट होगी।"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 self-start lg:self-auto">
          {user ? (
            <button
              type="button"
              disabled={saveState === "saving"}
              onClick={async () => {
                setSaveState("saving");
                const { error } = await createProfitSnapshot(user.id, {
                  cropSlug: crop.slug,
                  areaValue: numericArea,
                  areaUnit,
                  yieldScenario,
                  harvestMonth,
                  sellingPricePerQtl: result.sellingPricePerQuintal,
                  costOverrides,
                  netProfit: result.netProfit,
                });
                if (!error) {
                  await refreshAccountData();
                  setSaveState("saved");
                  setTimeout(() => setSaveState("idle"), 2600);
                } else {
                  setSaveState("idle");
                }
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 border-b-[1.5px] border-forest pb-0.5 text-[0.86rem] font-semibold text-forest hover:text-forest-hover disabled:opacity-50"
            >
              {saveState === "saved" ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              ) : (
                <Bookmark className="h-3.5 w-3.5" strokeWidth={2} />
              )}
              {saveState === "saved"
                ? lang === "en"
                  ? "Saved to account"
                  : "खाते में सहेजा गया"
                : saveState === "saving"
                  ? lang === "en"
                    ? "Saving..."
                    : "सहेज रहे हैं..."
                  : lang === "en"
                    ? "Save to account"
                    : "खाते में सहेजें"}
            </button>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 border-b-[1.5px] border-rule-strong pb-0.5 text-[0.84rem] text-muted hover:border-forest hover:text-forest"
            >
              <Bookmark className="h-3.5 w-3.5" strokeWidth={1.8} />
              {lang === "en" ? "Sign in to save" : "सहेजने के लिए लॉग इन करें"}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`cursor-pointer border-b-[1.5px] pb-0.5 text-[0.86rem] font-semibold transition-colors ${
              compareMode
                ? "border-forest text-forest"
                : "border-ink/60 text-ink hover:border-forest hover:text-forest"
            }`}
          >
            {compareMode
              ? lang === "en"
                ? "Hide 2-crop comparison"
                : "2-फसल तुलना छिपाएँ"
              : lang === "en"
                ? "Compare with another crop"
                : "दूसरी फसल से तुलना करें"}
          </button>
        </div>
      </section>

      {/* Open underlined crop selector */}
      <nav
        aria-label={lang === "en" ? "Select crop" : "फसल चुनें"}
        className="flex flex-wrap gap-x-6 gap-y-3 border-b border-rule"
      >
        {CROPS.map((item) => {
          const active = item.slug === crop.slug;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => selectCrop(item.slug)}
              aria-pressed={active}
              className={`relative flex cursor-pointer items-center gap-2.5 pb-3 text-left transition-opacity ${
                active ? "opacity-100" : "opacity-65 hover:opacity-100"
              }`}
            >
              <CropArt slug={item.slug} rounded="rounded-[3px]" className="h-9 w-11" />
              <span>
                <span
                  className={`block font-serif text-[1.08rem] leading-tight ${
                    active ? "font-medium text-forest" : "text-ink"
                  }`}
                >
                  {t(item.name)}
                </span>
                <span className="block font-mono text-[0.7rem] text-subtle tabular">
                  {formatINR(item.economics.baselinePricePerQuintal)}/
                  {lang === "en" ? "qtl" : "क्विं"}
                </span>
              </span>
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-forest"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Open 2-column ledger (no outer cards!) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[340px_1fr] lg:items-start lg:gap-12">
        <aside className="flex flex-col gap-6 lg:border-r lg:border-rule lg:pr-8">
          <div>
            <label
              htmlFor="profit-area"
              className="text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-ink"
            >
              {lang === "en" ? "Farm area" : "खेत का रकबा"}
            </label>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => bumpArea(-0.5)}
                aria-label="Decrease area"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[3px] border border-rule-strong text-ink hover:border-forest"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                id="profit-area"
                type="number"
                min="0.1"
                step="0.5"
                value={areaValue}
                onChange={(e) => setAreaValue(e.target.value)}
                className="h-9 w-20 rounded-[3px] border border-rule-strong bg-transparent text-center font-mono text-[0.98rem] font-semibold text-ink tabular focus:border-forest focus:outline-none"
              />
              <button
                type="button"
                onClick={() => bumpArea(0.5)}
                aria-label="Increase area"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[3px] border border-rule-strong text-ink hover:border-forest"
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
                  className={`cursor-pointer border-b-2 pb-0.5 font-medium ${
                    areaUnit === unit
                      ? "border-forest text-forest"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  {t(AREA_UNIT_LABELS[unit])}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-rule pt-4">
            <p className="text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-ink">
              {lang === "en" ? "Expected yield" : "अनुमानित उपज"}
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {SCENARIOS.map((s) => {
                const active = yieldScenario === s;
                const yVal = crop.economics.yieldQuintalsPerAcre[s];
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setYieldScenario(s)}
                    className={`cursor-pointer border-b-[2px] pb-1.5 text-left transition-colors ${
                      active
                        ? "border-forest text-forest"
                        : "border-rule text-ink hover:border-rule-strong"
                    }`}
                  >
                    <span className="block text-[0.82rem] font-semibold">
                      {s === "low"
                        ? lang === "en"
                          ? "Low"
                          : "कम"
                        : s === "avg"
                          ? lang === "en"
                            ? "Average"
                            : "औसत"
                          : lang === "en"
                            ? "Good"
                            : "अच्छी"}
                    </span>
                    <span
                      className={`font-mono text-[0.7rem] tabular ${
                        active ? "text-forest/75" : "text-subtle"
                      }`}
                    >
                      {yVal} {lang === "en" ? "qtl/ac" : "क्विं/एकड़"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-rule pt-4">
            <div>
              <label
                htmlFor="harvest-month"
                className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-ink"
              >
                {lang === "en" ? "Harvest month" : "कटाई माह"}
              </label>
              <select
                id="harvest-month"
                value={harvestMonth}
                onChange={(e) => setManualHarvestMonth(Number(e.target.value))}
                className="mt-1.5 w-full border-b border-ink/60 bg-transparent pb-1.5 text-[0.9rem] text-ink focus:border-forest focus:outline-none"
              >
                {MONTH_LABELS_SHORT.map((m, idx) => (
                  <option key={m.en} value={idx}>
                    {t(m)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mandi-price"
                className="text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-ink"
              >
                {lang === "en" ? "Mandi ₹/qtl" : "मंडी ₹/क्विं"}
              </label>
              <input
                id="mandi-price"
                type="number"
                min="1"
                placeholder={String(result.sellingPricePerQuintal)}
                value={priceOverrideRaw}
                onChange={(e) => setPriceOverrideRaw(e.target.value)}
                className="mt-1.5 w-full border-b border-ink/60 bg-transparent pb-1.5 font-mono text-[0.92rem] text-ink tabular placeholder:text-subtle/75 focus:border-forest focus:outline-none"
              />
            </div>
          </div>
          <p className="text-[0.74rem] text-subtle">
            {t(crop.economics.priceSourceNote)}
          </p>

          <div className="border-t border-ink/80 pt-4">
            <div className="flex items-center justify-between pb-2.5">
              <h2 className="text-[0.74rem] font-semibold uppercase tracking-[0.11em] text-ink">
                {lang === "en" ? "Costs per acre (₹)" : "प्रति एकड़ लागत (₹)"}
              </h2>
              {hasCustomEdits && (
                <button
                  type="button"
                  onClick={() => {
                    setCostOverrides({});
                    setPriceOverrideRaw("");
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 border-b border-forest text-[0.74rem] font-semibold text-forest"
                >
                  <RotateCcw className="h-3 w-3" strokeWidth={2} />
                  {lang === "en" ? "Reset" : "रीसेट"}
                </button>
              )}
            </div>

            <div className="divide-y divide-rule/75">
              {COST_FIELDS.map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 py-2 text-[0.86rem]"
                >
                  <label htmlFor={`cost-${key}`} className="text-muted">
                    {t(label)}
                  </label>
                  <input
                    id={`cost-${key}`}
                    type="number"
                    min="0"
                    step="100"
                    value={result.costsPerAcre[key]}
                    onChange={(e) => {
                      const val = Number.parseFloat(e.target.value);
                      setCostOverrides((prev) => ({
                        ...prev,
                        [key]: Number.isFinite(val) && val >= 0 ? val : 0,
                      }));
                    }}
                    className="w-24 border-b border-rule-strong bg-transparent text-right font-mono text-[0.9rem] text-ink tabular focus:border-forest focus:outline-none"
                  />
                </div>
              ))}

              <div className="flex items-baseline justify-between py-3 text-[0.92rem] font-semibold text-ink">
                <span>{lang === "en" ? "Total per acre" : "कुल प्रति एकड़"}</span>
                <span className="font-mono tabular">
                  {formatINR(result.totalCostPerAcre)}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT: Open profit summary ledger */}
        <div className="flex flex-col gap-8">
          <section className="grid grid-cols-2 gap-x-8 gap-y-5 border-y border-ink/80 py-6 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.11em] text-subtle">
                {lang === "en" ? "Est. net profit" : "शुद्ध मुनाफ़ा"}
              </p>
              <p
                className={`mt-1 font-serif text-[2.2rem] leading-none tabular ${
                  result.netProfit >= 0 ? "text-forest" : "text-brick"
                }`}
              >
                <AnimatedNumber value={result.netProfit} format={formatINR} durationMs={520} />
              </p>
            </div>
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.11em] text-subtle">
                {lang === "en" ? "Gross revenue" : "कुल आय"}
              </p>
              <p className="mt-1.5 font-mono text-[1.12rem] font-semibold text-ink tabular">
                <AnimatedNumber value={result.grossRevenue} format={formatINR} durationMs={480} />
              </p>
            </div>
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.11em] text-subtle">
                {lang === "en" ? "Total cost" : "कुल लागत"}
              </p>
              <p className="mt-1.5 font-mono text-[1.12rem] font-semibold text-ink tabular">
                <AnimatedNumber value={result.totalCost} format={formatINR} durationMs={460} />
              </p>
            </div>
            <div>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.11em] text-subtle">
                {lang === "en" ? "ROI" : "लाभ दर (ROI)"}
              </p>
              <p
                className={`mt-1.5 font-mono text-[1.12rem] font-semibold tabular ${
                  result.roiPct >= 0 ? "text-forest" : "text-brick"
                }`}
              >
                <AnimatedNumber
                  value={result.roiPct}
                  durationMs={480}
                  format={(v) => `${v > 0 ? "+" : ""}${(Math.round(v * 10) / 10).toFixed(1)}%`}
                />
              </p>
            </div>
          </section>

          <dl className="grid grid-cols-3 gap-5 border-b border-rule pb-5 text-[0.84rem]">
            <div>
              <dt className="text-[0.7rem] uppercase tracking-[0.09em] text-subtle">
                {lang === "en" ? "Break-even price" : "लागत भाव"}
              </dt>
              <dd className="mt-1 font-mono text-[1.05rem] font-semibold text-ink tabular">
                {formatINR(result.breakEvenPricePerQuintal)}/
                {lang === "en" ? "qtl" : "क्विं"}
              </dd>
            </div>
            <div>
              <dt className="text-[0.7rem] uppercase tracking-[0.09em] text-subtle">
                {lang === "en" ? "Break-even yield" : "लागत उपज"}
              </dt>
              <dd className="mt-1 font-mono text-[1.05rem] font-semibold text-ink tabular">
                {formatNumber(result.breakEvenYieldPerAcre)}{" "}
                {lang === "en" ? "qtl/ac" : "क्विं/एकड़"}
              </dd>
            </div>
            <div>
              <dt className="text-[0.7rem] uppercase tracking-[0.09em] text-subtle">
                {lang === "en" ? "Total harvest" : "कुल उत्पादन"}
              </dt>
              <dd className="mt-1 font-mono text-[1.05rem] font-semibold text-ink tabular">
                {formatNumber(result.totalYieldQuintals)}{" "}
                {lang === "en" ? "qtl" : "क्विं"}
              </dd>
            </div>
          </dl>

          <section>
            <h2 className="mb-3 text-[0.76rem] font-semibold uppercase tracking-[0.11em] text-ink">
              {lang === "en"
                ? "12-month seasonal price trend"
                : "12-माह का मौसमी भाव रुझान"}
            </h2>
            <PriceTrendChart
              key={`${crop.slug}-${harvestMonth}`}
              points={result.monthlyPrices}
              harvestMonthIndex={harvestMonth}
              onSelectHarvestMonth={(m) => setManualHarvestMonth(m)}
            />
          </section>

          <section
            className={`border-l-[3px] py-2 pl-5 ${
              result.storeVsSell.verdict === "store_wait"
                ? "border-forest"
                : result.storeVsSell.verdict === "sell_now"
                  ? "border-ochre"
                  : "border-rule-strong"
            }`}
          >
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-subtle">
              {lang === "en" ? "Sell now vs. store & wait" : "अभी बेचें या भंडारण करें"}
            </p>
            <p className="mt-1 font-serif text-[1.4rem] text-ink">
              {result.storeVsSell.verdict === "store_wait"
                ? lang === "en"
                  ? `Hold ~${result.storeVsSell.monthsStored} month(s) toward ${t(MONTH_LABELS_SHORT[result.storeVsSell.peakMonthIndex])}`
                  : `~${result.storeVsSell.monthsStored} माह रोकें (${t(MONTH_LABELS_SHORT[result.storeVsSell.peakMonthIndex])} तक)`
                : result.storeVsSell.verdict === "sell_now"
                  ? lang === "en"
                    ? "Sell near harvest"
                    : "कटाई के आसपास बेचें"
                  : lang === "en"
                    ? "Nearly tied | either works"
                    : "लगभग बराबर परिणाम"}
            </p>
            <p className="mt-1 text-[0.88rem] text-muted">
              {t(result.storeVsSell.summary)}
            </p>

            {!crop.storage.isPerishable && (
              <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 border-t border-black/10 pt-3 text-[0.82rem] tabular">
                <div>
                  <dt className="text-subtle">
                    {lang === "en" ? "Sell at harvest" : "कटाई पर बिक्री"}
                  </dt>
                  <dd className="font-mono font-semibold text-ink">
                    {formatINR(result.storeVsSell.sellNowRevenue)}
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">
                    {lang === "en" ? "Net after storage" : "भंडारण खर्च बाद आय"}
                  </dt>
                  <dd className="font-mono font-semibold text-ink">
                    {formatINR(result.storeVsSell.storeNetRevenue)}
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">
                    {lang === "en" ? "Storage cost + loss" : "खर्च + अनुमानित घट"}
                  </dt>
                  <dd className="font-mono text-muted">
                    {formatINR(result.storeVsSell.storageCostTotal)} |{" "}
                    {formatNumber(result.storeVsSell.spoilageLossQuintals)}{" "}
                    {lang === "en" ? "qtl" : "क्विं"}
                  </dd>
                </div>
                <div>
                  <dt className="text-subtle">
                    {lang === "en" ? "Net advantage" : "शुद्ध अंतर"}
                  </dt>
                  <dd
                    className={`font-mono font-semibold ${
                      result.storeVsSell.netAdvantage > 0
                        ? "text-forest"
                        : result.storeVsSell.netAdvantage < 0
                          ? "text-brick"
                          : "text-ink"
                    }`}
                  >
                    {result.storeVsSell.netAdvantage > 0 ? "+" : ""}
                    {formatINR(result.storeVsSell.netAdvantage)}
                  </dd>
                </div>
              </dl>
            )}
          </section>
        </div>
      </div>

      {compareMode && (
        <section className="animate-rise border-t border-ink/80 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3">
            <h2 className="text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-ink">
              {lang === "en" ? "Side-by-side comparison" : "आमने-सामने तुलना"} ({numericArea}{" "}
              {t(AREA_UNIT_LABELS[areaUnit])})
            </h2>
            <div className="flex items-center gap-2 text-[0.84rem]">
              <span className="text-subtle">
                {lang === "en" ? "Compare against:" : "तुलना हेतु:"}
              </span>
              <select
                value={compareSlug}
                onChange={(e) => setCompareSlug(e.target.value as CropSlug)}
                className="border-b border-ink/60 bg-transparent pb-0.5 text-ink focus:border-forest focus:outline-none"
              >
                {CROPS.filter((c) => c.slug !== crop.slug).map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {t(c.name)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[0.88rem]">
              <thead>
                <tr className="border-y border-rule text-[0.72rem] uppercase tracking-[0.1em] text-subtle">
                  <th className="py-2.5 pr-4 font-semibold">
                    {lang === "en" ? "Metric" : "मापदंड"}
                  </th>
                  <th className="py-2.5 pr-4 font-serif text-[1.05rem] font-normal normal-case text-forest">
                    {t(crop.name)}
                  </th>
                  <th className="py-2.5 font-serif text-[1.05rem] font-normal normal-case text-ink">
                    {t(compareCrop.name)}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/75 tabular">
                <tr>
                  <td className="py-2.5 pr-4 text-muted">
                    {lang === "en" ? "Est. net profit" : "अनुमानित शुद्ध मुनाफ़ा"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-forest">
                    {formatINR(result.netProfit)}
                  </td>
                  <td className="py-2.5 font-mono font-medium text-ink">
                    {formatINR(compareResult.netProfit)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-muted">
                    {lang === "en" ? "Total cost" : "कुल लागत"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-ink">
                    {formatINR(result.totalCost)}
                  </td>
                  <td className="py-2.5 font-mono text-ink">
                    {formatINR(compareResult.totalCost)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-muted">
                    {lang === "en" ? "ROI" : "लाभ दर (ROI)"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-ink">{result.roiPct}%</td>
                  <td className="py-2.5 font-mono text-ink">{compareResult.roiPct}%</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-muted">
                    {lang === "en" ? "Break-even price" : "लागत भाव"}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-ink">
                    {formatINR(result.breakEvenPricePerQuintal)}/
                    {lang === "en" ? "qtl" : "क्विं"}
                  </td>
                  <td className="py-2.5 font-mono text-ink">
                    {formatINR(compareResult.breakEvenPricePerQuintal)}/
                    {lang === "en" ? "qtl" : "क्विं"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-muted">
                    {lang === "en" ? "Water demand" : "पानी की जरूरत"}
                  </td>
                  <td className="py-2.5 pr-4 text-ink">
                    {crop.suitability.waterDemand === "low"
                      ? lang === "en" ? "Low" : "कम"
                      : crop.suitability.waterDemand === "high"
                        ? lang === "en" ? "High" : "अधिक"
                        : lang === "en" ? "Medium" : "मध्यम"}
                  </td>
                  <td className="py-2.5 text-ink">
                    {compareCrop.suitability.waterDemand === "low"
                      ? lang === "en" ? "Low" : "कम"
                      : compareCrop.suitability.waterDemand === "high"
                        ? lang === "en" ? "High" : "अधिक"
                        : lang === "en" ? "Medium" : "मध्यम"}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-muted">
                    {lang === "en" ? "Cycle length" : "फसल अवधि"}
                  </td>
                  <td className="py-2.5 pr-4 text-ink">
                    {t(crop.suitability.durationRangeLabel)}
                  </td>
                  <td className="py-2.5 text-ink">
                    {t(compareCrop.suitability.durationRangeLabel)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
