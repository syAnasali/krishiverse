"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, LogOut, Plus, Trash2 } from "lucide-react";
import { CROPS, getCropBySlug } from "@/data/crops";
import { useLanguage } from "@/lib/i18n/context";
import type { AreaUnit, CropSlug } from "@/lib/schemas";
import { useAuth } from "@/lib/supabase/auth-context";
import { deleteProfitSnapshot, updateUserProfile } from "@/lib/supabase/db";
import {
  AREA_UNIT_LABELS,
  MONTH_LABELS_SHORT,
  formatINR,
  getTodayIsoLocal,
} from "@/lib/units";
import { CropArt } from "./CropArt";

const AREA_UNITS: AreaUnit[] = ["acre", "hectare", "bigha"];

export function AccountView() {
  const router = useRouter();
  const { lang, setLang, t } = useLanguage();
  const {
    loading,
    user,
    profile,
    farms,
    activeFarmId,
    snapshots,
    refreshAccountData,
    signOut,
    addPlot,
    switchPlot,
    removePlot,
  } = useAuth();

  const [nameInput, setNameInput] = useState<string>("");
  const [nameEditing, setNameEditing] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // Add new plot form
  const [showNewPlot, setShowNewPlot] = useState(false);
  const [plotName, setPlotName] = useState("");
  const [plotCrop, setPlotCrop] = useState<CropSlug>("wheat");
  const [plotSowing, setPlotSowing] = useState("");
  const [plotArea, setPlotArea] = useState("2");
  const [plotUnit, setPlotUnit] = useState<AreaUnit>("acre");
  const [plotErr, setPlotErr] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="py-12 text-[0.94rem] text-muted">
        {lang === "en" ? "Loading account..." : "खाता लोड हो रहा है..."}
      </div>
    );
  }

  if (!user) {
    return (
      <section className="max-w-xl py-10">
        <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
          {lang === "en" ? "Farmer Account" : "किसान खाता"}
        </p>
        <h1 className="mt-2 font-serif text-[2.3rem] leading-tight text-ink">
          {lang === "en"
            ? "Sign in to sync your plots across devices."
            : "अपने खेत हर डिवाइस पर सिंक करने के लिए लॉग इन करें।"}
        </h1>
        <p className="mt-3 text-[0.96rem] text-muted">
          {lang === "en"
            ? "Your plots, daily checklists, and saved profit calculations are stored privately per account."
            : "आपके खेत, दैनिक जाँच सूची और सहेजे गए मुनाफ़ा हिसाब आपके खाते में सुरक्षित रहते हैं।"}
        </p>
        <Link
          href="/login"
          className="mt-7 inline-flex items-center gap-2 bg-forest px-5 py-3 text-[0.92rem] font-semibold text-paper hover:bg-forest-hover"
        >
          {lang === "en" ? "Sign in or create account" : "लॉग इन या नया खाता बनाएँ"}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  const displayName = profile?.full_name || user.email?.split("@")[0] || "Farmer";

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const { error } = await updateUserProfile(user.id, {
      full_name: nameInput.trim(),
    });
    if (!error) {
      setNameEditing(false);
      setSaveMsg(lang === "en" ? "Profile updated." : "प्रोफ़ाइल सहेजी गई।");
      await refreshAccountData();
    }
  }

  async function handleCreatePlot(e: React.FormEvent) {
    e.preventDefault();
    setPlotErr(null);
    const areaVal = Number.parseFloat(plotArea);
    if (!Number.isFinite(areaVal) || areaVal <= 0) {
      setPlotErr(lang === "en" ? "Enter a valid area." : "सही रकबा दर्ज करें।");
      return;
    }
    const { error } = await addPlot(
      {
        cropSlug: plotCrop,
        sowingDate: plotSowing || getTodayIsoLocal(),
        areaValue: areaVal,
        areaUnit: plotUnit,
      },
      plotName.trim() || `${plotCrop.toUpperCase()} Plot`
    );
    if (error) {
      setPlotErr(error);
    } else {
      setShowNewPlot(false);
      setPlotName("");
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <header className="flex flex-col justify-between gap-5 border-b border-ink/80 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-forest">
            {lang === "en" ? "Farmer Account" : "किसान खाता"}
          </p>
          <h1 className="mt-1.5 font-serif text-[2.3rem] leading-[1.08] font-normal text-ink sm:text-[2.85rem]">
            {displayName}
          </h1>
          <p className="mt-1 text-[0.9rem] text-muted">{user.email}</p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex cursor-pointer items-center gap-2 self-start border-b border-brick pb-0.5 text-[0.88rem] font-medium text-brick hover:opacity-80 sm:self-auto"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.8} />
          {lang === "en" ? "Sign out" : "लॉग आउट"}
        </button>
      </header>

      {/* Profile settings strip */}
      <section className="grid grid-cols-1 gap-6 border-b border-rule pb-8 md:grid-cols-2">
        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-subtle">
            {lang === "en" ? "Display name" : "प्रदर्शित नाम"}
          </p>
          {!nameEditing ? (
            <div className="mt-1.5 flex items-baseline gap-4">
              <span className="text-[1rem] font-medium text-ink">{displayName}</span>
              <button
                type="button"
                onClick={() => {
                  setNameInput(profile?.full_name ?? "");
                  setNameEditing(true);
                  setSaveMsg(null);
                }}
                className="cursor-pointer border-b border-rule-strong pb-0.5 text-[0.8rem] text-forest hover:border-forest"
              >
                {lang === "en" ? "Edit" : "बदलें"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSaveName} className="mt-2 flex items-baseline gap-3">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="border-b border-ink/60 bg-transparent pb-1 text-[0.95rem] text-ink focus:border-forest focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer bg-forest px-3 py-1 text-[0.8rem] font-semibold text-paper"
              >
                {lang === "en" ? "Save" : "सहेजें"}
              </button>
              <button
                type="button"
                onClick={() => setNameEditing(false)}
                className="cursor-pointer text-[0.8rem] text-muted"
              >
                {lang === "en" ? "Cancel" : "रद्द करें"}
              </button>
            </form>
          )}
          {saveMsg && <p className="mt-1 text-[0.78rem] text-forest">{saveMsg}</p>}
        </div>

        <div>
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-subtle">
            {lang === "en" ? "Preferred language" : "पसंदीदा भाषा"}
          </p>
          <div className="mt-2 flex gap-5 text-[0.9rem]">
            {(["en", "hi"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={async () => {
                  setLang(code);
                  await updateUserProfile(user.id, { preferred_lang: code });
                }}
                className={`cursor-pointer border-b-2 pb-0.5 font-medium ${
                  lang === code
                    ? "border-forest text-forest"
                    : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {code === "en" ? "English" : "हिन्दी"}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Multi-plot farm management */}
      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink/80 pb-3">
          <h2 className="font-serif text-[1.6rem] text-ink">
            {lang === "en" ? "My saved plots" : "मेरे सहेजे गए खेत"} ({farms.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setPlotSowing(getTodayIsoLocal());
              setShowNewPlot((v) => !v);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-forest px-3.5 py-2 text-[0.84rem] font-semibold text-paper hover:bg-forest-hover"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            {lang === "en" ? "Add plot" : "नया खेत जोड़ें"}
          </button>
        </div>

        {showNewPlot && (
          <form
            onSubmit={handleCreatePlot}
            className="grid grid-cols-1 gap-4 border-b border-rule bg-linen/50 px-4 py-5 sm:grid-cols-5 sm:items-end"
          >
            <div>
              <label
                htmlFor="new-plot-name"
                className="block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-subtle"
              >
                {lang === "en" ? "Plot name" : "खेत का नाम"}
              </label>
              <input
                id="new-plot-name"
                type="text"
                value={plotName}
                onChange={(e) => setPlotName(e.target.value)}
                placeholder={lang === "en" ? "North Field" : "उत्तरी खेत"}
                className="mt-1 w-full border-b border-ink/60 bg-transparent pb-1.5 text-[0.9rem] focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-plot-crop"
                className="block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-subtle"
              >
                {lang === "en" ? "Crop" : "फसल"}
              </label>
              <select
                id="new-plot-crop"
                value={plotCrop}
                onChange={(e) => setPlotCrop(e.target.value as CropSlug)}
                className="mt-1 w-full border-b border-ink/60 bg-transparent pb-1.5 text-[0.9rem] focus:border-forest focus:outline-none"
              >
                {CROPS.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {t(c.name)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-plot-date"
                className="block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-subtle"
              >
                {lang === "en" ? "Sowing date" : "बुवाई तिथि"}
              </label>
              <input
                id="new-plot-date"
                type="date"
                value={plotSowing}
                onChange={(e) => setPlotSowing(e.target.value)}
                className="mt-1 w-full border-b border-ink/60 bg-transparent pb-1.5 font-mono text-[0.86rem] focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="new-plot-area"
                className="block text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-subtle"
              >
                {lang === "en" ? "Area" : "रकबा"}
              </label>
              <div className="mt-1 flex items-baseline gap-2 border-b border-ink/60 pb-1">
                <input
                  id="new-plot-area"
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={plotArea}
                  onChange={(e) => setPlotArea(e.target.value)}
                  className="w-16 bg-transparent font-mono text-[0.9rem] focus:outline-none"
                />
                <select
                  value={plotUnit}
                  onChange={(e) => setPlotUnit(e.target.value as AreaUnit)}
                  className="bg-transparent text-[0.84rem] focus:outline-none"
                >
                  {AREA_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {t(AREA_UNIT_LABELS[u])}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="cursor-pointer bg-forest px-4 py-2 text-[0.84rem] font-semibold text-paper hover:bg-forest-hover"
              >
                {lang === "en" ? "Save plot" : "सहेजें"}
              </button>
              <button
                type="button"
                onClick={() => setShowNewPlot(false)}
                className="cursor-pointer text-[0.82rem] text-muted"
              >
                {lang === "en" ? "Cancel" : "रद्द"}
              </button>
            </div>
            {plotErr && (
              <p className="text-[0.82rem] text-brick sm:col-span-5">{plotErr}</p>
            )}
          </form>
        )}

        {farms.length === 0 ? (
          <p className="border-b border-rule py-6 text-[0.92rem] text-muted">
            {lang === "en"
              ? "No saved plots yet. Add one above or pick a crop from Find Crop."
              : "अभी कोई खेत सहेजा नहीं गया। ऊपर जोड़ें या फसल चुनें से शुरू करें।"}
          </p>
        ) : (
          <ul className="divide-y divide-rule border-b border-rule">
            {farms.map((plot) => {
              const crop = getCropBySlug(plot.crop_slug);
              const isActive = plot.id === activeFarmId;
              return (
                <li
                  key={plot.id}
                  className={`flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center ${
                    isActive ? "border-l-[3px] border-forest bg-linen/45 pl-4 pr-3" : ""
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <CropArt slug={plot.crop_slug} rounded="rounded-none" className="h-14 w-16" />
                    <div>
                      <div className="flex flex-wrap items-baseline gap-2.5">
                        <h3 className="font-serif text-[1.3rem] text-ink">
                          {plot.plot_name}
                        </h3>
                        <span className="text-[0.84rem] text-muted">
                          {crop ? t(crop.name) : plot.crop_slug}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-forest">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                            {lang === "en" ? "Active" : "सक्रिय"}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[0.8rem] text-subtle tabular">
                        {plot.area_value} {t(AREA_UNIT_LABELS[plot.area_unit])} |{" "}
                        {lang === "en" ? "Sown" : "बुवाई"} {plot.sowing_date}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-5 text-[0.84rem]">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => switchPlot(plot.id)}
                        className="cursor-pointer border-b border-forest pb-0.5 font-semibold text-forest"
                      >
                        {lang === "en" ? "Set active" : "सक्रिय करें"}
                      </button>
                    )}
                    <Link
                      href="/dashboard"
                      onClick={() => {
                        if (!isActive) switchPlot(plot.id);
                      }}
                      className="border-b border-ink/60 pb-0.5 font-medium text-ink hover:border-forest hover:text-forest"
                    >
                      {lang === "en" ? "Open diary" : "डायरी खोलें"} →
                    </Link>
                    <button
                      type="button"
                      onClick={() => removePlot(plot.id)}
                      aria-label="Delete plot"
                      className="cursor-pointer text-subtle transition-colors hover:text-brick"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Saved profit snapshots */}
      <section>
        <div className="flex items-baseline justify-between border-b border-ink/80 pb-3">
          <h2 className="font-serif text-[1.6rem] text-ink">
            {lang === "en" ? "Saved profit snapshots" : "सहेजे गए मुनाफ़ा हिसाब"} (
            {snapshots.length})
          </h2>
          <Link
            href="/profit"
            className="border-b border-forest pb-0.5 text-[0.84rem] font-semibold text-forest"
          >
            {lang === "en" ? "New calculation" : "नया हिसाब"} →
          </Link>
        </div>

        {snapshots.length === 0 ? (
          <p className="border-b border-rule py-6 text-[0.92rem] text-muted">
            {lang === "en"
              ? "Nothing saved yet. Click 'Save to account' on the Profit page."
              : "अभी कुछ सहेजा नहीं गया। मुनाफ़ा पृष्ठ पर 'खाते में सहेजें' पर क्लिक करें।"}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[0.86rem]">
              <thead>
                <tr className="border-b border-rule text-[0.72rem] uppercase tracking-[0.09em] text-subtle">
                  <th className="py-2.5 pr-4 font-semibold">
                    {lang === "en" ? "Crop" : "फसल"}
                  </th>
                  <th className="py-2.5 pr-4 font-semibold">
                    {lang === "en" ? "Area" : "रकबा"}
                  </th>
                  <th className="py-2.5 pr-4 font-semibold">
                    {lang === "en" ? "Harvest" : "कटाई"}
                  </th>
                  <th className="py-2.5 pr-4 text-right font-semibold">
                    {lang === "en" ? "Rate/qtl" : "भाव/क्विं"}
                  </th>
                  <th className="py-2.5 pr-4 text-right font-semibold">
                    {lang === "en" ? "Net profit" : "शुद्ध लाभ"}
                  </th>
                  <th className="py-2.5 text-right font-semibold" />
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/75 tabular">
                {snapshots.map((snap) => {
                  const crop = getCropBySlug(snap.crop_slug);
                  return (
                    <tr key={snap.id}>
                      <td className="py-3 pr-4 font-serif text-[1.08rem] text-ink">
                        {crop ? t(crop.name) : snap.crop_slug}
                      </td>
                      <td className="py-3 pr-4 text-muted">
                        {snap.area_value} {t(AREA_UNIT_LABELS[snap.area_unit])}
                      </td>
                      <td className="py-3 pr-4 text-muted">
                        {t(MONTH_LABELS_SHORT[snap.harvest_month] ?? MONTH_LABELS_SHORT[0])}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-ink">
                        {formatINR(snap.selling_price_per_qtl)}
                      </td>
                      <td
                        className={`py-3 pr-4 text-right font-mono font-semibold ${
                          snap.net_profit >= 0 ? "text-forest" : "text-brick"
                        }`}
                      >
                        {formatINR(snap.net_profit)}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteProfitSnapshot(user.id, snap.id);
                            await refreshAccountData();
                          }}
                          aria-label="Delete snapshot"
                          className="cursor-pointer text-subtle hover:text-brick"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.8} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
