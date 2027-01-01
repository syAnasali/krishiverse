"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Pause, Play } from "lucide-react";
import { CROPS, getCropBySlug } from "@/data/crops";
import {
  useActiveFarm,
  useLocation,
  useTodayIso,
  useWeather,
  useWeatherScenario,
} from "@/hooks/useFarmState";
import { buildDailyPlan } from "@/lib/engines";
import { useLanguage } from "@/lib/i18n/context";
import { RECOMMEND_COPY } from "@/lib/i18n/recommend";
import { UI_COPY } from "@/lib/i18n/ui";
import type { CropSlug } from "@/lib/schemas";
import { formatINR, toAcres } from "@/lib/units";
import { describeWeatherCode } from "@/lib/weather";
import { CropArt } from "./CropArt";
import { FieldCinemaCanvas, REEL_CROPS } from "./FieldCinemaCanvas";
import { LandingShowcase } from "./LandingShowcase";
import { ScrollReveal } from "./ScrollReveal";
import { WeatherIcon } from "./WeatherIcon";

const MARQUEE_ITEMS = [
  { en: "WHEAT · गेहूँ", hi: "गेहूँ · WHEAT" },
  { en: "RICE · धान", hi: "धान · RICE" },
  { en: "COTTON · कपास", hi: "कपास · COTTON" },
  { en: "CHICKPEA · चना", hi: "चना · CHICKPEA" },
  { en: "TOMATO · टमाटर", hi: "टमाटर · TOMATO" },
  { en: "OPEN-METEO 7-DAY FORECAST", hi: "OPEN-METEO 7-दिन मौसम" },
  { en: "ZERO API KEYS", hi: "बिना API कुंजी" },
  { en: "OFFLINE READY", hi: "ऑफ़लाइन तैयार" },
  { en: "NO LOGIN NEEDED", hi: "बिना लॉगिन" },
];

