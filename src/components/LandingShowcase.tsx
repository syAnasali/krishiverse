"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CloudRain,
  Compass,
  IndianRupee,
  Package,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { CropArt } from "./CropArt";
import { ScoreDial } from "./ScoreDial";
import { RiskPulseDot, WeatherAmbient } from "./WeatherAmbient";

interface ShowcaseChapter {
  num: string;
  href: string;
  icon: typeof Compass;
  kicker: { en: string; hi: string };
  title: { en: string; hi: string };
  body: { en: string; hi: string };
  cta: { en: string; hi: string };
}

const CHAPTERS: ShowcaseChapter[] = [
  {
    num: "01",
    href: "/recommend",
    icon: Compass,
    kicker: { en: "Before sowing", hi: "बुवाई से पहले" },
    title: { en: "Which crop fits this plot?", hi: "इस खेत में कौन-सी फसल चलेगी?" },
    body: {
      en: "Match soil type, monsoon or winter season, water supply, pH, and drainage against five core Indian crops. Every point is open to inspect | no mystery score.",
      hi: "मिट्टी, मौसम, पानी, pH और जल निकासी के आधार पर पाँच प्रमुख फसलों का मूल्यांकन करें। हर अंक का कारण साफ दिखता है।",
    },
    cta: { en: "Test my soil", hi: "मिट्टी जाँचें" },
  },
  {
    num: "02",
    href: "/dashboard",
    icon: CloudRain,
    kicker: { en: "Every morning", hi: "हर सुबह" },
    title: { en: "Water, feed & early disease watch", hi: "सिंचाई, खाद और रोग चेतावनी" },
    body: {
      en: "Open-Meteo forecasts steer irrigation automatically | holding water before heavy rain and flagging cool, humid stretches that trigger Tomato Late Blight or Rice Blast.",
      hi: "Open-Meteo मौसम के अनुसार भारी बारिश से पहले सिंचाई रुकती है और नम हवा में झुलसा या ब्लास्ट की चेतावनी तुरंत मिलती है।",
    },
    cta: { en: "Open field diary", hi: "डायरी खोलें" },
  },
  {
    num: "03",
    href: "/storage",
    icon: Package,
    kicker: { en: "After cutting", hi: "कटाई के बाद" },
    title: { en: "Dry safely, avoid silent rot", hi: "सही सुखाई, खराबी से बचाव" },
    body: {
      en: "Tick off harvest maturity signs, hit safe moisture levels before bagging, and compare hermetic bags, elevated pallets, neem storage, or zero-energy cool chambers.",
      hi: "कटाई के संकेत जाँचें, सुरक्षित नमी तक सुखाएँ और हर्मेटिक बैग, तख्ते या जीरो-एनर्जी कूल चैंबर की तुलना करें।",
    },
    cta: { en: "Read storage notes", hi: "भंडारण नोट्स" },
  },
  {
    num: "04",
    href: "/profit",
    icon: IndianRupee,
    kicker: { en: "At the mandi", hi: "मंडी में" },
    title: { en: "Count the cost before harvest week", hi: "कटाई से पहले लागत और भाव तौलें" },
    body: {
      en: "Edit real per-acre costs and local mandi rates, inspect break-even yield, follow 12-month price waves, and check whether holding your harvest beats selling right away.",
      hi: "प्रति एकड़ खर्च व स्थानीय मंडी भाव भरें, लागत भाव देखें और जानें कि फसल रोककर बेचना फायदेमंद है या तुरंत बेचना।",
    },
    cta: { en: "Open mandi ledger", hi: "मंडी बही खोलें" },
  },
];

const MINI_BARS = [42, 38, 30, 26, 33, 46, 58, 66, 74, 82, 92, 86];

