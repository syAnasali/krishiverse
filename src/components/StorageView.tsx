"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Check, Package } from "lucide-react";
import { CROPS, getCropBySlug } from "@/data/crops";
import {
  useActiveFarm,
  useChecklists,
  useTodayIso,
} from "@/hooks/useFarmState";
import { buildDailyPlan, calculateProfit } from "@/lib/engines";
import { useLanguage } from "@/lib/i18n/context";
import type { CropSlug } from "@/lib/schemas";
import {
  MONTH_LABELS_SHORT,
  formatINR,
  getMonthIndexUTC,
  toAcres,
} from "@/lib/units";
import { CropArt } from "./CropArt";
import { StorageHeroBackdrop } from "./FarmScenes";

export function StorageView() {
  const { lang, t } = useLanguage();
  const { farm } = useActiveFarm();
  const { checklistMap, toggleItem } = useChecklists();
  const todayIso = useTodayIso();

  const [manualSlug, setManualSlug] = useState<CropSlug | null>(null);
  const selectedSlug: CropSlug = manualSlug ?? farm?.cropSlug ?? "wheat";
  const crop = getCropBySlug(selectedSlug) ?? CROPS[0];

  const isActiveCrop = farm?.cropSlug === crop.slug;

  const activePlan = useMemo(() => {
    if (!isActiveCrop || !farm || !todayIso) return null;
    return buildDailyPlan(
      crop,
      farm.sowingDate,
      todayIso,
      toAcres(farm.areaValue, farm.areaUnit)
    );
  }, [isActiveCrop, farm, crop, todayIso]);

  const storagePreview = useMemo(() => {
    const harvestMonth = activePlan
      ? getMonthIndexUTC(activePlan.harvestDateIso)
      : crop.suitability.seasons.includes("rabi")
        ? 3
        : 9;
    return calculateProfit(crop, {
      areaValue: isActiveCrop && farm ? farm.areaValue : 2,
      areaUnit: isActiveCrop && farm ? farm.areaUnit : "acre",
      yieldScenario: "avg",
      harvestMonthIndex: harvestMonth,
    });
  }, [activePlan, crop, isActiveCrop, farm]);

  const costTierLabel = (tier: "low" | "medium" | "higher") => {
    if (tier === "low") return lang === "en" ? "Low cost" : "कम लागत";
    if (tier === "medium") return lang === "en" ? "Medium cost" : "मध्यम लागत";
    return lang === "en" ? "Higher cost" : "अधिक लागत";
  };

  return (
    <div className="flex flex-col gap-7">
      <section className="animate-rise relative overflow-hidden rounded-[6px] bg-[#2c2419] px-6 py-7 text-paper sm:px-8 sm:py-9">
        <StorageHeroBackdrop />
        <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.14em] text-[#ecd5a4]">
              {lang === "en" ? "Post-Harvest Notes" : "कटाई उपरांत नोट्स"}
            </p>
            <h1 className="mt-2 font-serif text-[2.1rem] leading-[1.1] font-normal text-paper sm:text-[2.65rem]">
              {lang === "en" ? (
                <>
                  Keep <em className="italic text-[#f3d896]">what you grew</em> | dry, clean, unspoiled
                </>
              ) : (
                "जो उगाया उसे सँभालें | सूखा, साफ और सुरक्षित"
              )}
            </h1>
            <p className="mt-2 max-w-xl text-[0.92rem] text-paper/85">
              {lang === "en"
                ? "Select a crop below to inspect maturity signs, safe moisture targets, and practical storage options."
                : "नीचे फसल चुनकर कटाई के संकेत, नमी स्तर और सुरक्षित भंडारण तरीके देखें।"}
            </p>
          </div>
          {activePlan && (
            <p className="border-l-2 border-[#f3d896] pl-3 font-mono text-[0.84rem] text-[#f5dfb0] tabular">
              {activePlan.isHarvestReady
                ? lang === "en"
                  ? "Harvest window open"
                  : "कटाई का समय आ गया"
                : lang === "en"
                  ? `Active harvest in ~${activePlan.daysUntilHarvest} days`
                  : `कटाई लगभग ${activePlan.daysUntilHarvest} दिन में`}
            </p>
          )}
        </div>
      </section>

      {/* Open underline crop switcher with mini art thumbnails */}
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
              onClick={() => setManualSlug(item.slug)}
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
                <span className="block text-[0.7rem] text-subtle">
                  {item.storage.isPerishable
                    ? lang === "en"
                      ? "Perishable"
                      : "शीघ्र खराब"
                    : lang === "en"
                      ? `Up to ${item.storage.maxRecommendedMonths}m`
                      : `${item.storage.maxRecommendedMonths} माह`}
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

      {/* Semantic left-stripe callout */}
      <section
        className={`border-l-[3px] py-2 pl-5 ${
          crop.storage.isPerishable ? "border-ochre" : "border-forest"
        }`}
      >
        <p className="inline-flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-ink">
          <Package className="h-4 w-4 text-forest" strokeWidth={2} />
          {crop.storage.isPerishable
            ? lang === "en"
              ? "Perishable fresh produce"
              : "शीघ्र खराब होने वाली ताजी उपज"
            : lang === "en"
              ? "Dry storable crop"
              : "सूखी भंडारण योग्य फसल"}
        </p>
        <p className="mt-1 font-serif text-[1.35rem] text-ink">
          {crop.storage.isPerishable
            ? lang === "en"
              ? "Dispatch promptly | avoid piling in sun or plastic sacks."
              : "जल्दी बिक्री करें | धूप या प्लास्टिक बोरों में ढेर न लगाएँ।"
            : lang === "en"
              ? `Safe storage window up to ${crop.storage.maxRecommendedMonths} months when dried to ${crop.storage.safeMoisturePct.en.toLowerCase()}.`
              : `नमी ${crop.storage.safeMoisturePct.hi} रखने पर ${crop.storage.maxRecommendedMonths} माह तक सुरक्षित भंडारण।`}
        </p>
      </section>

      {/* Open 2-column broadsheet */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-start lg:gap-12">
        <div className="flex flex-col gap-8">
          <section>
            <h2 className="border-b border-ink/80 pb-2 text-[0.76rem] font-semibold uppercase tracking-[0.12em] text-ink">
              {lang === "en" ? "01 | Harvest readiness signs" : "01 | कटाई की तैयारी के संकेत"}
            </h2>
            <ul className="divide-y divide-rule/75">
              {crop.storage.harvestSigns.map((sign, idx) => {
                const key = `${crop.slug}:storage:harvest:${idx}`;
                const checked = Boolean(checklistMap[key]);
                return (
                  <li key={sign.en}>
                    <button
                      type="button"
                      onClick={() => toggleItem(key)}
                      className="flex w-full cursor-pointer items-start gap-3 py-3.5 text-left transition-colors hover:bg-linen/45"
                    >
                      <span
                        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[2px] border transition-colors ${
                          checked
                            ? "animate-check-pop border-forest bg-forest text-paper"
                            : "border-rule-strong bg-transparent"
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      </span>
                      <span
                        className={`text-[0.9rem] leading-snug ${
                          checked ? "text-subtle line-through" : "text-ink"
                        }`}
                      >
                        {t(sign)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <h2 className="border-b border-ink/80 pb-2 text-[0.76rem] font-semibold uppercase tracking-[0.12em] text-ink">
              {lang === "en" ? "02 | Drying & target conditions" : "02 | सुखाई एवं आदर्श स्थिति"}
            </h2>
            <dl className="divide-y divide-rule/75 text-[0.9rem]">
              <div className="grid grid-cols-[130px_1fr] gap-4 py-3.5">
                <dt className="text-subtle">
                  {lang === "en" ? "Safe moisture" : "सुरक्षित नमी"}
                </dt>
                <dd className="font-semibold text-forest">
                  {t(crop.storage.safeMoisturePct)}
                </dd>
              </div>
              <div className="grid grid-cols-[130px_1fr] gap-4 py-3.5">
                <dt className="text-subtle">
                  {lang === "en" ? "Drying / cooling" : "सुखाई / ठंडक"}
                </dt>
                <dd className="leading-relaxed text-ink">
                  {t(crop.storage.dryingTarget)}
                </dd>
              </div>
              <div className="grid grid-cols-[130px_1fr] gap-4 py-3.5">
                <dt className="text-subtle">
                  {lang === "en" ? "Ideal store" : "आदर्श भंडार"}
                </dt>
                <dd className="leading-relaxed text-ink">
                  {t(crop.storage.idealTempHumidity)}
                </dd>
              </div>
            </dl>
          </section>

          <section>
            <h2 className="inline-flex w-full items-center gap-1.5 border-b border-ink/80 pb-2 text-[0.76rem] font-semibold uppercase tracking-[0.12em] text-brick">
              <AlertCircle className="h-4 w-4" strokeWidth={2} />
              {lang === "en" ? "Watch for spoilage signs" : "खराबी के शुरुआती संकेत"}
            </h2>
            <ul className="divide-y divide-rule/75">
              {crop.storage.spoilageSigns.map((sign) => (
                <li
                  key={sign.en}
                  className="border-l-2 border-brick py-3 pl-3.5 text-[0.88rem] text-ink"
                >
                  {t(sign)}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-col gap-8 lg:border-l lg:border-rule lg:pl-10">
          <section>
            <h2 className="border-b border-ink/80 pb-2 text-[0.76rem] font-semibold uppercase tracking-[0.12em] text-ink">
              {lang === "en" ? "03 | Recommended storage methods" : "03 | उपयुक्त भंडारण तरीके"}
            </h2>
            <div className="divide-y divide-rule border-b border-rule">
              {crop.storage.methods.map((method) => (
                <div key={method.name.en} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[1.28rem] text-ink">
                      {t(method.name)}
                    </h3>
                    <span
                      className={`text-[0.72rem] font-semibold uppercase tracking-[0.08em] ${
                        method.costTier === "low"
                          ? "text-forest"
                          : method.costTier === "medium"
                            ? "text-ochre"
                            : "text-muted"
                      }`}
                    >
                      {costTierLabel(method.costTier)}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[0.84rem] font-medium text-forest">
                    {t(method.shelfLife)}
                  </p>
                  <p className="mt-1 text-[0.88rem] leading-relaxed text-muted">
                    {t(method.bestFor)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section
            className={`border-l-[3px] py-2 pl-5 ${
              storagePreview.storeVsSell.verdict === "store_wait"
                ? "border-forest"
                : storagePreview.storeVsSell.verdict === "sell_now"
                  ? "border-ochre"
                  : "border-rule-strong"
            }`}
          >
            <p className="text-[0.72rem] font-semibold uppercase tracking-[0.11em] text-subtle">
              {lang === "en"
                ? "Seasonal sell vs. store preview"
                : "मौसमी बिक्री बनाम भंडारण अनुमान"}
            </p>
            <p className="mt-1.5 font-serif text-[1.4rem] text-ink">
              {storagePreview.storeVsSell.verdict === "store_wait"
                ? lang === "en"
                  ? `Consider storing ~${storagePreview.storeVsSell.monthsStored} mo (${t(MONTH_LABELS_SHORT[storagePreview.storeVsSell.peakMonthIndex])})`
                  : `~${storagePreview.storeVsSell.monthsStored} माह रोकें (${t(MONTH_LABELS_SHORT[storagePreview.storeVsSell.peakMonthIndex])})`
                : storagePreview.storeVsSell.verdict === "sell_now"
                  ? lang === "en"
                    ? "Selling near harvest is safer"
                    : "कटाई के आसपास बेचना सुरक्षित है"
                  : lang === "en"
                    ? "Sell now or short storage are nearly tied"
                    : "अभी बेचें या थोड़ा रोकें | लगभग बराबर"}
            </p>
            <p className="mt-1 text-[0.88rem] text-muted">
              {t(storagePreview.storeVsSell.summary)}
            </p>
            {storagePreview.storeVsSell.netAdvantage !== 0 &&
              !crop.storage.isPerishable && (
                <p className="mt-2 font-mono text-[0.9rem] font-semibold tabular text-ink">
                  {lang === "en" ? "Est. net difference:" : "अनुमानित शुद्ध अंतर:"}{" "}
                  <span
                    className={
                      storagePreview.storeVsSell.netAdvantage > 0
                        ? "text-forest"
                        : "text-brick"
                    }
                  >
                    {storagePreview.storeVsSell.netAdvantage > 0 ? "+" : ""}
                    {formatINR(storagePreview.storeVsSell.netAdvantage)}
                  </span>
                </p>
              )}

            <Link
              href="/profit"
              className="mt-4 inline-flex items-center gap-2 border-b-[1.5px] border-ink pb-0.5 text-[0.88rem] font-semibold text-ink hover:border-forest hover:text-forest"
            >
              {lang === "en"
                ? "Open full profit & price trend ledger"
                : "पूरा मुनाफ़ा व भाव रुझान खोलें"}
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