export function HomeView() {
  const { lang, t } = useLanguage();
  const { farm } = useActiveFarm();
  const { location } = useLocation();
  const { scenario } = useWeatherScenario();
  const { weather } = useWeather(location, scenario);
  const todayIso = useTodayIso();

  const [heroPaused, setHeroPaused] = useState(false);
  const [heroScene, setHeroScene] = useState(0);
  const [heroProgress, setHeroProgress] = useState(0);
  const [spotlightSlug, setSpotlightSlug] = useState<CropSlug>("tomato");

  const activeCropInfo = (() => {
    if (!farm || !todayIso) return null;
    const crop = getCropBySlug(farm.cropSlug);
    if (!crop) return null;
    const plan = buildDailyPlan(
      crop,
      farm.sowingDate,
      todayIso,
      toAcres(farm.areaValue, farm.areaUnit),
      weather?.days
    );
    return { crop, plan };
  })();

  const spotlightCrop = getCropBySlug(spotlightSlug) ?? CROPS[0];
  const todayCond = describeWeatherCode(weather?.days[0]?.weatherCode);

  return (
    <div className="flex flex-col">
      {/* 1. Full-bleed ultra-minimal 5-crop cinema reel hero */}
      <section className="relative flex min-h-[calc(100svh-7.25rem)] w-full flex-col justify-between overflow-hidden bg-[#102119] text-paper md:min-h-[calc(100svh-3.5rem)]">
        <div className="absolute inset-0">
          <FieldCinemaCanvas
            paused={heroPaused}
            activeScene={heroScene}
            onSceneChange={setHeroScene}
            onProgress={setHeroProgress}
          />
        </div>

        {/* Minimal single top-right sky reading */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl justify-end px-5 pt-6 text-[0.78rem] text-paper/90 sm:px-8 lg:px-10 tabular">
          <span className="inline-flex items-center gap-2">
            <WeatherIcon kind={todayCond.icon} className="h-4 w-4 text-[#f4d892]" />
            <span>{location.name}</span>
            <span className="text-paper/45">|</span>
            <strong className="font-semibold text-paper">
              {weather ? `${Math.round(weather.currentTempC)}°C` : "22°C"}
            </strong>
          </span>
        </div>

        {/* Ultra-minimal monumental headline */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
          <h1 className="max-w-3xl font-serif text-[3.15rem] leading-[1.0] font-normal tracking-[-0.03em] text-[#fcfaf4] sm:text-[5rem] lg:text-[6rem]">
            {lang === "en" ? (
              <>
                Sow right.
                <br />
                <em className="italic text-[#f6d990]">Sell right.</em>
              </>
            ) : (
              <>
                सही बोएँ।
                <br />
                <em className="italic text-[#f6d990]">सही बेचें।</em>
              </>
            )}
          </h1>

          <div className="mt-9 flex flex-wrap items-center gap-7">
            <Link
              href={activeCropInfo ? "/dashboard" : "/recommend"}
              className="group inline-flex items-center gap-2.5 bg-[#fcfbf7] px-6 py-3.5 text-[0.94rem] font-semibold text-forest transition-colors hover:bg-[#f4e8ca]"
            >
              {activeCropInfo
                ? `${t(activeCropInfo.crop.name)} | ${lang === "en" ? `Day ${activeCropInfo.plan.cropAgeDays}` : `दिन ${activeCropInfo.plan.cropAgeDays}`}`
                : t(UI_COPY.home.ctaPrimary)}
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                strokeWidth={2}
              />
            </Link>

            <Link
              href={activeCropInfo ? "/recommend" : "/dashboard"}
              className="border-b border-paper/75 pb-1 text-[0.94rem] font-medium text-paper transition-colors hover:border-[#f6d990] hover:text-[#f6d990]"
            >
              {activeCropInfo
                ? t(UI_COPY.home.ctaPrimary)
                : t(UI_COPY.home.ctaSecondary)}
            </Link>
          </div>
        </div>

        {/* Sleek 5-crop cinema reel bar (no Scroll text) */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center gap-5 px-5 pb-6 sm:gap-8 sm:px-8 lg:px-10">
          <button
            type="button"
            onClick={() => setHeroPaused((p) => !p)}
            aria-label={heroPaused ? "Play animation" : "Pause animation"}
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-paper/35 text-paper transition-colors hover:border-[#f6d990] hover:text-[#f6d990]"
          >
            {heroPaused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={2} />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={2} />
            )}
          </button>

          <div className="grid flex-1 grid-cols-5 gap-2.5 sm:gap-4">
            {REEL_CROPS.map((slug, idx) => {
              const cropData = getCropBySlug(slug);
              const isActive = heroScene === idx;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => {
                    setHeroScene(idx);
                    setHeroProgress(0);
                  }}
                  className="group cursor-pointer text-left"
                >
                  <div className="h-[2px] w-full overflow-hidden bg-paper/25">
                    <div
                      className="h-full bg-[#f6d990] transition-[width] duration-100 ease-linear"
                      style={{
                        width: isActive
                          ? `${Math.round(heroProgress * 100)}%`
                          : idx < heroScene
                            ? "100%"
                            : "0%",
                      }}
                    />
                  </div>
                  <span
                    className={`mt-1.5 block truncate text-[0.68rem] uppercase tracking-[0.1em] transition-colors sm:text-[0.74rem] ${
                      isActive
                        ? "font-semibold text-[#f6d990]"
                        : "text-paper/65 group-hover:text-paper"
                    }`}
                  >
                    {cropData ? t(cropData.name).split(" ")[0] : slug}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Calm Field-Almanac Marquee Ribbon */}
      <div className="kv-marquee-wrap overflow-hidden border-b border-rule py-3.5 text-[0.74rem] font-medium tracking-[0.15em] text-muted">
        <div className="kv-marquee-track gap-10 pr-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item.en}-${idx}`}
              className="inline-flex shrink-0 items-center gap-10 whitespace-nowrap"
            >
              <span>{t(item)}</span>
              <span aria-hidden="true" className="text-ochre/70">
                ◆
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Main aligned editorial body below the full-bleed hero */}
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-4 pt-14 sm:gap-20 sm:px-6 sm:pt-20 lg:px-10">
        {/* 3. Signature Sticky Scroll-Driven Showcase */}
        <LandingShowcase />

        {/* 4. Open 5-Crop Spotlight Gallery */}
        <ScrollReveal>
          <section aria-labelledby="spotlight-heading">
            <div className="flex flex-col gap-1 border-b border-ink/80 pb-4 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
                  {t(UI_COPY.home.cropsTitle)}
                </p>
                <h2
                  id="spotlight-heading"
                  className="mt-1 font-serif text-[2rem] leading-[1.12] font-normal text-ink sm:text-[2.4rem]"
                >
                  {lang === "en" ? (
                    <>
                      Pick a crop to inspect{" "}
                      <em className="italic text-forest">its full cycle</em>
                    </>
                  ) : (
                    "फसल चुनें और पूरा जीवनचक्र देखें"
                  )}
                </h2>
              </div>
              <p className="text-[0.82rem] text-muted">{t(UI_COPY.home.cropsNote)}</p>
            </div>

            <div className="grid grid-cols-1 gap-8 pt-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
              <div>
                <CropArt
                  key={spotlightCrop.slug}
                  slug={spotlightCrop.slug}
                  rounded="rounded-none"
                  className="animate-page-in h-56 w-full sm:h-72"
                />
                <div className="pt-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-[2.15rem] leading-tight text-ink">
                      {t(spotlightCrop.name)}
                    </h3>
                    <span className="font-mono text-[0.78rem] italic text-subtle">
                      {spotlightCrop.scientificName}
                    </span>
                  </div>
                  <p className="mt-2 text-[0.96rem] leading-relaxed text-muted">
                    {t(spotlightCrop.tagline)}
                  </p>

                  <dl className="mt-5 grid grid-cols-3 gap-5 border-y border-rule py-4 text-[0.82rem] tabular">
                    <div>
                      <dt className="text-subtle">{lang === "en" ? "Cycle" : "अवधि"}</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-ink">
                        {t(spotlightCrop.suitability.durationRangeLabel)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-subtle">{lang === "en" ? "Soil pH" : "मिट्टी pH"}</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-ink">
                        {spotlightCrop.suitability.idealPhRange[0]}-
                        {spotlightCrop.suitability.idealPhRange[1]}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-subtle">{lang === "en" ? "Baseline" : "भाव"}</dt>
                      <dd className="mt-0.5 font-mono font-semibold text-forest">
                        {formatINR(spotlightCrop.economics.baselinePricePerQuintal)}/
                        {lang === "en" ? "qtl" : "क्विं"}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-5 flex flex-wrap items-center gap-6">
                    <Link
                      href={`/crops/${spotlightCrop.slug}`}
                      className="inline-flex items-center gap-2 bg-forest px-5 py-2.5 text-[0.88rem] font-semibold text-paper hover:bg-forest-hover"
                    >
                      {lang === "en" ? "Open crop guide" : "पूर्ण गाइड खोलें"}
                      <ArrowRight className="h-4 w-4" strokeWidth={2} />
                    </Link>
                    <Link
                      href="/recommend"
                      className="border-b border-ink/60 pb-0.5 text-[0.88rem] font-medium text-ink hover:border-forest hover:text-forest"
                    >
                      {lang === "en" ? "Check suitability" : "उपयुक्तता जाँचें"}
                    </Link>
                  </div>
                </div>
              </div>

              <ul className="divide-y divide-rule border-b border-rule lg:border-t">
                {CROPS.map((crop) => {
                  const selected = crop.slug === spotlightCrop.slug;
                  return (
                    <li key={crop.slug}>
                      <button
                        type="button"
                        onMouseEnter={() => setSpotlightSlug(crop.slug)}
                        onClick={() => setSpotlightSlug(crop.slug)}
                        className={`group flex w-full cursor-pointer items-center gap-4 border-l-[3px] py-4 pl-4 pr-2 text-left transition-colors ${
                          selected
                            ? "border-forest bg-linen/65"
                            : "border-transparent hover:bg-linen/35"
                        }`}
                      >
                        <CropArt slug={crop.slug} rounded="rounded-none" className="h-14 w-16" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className={`font-serif text-[1.3rem] leading-tight ${
                                selected ? "font-medium text-forest" : "text-ink"
                              }`}
                            >
                              {t(crop.name)}
                            </span>
                            <span className="font-mono text-[0.72rem] text-subtle">
                              {crop.suitability.seasons
                                .map((s) => t(RECOMMEND_COPY.seasons[s].label))
                                .join(" / ")}
                            </span>
                          </div>
                          <p className="mt-1 truncate text-[0.82rem] text-muted">
                            {t(crop.tagline)}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        </ScrollReveal>

        {/* 5. Deep-Forest Trust Band */}
        <ScrollReveal>
          <section className="bg-[#1a3425] px-6 py-11 text-paper sm:px-10 sm:py-14">
            <p className="text-[0.72rem] font-medium uppercase tracking-[0.16em] text-[#ecd8a4]">
              {lang === "en" ? "Why no black box" : "पारदर्शी और भरोसेमंद क्यों"}
            </p>
            <h2 className="mt-2 max-w-2xl font-serif text-[2rem] leading-[1.12] font-normal sm:text-[2.45rem]">
              {lang === "en"
                ? "Farm advice should show its math, not guess."
                : "खेती की सलाह अनुमान पर नहीं, स्पष्ट नियमों पर चलनी चाहिए।"}
            </h2>

            <dl className="mt-9 grid grid-cols-1 gap-8 border-t border-paper/20 pt-8 sm:grid-cols-3">
              <div>
                <dt className="font-serif text-[2.5rem] leading-none text-[#f3d48c] tabular">
                  100%
                </dt>
                <dd className="mt-2 text-[0.92rem] leading-relaxed text-paper/85">
                  {lang === "en"
                    ? "Deterministic agronomic rules | inspect every soil, rain, and disease trigger yourself."
                    : "नियम-आधारित प्रणाली | मिट्टी, बारिश और रोग चेतावनी का हर कारण साफ देखें।"}
                </dd>
              </div>
              <div>
                <dt className="font-serif text-[2.5rem] leading-none text-[#f3d48c] tabular">
                  ₹0
                </dt>
                <dd className="mt-2 text-[0.92rem] leading-relaxed text-paper/85">
                  {lang === "en"
                    ? "Powered by free no-key Open-Meteo forecasts and local device storage | zero server bills."
                    : "निःशुल्क Open-Meteo मौसम और लोकल स्टोरेज पर आधारित | बिना किसी शुल्क या कुंजी के।"}
                </dd>
              </div>
              <div>
                <dt className="font-serif text-[2.5rem] leading-none text-[#f3d48c]">
                  EN / हि
                </dt>
                <dd className="mt-2 text-[0.92rem] leading-relaxed text-paper/85">
                  {lang === "en"
                    ? "Switches instantaneously between English and Hindi, built as an installable phone web app."
                    : "अंग्रेजी और हिंदी में तुरंत बदलें; फोन पर ऐप की तरह इंस्टॉल करके ऑफ़लाइन भी चलाएँ।"}
                </dd>
              </div>
            </dl>
          </section>
        </ScrollReveal>

        {/* 6. Open Editorial Closing Call to Action */}
        <ScrollReveal>
          <section className="flex flex-col items-start justify-between gap-6 border-t border-ink/80 pt-9 pb-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif text-[1.95rem] leading-tight text-ink sm:text-[2.35rem]">
                {lang === "en" ? (
                  <>
                    Start with <em className="italic text-forest">one plot.</em> One sowing date.
                  </>
                ) : (
                  "एक खेत और एक बुवाई तिथि से शुरुआत करें।"
                )}
              </h2>
              <p className="mt-1.5 text-[0.94rem] text-muted">
                {lang === "en"
                  ? "No signup wall | pick your soil and water and get a live field diary immediately."
                  : "कोई लॉगिन नहीं | मिट्टी और पानी चुनें और तुरंत आज की खेत डायरी पाएँ।"}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-6">
              <Link
                href="/recommend"
                className="inline-flex items-center gap-2 bg-forest px-5 py-3 text-[0.92rem] font-semibold text-paper hover:bg-forest-hover"
              >
                {lang === "en" ? "Check my plot" : "मेरा खेत जाँचें"}
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>
              <Link
                href="/dashboard"
                className="border-b border-ink/60 pb-1 text-[0.9rem] font-medium text-ink hover:border-forest hover:text-forest"
              >
                {lang === "en" ? "Open diary" : "डायरी खोलें"}
              </Link>
            </div>
          </section>
        </ScrollReveal>
      </div>
    </div>
  );
}
