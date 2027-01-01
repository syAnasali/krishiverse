"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { getCropBySlug } from "@/data/crops";
import { useActiveFarm, useLocation } from "@/hooks/useFarmState";
import { useLanguage } from "@/lib/i18n/context";
import { RECOMMEND_COPY } from "@/lib/i18n/recommend";
import type { CropSlug } from "@/lib/schemas";
import { formatINR, formatNumber, getTodayIsoLocal } from "@/lib/units";
import { CropArt } from "./CropArt";

export function CropAlmanacView({ slug }: { slug: CropSlug }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const { setFarm } = useActiveFarm();
  const { location } = useLocation();
  const crop = getCropBySlug(slug);

  if (!crop) return null;

  const totalCostPerAcre =
    crop.economics.costsPerAcre.seed +
    crop.economics.costsPerAcre.manureFertilizer +
    crop.economics.costsPerAcre.irrigation +
    crop.economics.costsPerAcre.labor +
    crop.economics.costsPerAcre.pestCare +
    crop.economics.costsPerAcre.harvestTransport;

  function handleGrowNow() {
    if (!crop) return;
    setFarm({
      cropSlug: crop.slug,
      sowingDate: getTodayIsoLocal(),
      areaValue: 2,
      areaUnit: "acre",
      locationName: location.name,
      lat: location.lat,
      lon: location.lon,
    });
    router.push("/dashboard");
  }

  return (
    <article className="flex flex-col gap-10">
      <header className="animate-rise border-b border-ink/80 pb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[0.82rem] font-medium text-muted transition-colors hover:text-forest"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
          {lang === "en" ? "Back to home" : "मुख्य पृष्ठ पर लौटें"}
        </Link>

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <CropArt
              slug={crop.slug}
              rounded="rounded-[4px]"
              className="h-28 w-36 sm:h-32 sm:w-40"
            />
            <div>
              <p className="font-mono text-[0.76rem] italic text-subtle">
                {crop.scientificName}
              </p>
              <h1 className="mt-1 font-serif text-[2.4rem] leading-[1.06] font-normal text-ink sm:text-[3.05rem]">
                {t(crop.name)}
              </h1>
              <p className="mt-2 max-w-xl text-[0.98rem] leading-relaxed text-muted">
                {t(crop.tagline)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={handleGrowNow}
              className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] bg-forest px-5 py-2.5 text-[0.9rem] font-semibold text-paper hover:bg-forest-hover"
            >
              {lang === "en" ? "Start growing this crop" : "यह फसल शुरू करें"}
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </button>
            <Link
              href="/profit"
              className="border-b border-ink/60 pb-0.5 text-[0.88rem] font-medium text-ink hover:border-forest hover:text-forest"
            >
              {lang === "en" ? "Profit ledger" : "मुनाफ़ा हिसाब"} →
            </Link>
          </div>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-b border-rule pb-7 sm:grid-cols-4">
        {[
          {
            lbl: lang === "en" ? "Seasons" : "मौसम",
            val: crop.suitability.seasons
              .map((s) => t(RECOMMEND_COPY.seasons[s].label))
              .join(", "),
          },
          {
            lbl: lang === "en" ? "Cycle length" : "फसल अवधि",
            val: t(crop.suitability.durationRangeLabel),
          },
          {
            lbl: lang === "en" ? "Ideal temperature" : "आदर्श तापमान",
            val: `${crop.suitability.idealTempRangeC[0]}-${crop.suitability.idealTempRangeC[1]}°C`,
          },
          {
            lbl: lang === "en" ? "Ideal soil pH" : "आदर्श मिट्टी pH",
            val: `${crop.suitability.idealPhRange[0]}-${crop.suitability.idealPhRange[1]}`,
          },
          {
            lbl: lang === "en" ? "Primary soils" : "प्रमुख मिट्टी",
            val: crop.suitability.primarySoils
              .map((s) => t(RECOMMEND_COPY.soils[s].label))
              .join(", "),
          },
          {
            lbl: lang === "en" ? "Seed rate" : "बीज दर",
            val: t(crop.suitability.seedRatePerAcre),
          },
          {
            lbl: lang === "en" ? "Spacing" : "पौध दूरी",
            val: t(crop.suitability.spacing),
          },
          {
            lbl: lang === "en" ? "Avg. cost / acre" : "औसत लागत / एकड़",
            val: formatINR(totalCostPerAcre),
          },
        ].map((spec) => (
          <div key={spec.lbl}>
            <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-subtle">
              {spec.lbl}
            </dt>
            <dd className="mt-1 text-[0.95rem] font-medium text-ink tabular">
              {spec.val}
            </dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="border-b border-ink/80 pb-2.5 text-[0.76rem] font-semibold uppercase tracking-[0.14em] text-ink">
          {lang === "en" ? "Growth stages & care" : "वृद्धि चरण एवं देखभाल"}
        </h2>
        <ol className="divide-y divide-rule border-b border-rule">
          {crop.stages.map((stage, idx) => (
            <li
              key={stage.id}
              className="grid grid-cols-1 gap-5 py-6 lg:grid-cols-[240px_1fr]"
            >
              <div>
                <p className="font-mono text-[0.74rem] font-semibold text-forest tabular">
                  0{idx + 1} | D{stage.startDay}-{stage.endDay}
                </p>
                <h3 className="mt-1 font-serif text-[1.32rem] text-ink">
                  {t(stage.name)}
                </h3>
                <p className="mt-1.5 text-[0.83rem] text-muted">
                  {t(stage.irrigation.guidance)}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-forest">
                    {lang === "en" ? "Do" : "क्या करें"}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[0.86rem] text-ink">
                    {stage.dos.map((d) => (
                      <li key={d.en} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest"
                          strokeWidth={2.4}
                        />
                        <span>{t(d)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-brick">
                    {lang === "en" ? "Don't" : "क्या न करें"}
                  </p>
                  <ul className="mt-2 space-y-1.5 text-[0.86rem] text-ink">
                    {stage.donts.map((d) => (
                      <li key={d.en} className="flex items-start gap-2">
                        <X
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brick"
                          strokeWidth={2.4}
                        />
                        <span>{t(d)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {stage.nutrients.length > 0 && (
                  <p className="border-t border-rule/80 pt-3 text-[0.84rem] text-ink tabular sm:col-span-2">
                    <strong className="text-[0.72rem] uppercase tracking-[0.09em] text-subtle">
                      {lang === "en" ? "Nutrients per acre:" : "प्रति एकड़ खाद:"}
                    </strong>{" "}
                    {stage.nutrients
                      .map(
                        (n) =>
                          `${t(n.name)} ${formatNumber(n.amountPerAcre)} ${t(n.unit)} (${t(n.timing)})`
                      )
                      .join(" | ")}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-12">
        <section>
          <h2 className="border-b border-ink/80 pb-2.5 text-[0.76rem] font-semibold uppercase tracking-[0.14em] text-ink">
            {lang === "en" ? "Key diseases & pests" : "प्रमुख रोग एवं कीट"}
          </h2>
          <ul className="divide-y divide-rule border-b border-rule">
            {crop.diseases.map((d) => (
              <li key={d.id} className="py-4">
                <h3 className="font-serif text-[1.2rem] text-ink">{t(d.name)}</h3>
                <p className="mt-1 text-[0.85rem] text-muted">{t(d.symptoms[0])}</p>
                <p className="mt-1.5 text-[0.84rem] font-medium text-forest">
                  {t(d.precautions[0])}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="border-b border-ink/80 pb-2.5 text-[0.76rem] font-semibold uppercase tracking-[0.14em] text-ink">
            {lang === "en" ? "Storage & economics snapshot" : "भंडारण व आर्थिक झलक"}
          </h2>
          <dl className="divide-y divide-rule/80 border-b border-rule text-[0.88rem]">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-subtle">
                {lang === "en" ? "Safe moisture" : "सुरक्षित नमी"}
              </dt>
              <dd className="font-semibold text-forest">
                {t(crop.storage.safeMoisturePct)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-subtle">
                {lang === "en" ? "Typical yield (avg)" : "औसत उपज"}
              </dt>
              <dd className="font-mono font-medium text-ink tabular">
                {crop.economics.yieldQuintalsPerAcre.avg}{" "}
                {lang === "en" ? "qtl/acre" : "क्विं/एकड़"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-subtle">
                {lang === "en" ? "Baseline price" : "अनुमानित भाव"}
              </dt>
              <dd className="font-mono font-medium text-ink tabular">
                {formatINR(crop.economics.baselinePricePerQuintal)}/
                {lang === "en" ? "qtl" : "क्विं"}
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-6 text-[0.86rem]">
            <Link
              href="/storage"
              className="border-b border-ink/60 pb-0.5 font-medium text-ink hover:border-forest hover:text-forest"
            >
              {lang === "en" ? "Full storage guide" : "पूर्ण भंडारण गाइड"} →
            </Link>
            <Link
              href="/profit"
              className="border-b border-forest pb-0.5 font-semibold text-forest hover:text-forest-hover"
            >
              {lang === "en" ? "Profit calculator" : "मुनाफ़ा कैलकुलेटर"} →
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