export function LandingShowcase() {
  const { lang, t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);
  const sectionRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.chapterIndex);
            if (Number.isFinite(idx)) {
              setActiveIdx(idx);
            }
          }
        }
      },
      { rootMargin: "-38% 0px -38% 0px", threshold: 0.05 }
    );

    sectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const progressPct = ((activeIdx + 1) / CHAPTERS.length) * 100;

  return (
    <section
      aria-labelledby="showcase-heading"
      className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start lg:gap-16"
    >
      {/* Left sticky open editorial preview plate (zero boxy shadow card!) */}
      <div className="lg:sticky lg:top-24">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
          {lang === "en" ? "From seed to mandi" : "बुवाई से मंडी तक"}
        </p>
        <h2
          id="showcase-heading"
          className="mt-2 font-serif text-[2rem] leading-[1.1] font-normal text-ink sm:text-[2.5rem]"
        >
          {lang === "en" ? (
            <>
              Four notebooks, <em className="italic text-forest">one season.</em>
            </>
          ) : (
            "चार बही, पूरा एक सीजन।"
          )}
        </h2>

        {/* Minimal vertical chapter index */}
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 lg:flex-col lg:gap-1">
          {CHAPTERS.map((ch, idx) => {
            const active = activeIdx === idx;
            return (
              <button
                key={ch.num}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  sectionRefs.current[idx]?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  });
                }}
                className={`flex cursor-pointer items-center gap-3 border-l-2 py-1.5 pl-3 text-left text-[0.86rem] transition-colors ${
                  active
                    ? "border-forest font-semibold text-forest"
                    : "border-rule text-muted hover:text-ink"
                }`}
              >
                <span className="font-mono text-[0.74rem] tabular">{ch.num}</span>
                <span>{t(ch.title)}</span>
              </button>
            );
          })}
        </div>

        {/* Open hairline-framed live instrument figure */}
        <div className="relative mt-7 border-y border-ink/70 bg-linen/35">
          <div className="h-[2px] w-full bg-rule">
            <div
              className="h-full bg-forest transition-all duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="relative min-h-[245px] py-6 px-1">
            {/* Stage 0: Compass Score Dial */}
            <div
              className={`transition-all duration-300 ${
                activeIdx === 0
                  ? "relative opacity-100 translate-y-0"
                  : "pointer-events-none absolute inset-x-1 inset-y-6 opacity-0 translate-y-3"
              }`}
            >
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-subtle">
                {lang === "en" ? "Live plot match" : "खेत मिलान उदाहरण"}
              </p>
              <div className="mt-4 flex items-center gap-4">
                <CropArt slug="cotton" rounded="rounded-[3px]" className="h-20 w-24" />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[1.6rem] leading-tight text-ink">
                    {lang === "en" ? "Cotton" : "कपास"}
                  </p>
                  <p className="text-[0.82rem] text-muted">
                    {lang === "en"
                      ? "Kharif · Black soil · Medium water"
                      : "खरीफ · काली मिट्टी · मध्यम पानी"}
                  </p>
                </div>
                <ScoreDial score={activeIdx === 0 ? 97 : 20} tone="forest" />
              </div>
              <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-rule pt-4 text-[0.78rem]">
                <div>
                  <dt className="text-subtle">{lang === "en" ? "Soil" : "मिट्टी"}</dt>
                  <dd className="font-mono font-semibold text-forest tabular">30/30</dd>
                </div>
                <div>
                  <dt className="text-subtle">{lang === "en" ? "Season" : "मौसम"}</dt>
                  <dd className="font-mono font-semibold text-forest tabular">25/25</dd>
                </div>
                <div>
                  <dt className="text-subtle">{lang === "en" ? "Water" : "पानी"}</dt>
                  <dd className="font-mono font-semibold text-forest tabular">25/25</dd>
                </div>
              </dl>
            </div>

            {/* Stage 1: Live Rain + Blight Radar */}
            <div
              className={`transition-all duration-300 ${
                activeIdx === 1
                  ? "relative opacity-100 translate-y-0"
                  : "pointer-events-none absolute inset-x-1 inset-y-6 opacity-0 translate-y-3"
              }`}
            >
              <div className="relative overflow-hidden rounded-[3px] bg-[#1e3a32] p-4 text-paper">
                <WeatherAmbient mode="rain" />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.11em] text-[#cae2d6]">
                      {lang === "en" ? "Forecast trigger · 48h" : "पूर्वानुमान · 48 घंटे"}
                    </p>
                    <p className="mt-1 font-serif text-[1.35rem]">
                      {lang === "en" ? "Pause irrigation | 28 mm rain" : "सिंचाई रोकें | 28 मिमी बारिश"}
                    </p>
                  </div>
                  <CloudRain className="h-8 w-8 shrink-0 text-[#d8efe2]" strokeWidth={1.5} />
                </div>
              </div>

              <div className="mt-4 border-l-[3px] border-brick bg-brick-soft/55 py-3 pl-4 pr-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 font-serif text-[1.18rem] text-ink">
                    <RiskPulseDot level="high" />
                    {lang === "en" ? "Late Blight Alert" : "पछेती झुलसा अलर्ट"}
                  </span>
                  <span className="text-[0.7rem] font-semibold uppercase tracking-[0.08em] text-brick">
                    {lang === "en" ? "High" : "गंभीर"}
                  </span>
                </div>
                <p className="mt-1 text-[0.8rem] text-muted">
                  {lang === "en"
                    ? "Humidity 89% at 18-22°C for 3 consecutive days"
                    : "लगातार 3 दिन नमी 89% व तापमान 18-22°C"}
                </p>
              </div>
            </div>

            {/* Stage 2: Safe Storage & Moisture */}
            <div
              className={`transition-all duration-300 ${
                activeIdx === 2
                  ? "relative opacity-100 translate-y-0"
                  : "pointer-events-none absolute inset-x-1 inset-y-6 opacity-0 translate-y-3"
              }`}
            >
              <div className="flex items-center gap-4">
                <CropArt slug="wheat" rounded="rounded-[3px]" className="h-20 w-24" />
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-subtle">
                    {lang === "en" ? "Safe storage target" : "सुरक्षित भंडारण लक्ष्य"}
                  </p>
                  <p className="mt-0.5 font-serif text-[1.6rem] leading-tight text-forest">
                    {lang === "en" ? "Below 12% moisture" : "12% से कम नमी"}
                  </p>
                </div>
              </div>
              <dl className="mt-4 divide-y divide-rule border-t border-rule text-[0.85rem]">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-ink">
                    {lang === "en" ? "Hermetic PICS bags" : "एयरटाइट हर्मेटिक बैग"}
                  </dt>
                  <dd className="font-mono text-[0.8rem] font-semibold text-forest">
                    {lang === "en" ? "8-12 months" : "8-12 माह"}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="font-medium text-ink">
                    {lang === "en" ? "Jute sacks on pallets" : "लकड़ी के तख्तों पर बोरे"}
                  </dt>
                  <dd className="font-mono text-[0.8rem] font-semibold text-ochre">
                    {lang === "en" ? "4-6 months" : "4-6 माह"}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Stage 3: Rising 12-Month Price Wave */}
            <div
              className={`transition-all duration-300 ${
                activeIdx === 3
                  ? "relative opacity-100 translate-y-0"
                  : "pointer-events-none absolute inset-x-1 inset-y-6 opacity-0 translate-y-3"
              }`}
            >
              <div className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-subtle">
                    {lang === "en" ? "Wheat · Harvest vs peak" : "गेहूँ · कटाई बनाम सर्वोच्च"}
                  </p>
                  <p className="mt-0.5 font-serif text-[1.5rem] text-forest">
                    {lang === "en" ? "Hold ~7 mo (+₹3,348)" : "~7 माह रोकें (+₹3,348)"}
                  </p>
                </div>
                <span className="font-mono text-[0.76rem] font-semibold text-forest">
                  {lang === "en" ? "ROI +97%" : "ROI +97%"}
                </span>
              </div>

              <svg viewBox="0 0 360 112" className="mt-4 w-full" aria-hidden="true">
                {MINI_BARS.map((h, i) => {
                  const fill = i === 3 ? "#a45610" : i === 10 ? "#244f36" : "#cfc9ba";
                  return (
                    <rect
                      key={i}
                      x={i * 30 + 6}
                      y={104 - h * 0.9}
                      width={18}
                      height={h * 0.9}
                      rx={1}
                      fill={fill}
                      className={activeIdx === 3 ? "animate-bar-grow" : ""}
                      style={{ animationDelay: `${i * 32}ms` }}
                    />
                  );
                })}
                <line x1={0} x2={360} y1={105} y2={105} stroke="#b4ac9a" strokeWidth={1} />
              </svg>
              <div className="mt-2 flex items-center justify-between text-[0.72rem]">
                <span className="font-medium text-ochre">
                  ■ {lang === "en" ? "Apr harvest dip" : "अप्रैल कटाई भाव"}
                </span>
                <span className="font-medium text-forest">
                  ■ {lang === "en" ? "Nov peak rate" : "नवंबर सर्वोच्च भाव"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right scrolling open editorial chapters (hairline ledger, zero cards!) */}
      <div className="divide-y divide-rule border-y border-rule">
        {CHAPTERS.map((ch, idx) => {
          const Icon = ch.icon;
          const active = activeIdx === idx;
          return (
            <div
              key={ch.num}
              ref={(el) => {
                sectionRefs.current[idx] = el;
              }}
              data-chapter-index={idx}
              className={`border-l-[3px] py-10 pl-6 transition-all duration-300 lg:min-h-[250px] ${
                active
                  ? "border-forest opacity-100"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[0.74rem] font-semibold uppercase tracking-[0.12em] text-forest">
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                  {t(ch.kicker)}
                </span>
                <span className="font-mono text-[0.82rem] text-subtle tabular">
                  {ch.num}
                </span>
              </div>

              <h3 className="mt-3 font-serif text-[1.75rem] leading-[1.14] text-ink sm:text-[2.1rem]">
                {t(ch.title)}
              </h3>
              <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-muted">
                {t(ch.body)}
              </p>

              <Link
                href={ch.href}
                className="group mt-5 inline-flex items-center gap-2 border-b-[1.5px] border-ink pb-1 text-[0.88rem] font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
              >
                {t(ch.cta)}
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
