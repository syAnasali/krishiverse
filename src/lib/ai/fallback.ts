import { CROPS, getCropBySlug } from "@/data/crops";
import type { Crop, CropSlug } from "@/lib/schemas";
import { scaleDose } from "@/lib/units";

export interface AskContextPayload {
  lang: "en" | "hi";
  cropSlug?: CropSlug;
  cropAgeDays?: number;
  stageId?: string;
  areaAcres?: number;
  soilType?: string;
  waterLevel?: string;
  season?: string;
  locationName?: string;
  weatherSummary?: {
    tempMaxC: number;
    tempMinC: number;
    humidityPct: number;
    rainNext48hMm: number;
    windKmh: number;
  };
}

export interface AiQuotaInfo {
  used: number;
  limit: number;
  remaining: number;
}

export interface AskResult {
  answer: string;
  source: "gemini" | "field-guide";
  model?: string;
  configured: boolean;
  requiresAuth?: boolean;
  quota?: AiQuotaInfo;
  notice?: string;
}

const CROP_KEYWORDS: Array<{ slug: CropSlug; terms: string[] }> = [
  { slug: "wheat", terms: ["wheat", "gehu", "gehun", "गेहूँ", "गेहूं", "rabi"] },
  { slug: "rice", terms: ["rice", "paddy", "dhan", "chawal", "धान", "चावल"] },
  { slug: "cotton", terms: ["cotton", "kapas", "कपास"] },
  { slug: "chickpea", terms: ["chickpea", "chana", "gram", "चना"] },
  { slug: "tomato", terms: ["tomato", "tamatar", "टमाटर"] },
];

function detectCrop(question: string, activeSlug?: CropSlug): Crop | null {
  const q = question.toLowerCase();
  for (const entry of CROP_KEYWORDS) {
    if (entry.terms.some((t) => q.includes(t))) {
      return getCropBySlug(entry.slug) ?? null;
    }
  }
  if (activeSlug) {
    return getCropBySlug(activeSlug) ?? null;
  }
  return null;
}

function getStageForContext(crop: Crop, stageId?: string, cropAgeDays?: number) {
  if (stageId) {
    const exact = crop.stages.find((s) => s.id === stageId);
    if (exact) return exact;
  }
  if (typeof cropAgeDays === "number" && cropAgeDays >= 0) {
    const byDay = crop.stages.find(
      (s) => cropAgeDays >= s.startDay && cropAgeDays <= s.endDay
    );
    if (byDay) return byDay;
    return cropAgeDays < crop.stages[0].startDay
      ? crop.stages[0]
      : crop.stages[crop.stages.length - 1];
  }
  return crop.stages[0];
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

export function buildFieldGuideAnswer(
  question: string,
  ctx: AskContextPayload,
  reason: "unconfigured" | "unavailable" = "unconfigured"
): AskResult {
  const lang = ctx.lang;
  const q = question.toLowerCase();
  const crop = detectCrop(question, ctx.cropSlug);
  const safeArea = Math.max(0.1, ctx.areaAcres ?? 1);

  const notice =
    reason === "unconfigured"
      ? lang === "hi"
        ? "ऑफ़लाइन गाइड | लाइव AI के लिए साइन इन करें या GEMINI_API_KEY जोड़ें।"
        : "Offline guide | sign in or add GEMINI_API_KEY for live AI."
      : lang === "hi"
      ? "लाइव AI अस्थायी रूप से अनुपलब्ध है | ऑफ़लाइन गाइड से उत्तर।"
      : "Live AI unavailable | answered from Field Guide.";

  if (!crop) {
    const cropNames = CROPS.map((c) => c.name[lang]).join(", ");
    const answer =
      lang === "hi"
        ? `मैं अभी आपके ऑफ़लाइन फसल गाइड (${cropNames}) के आधार पर मदद कर सकता हूँ। कृपया फसल का नाम और अपनी समस्या लिखें:\n- सिंचाई व बारिश में पानी कब दें\n- खाद, यूरिया या DAP की मात्रा\n- पत्तियों में पीलापन, झुलसा, रतुआ या कीट\n- कटाई का समय, नमी व भंडारण\n- लागत, ब्रेक-ईवन या मंडी में बेचने का निर्णय\n\nबेहतर सुझाव के लिए /dashboard में अपनी सक्रिय फसल चुनें।`
        : `I can help right now using the built-in Field Guide for: ${cropNames}. Try mentioning the crop and topic:\n- Irrigation timing and rain adjustments\n- Manure, urea, or DAP doses\n- Yellowing leaves, blight, rust, or pests\n- Harvest signs, drying moisture, and storage\n- Costs, break-even rate, or selling vs. holding\n\nTip: Set your active plot on /dashboard so every answer matches your exact crop stage.`;
    return { answer, source: "field-guide", configured: reason === "unavailable", notice };
  }

  const stage = getStageForContext(crop, ctx.stageId, ctx.cropAgeDays);
  const rain48 = ctx.weatherSummary?.rainNext48hMm ?? 0;
  const maxTemp = ctx.weatherSummary?.tempMaxC;
  const humidity = ctx.weatherSummary?.humidityPct;

  // 1. Disease / pest / yellowing / spray questions
  if (
    hasAny(q, [
      "disease",
      "pest",
      "blight",
      "rust",
      "aphid",
      "yellow",
      "spot",
      "rot",
      "wilt",
      "curl",
      "worm",
      "borer",
      "spray",
      "fungus",
      "bug",
      "insect",
      "रोग",
      "कीट",
      "पीला",
      "झुलसा",
      "रतुआ",
      "धब्ब",
      "छिड़क",
      "स्प्रे",
      "फफूंद",
      "माहू",
      "सूख",
      "सड़",
    ])
  ) {
    const matched = crop.diseases.filter(
      (d) =>
        q.includes(d.name.en.toLowerCase()) ||
        q.includes(d.name.hi.toLowerCase()) ||
        d.affectedStages.includes(stage.id)
    );
    const list = (matched.length > 0 ? matched : crop.diseases).slice(0, 3);
    const lines = list.map((d) => {
      const symptoms = d.symptoms[0][lang];
      const precaution = d.precautions[0][lang];
      return lang === "hi"
        ? `- ${d.name.hi}: लक्षण: ${symptoms} बचाव: ${precaution}`
        : `- ${d.name.en}: Symptom: ${symptoms} Action: ${precaution}`;
    });
    const sprayTip = list[0]?.sprayNote[lang] ?? "";
    const weatherNote =
      ctx.weatherSummary && (rain48 >= 5 || ctx.weatherSummary.windKmh >= 18)
        ? lang === "hi"
          ? `\nमौसम सावधानी: अगले 48 घंटों में ~${rain48} मिमी बारिश या तेज हवा (${Math.round(ctx.weatherSummary.windKmh)} किमी/घंटा) है, इसलिए अभी छिड़काव टालें।`
          : `\nWeather check: Hold spraying for now (~${rain48} mm rain or ${Math.round(ctx.weatherSummary.windKmh)} km/h wind forecast).`
        : humidity !== undefined && humidity >= 75
        ? lang === "hi"
          ? `\nमौसम सावधानी: नमी अधिक (${Math.round(humidity)}%) है, इसलिए फफूंद रोगों के लिए निचली पत्तियों की नियमित जाँच करें।`
          : `\nWeather check: Humidity is high (${Math.round(humidity)}%), so scout lower leaves frequently for fungal spots.`
        : "";
    const answer =
      lang === "hi"
        ? `${crop.name.hi} (${stage.name.hi}) में प्रमुख संभावित रोग/कीट:\n${lines.join("\n")}${weatherNote}\n\n${sprayTip}`
        : `Key disease and pest checks for ${crop.name.en} (${stage.name.en}):\n${lines.join("\n")}${weatherNote}\n\n${sprayTip}`;
    return { answer, source: "field-guide", configured: reason === "unavailable", notice };
  }

  // 2. Irrigation / water / rain questions
  if (
    hasAny(q, [
      "water",
      "irrigat",
      "rain",
      "dry",
      "heat",
      "flood",
      "moisture",
      "सिंचाई",
      "पानी",
      "बारिश",
      "सूखा",
      "गर्मी",
      "नमी",
    ])
  ) {
    const rainNote =
      ctx.weatherSummary && rain48 >= 8
        ? lang === "hi"
          ? `\nबारिश चेतावनी: अगले 48 घंटों में ~${rain48} मिमी बारिश संभावित है। अभी सिंचाई 48 घंटे रोकें और जल निकासी जाँचें।`
          : `\nRain adjustment: ~${rain48} mm rain is expected over the next 48 hours. Pause irrigation for now and check furrow drainage.`
        : maxTemp !== undefined && maxTemp >= crop.suitability.heatSensitiveAboveC
        ? lang === "hi"
          ? `\nगर्मी चेतावनी: तापमान ${Math.round(maxTemp)}°C तक जा सकता है (सीमा ${crop.suitability.heatSensitiveAboveC}°C)। सुबह ठंडे समय हल्की सिंचाई करें।`
          : `\nHeat check: Max temp may reach ${Math.round(maxTemp)}°C (above ${crop.suitability.heatSensitiveAboveC}°C threshold). Prefer calm early-morning watering.`
        : "";
    const interval =
      stage.irrigation.intervalDays === 0
        ? lang === "hi"
          ? "इस चरण में नियमित सिंचाई बंद रहती है।"
          : "No routine irrigation scheduled in this stage."
        : lang === "hi"
        ? `लक्ष्य अंतराल: हर ${stage.irrigation.intervalDays} दिन${stage.irrigation.critical ? " (अत्यंत महत्वपूर्ण चरण)" : ""}।`
        : `Target interval: every ${stage.irrigation.intervalDays} days${stage.irrigation.critical ? " (critical yield stage)" : ""}.`;
    const answer =
      lang === "hi"
        ? `${crop.name.hi} | ${stage.name.hi} (दिन ${stage.startDay} से ${stage.endDay}):\n- ${stage.irrigation.guidance.hi}\n- ${interval}${rainNote}\n- बचने वाली बात: ${stage.donts[0].hi}`
        : `${crop.name.en} | ${stage.name.en} (Days ${stage.startDay} to ${stage.endDay}):\n- ${stage.irrigation.guidance.en}\n- ${interval}${rainNote}\n- Avoid: ${stage.donts[0].en}`;
    return { answer, source: "field-guide", configured: reason === "unavailable", notice };
  }

  // 3. Fertilizer / manure / nutrient questions
  if (
    hasAny(q, [
      "fertiliz",
      "manure",
      "urea",
      "dap",
      "potash",
      "mop",
      "fym",
      "compost",
      "nutrient",
      "npk",
      "zinc",
      "खाद",
      "यूरिया",
      "डीएपी",
      "पोटाश",
      "गोबर",
      "पोषण",
      "उर्वरक",
    ])
  ) {
    const currentLines = stage.nutrients.map((n) => {
      const scaled = scaleDose(n.amountPerAcre, safeArea);
      return lang === "hi"
        ? `- ${n.name.hi}: ${scaled} ${n.unit.hi} (${safeArea.toFixed(1)} एकड़ हेतु) | ${n.timing.hi}`
        : `- ${n.name.en}: ${scaled} ${n.unit.en} (for ${safeArea.toFixed(1)} acre) | ${n.timing.en}`;
    });
    const nextWithNutrients = crop.stages.find(
      (s) => s.startDay > stage.endDay && s.nutrients.length > 0
    );
    const nextBlock = nextWithNutrients
      ? lang === "hi"
        ? `\n\nअगली खाद (${nextWithNutrients.name.hi}, दिन ${nextWithNutrients.startDay}+):\n` +
          nextWithNutrients.nutrients
            .map(
              (n) =>
                `- ${n.name.hi}: ${scaleDose(n.amountPerAcre, safeArea)} ${n.unit.hi} | ${n.timing.hi}`
            )
            .join("\n")
        : `\n\nNext scheduled feed (${nextWithNutrients.name.en}, Day ${nextWithNutrients.startDay}+):\n` +
          nextWithNutrients.nutrients
            .map(
              (n) =>
                `- ${n.name.en}: ${scaleDose(n.amountPerAcre, safeArea)} ${n.unit.en} | ${n.timing.en}`
            )
            .join("\n")
      : "";
    const answer =
      currentLines.length > 0
        ? lang === "hi"
          ? `${crop.name.hi} (${stage.name.hi}) में वर्तमान खाद सलाह:\n${currentLines.join("\n")}${nextBlock}`
          : `Current nutrient plan for ${crop.name.en} (${stage.name.en}):\n${currentLines.join("\n")}${nextBlock}`
        : lang === "hi"
        ? `${crop.name.hi} की ${stage.name.hi} अवस्था में अतिरिक्त आधार खाद निर्धारित नहीं है। अनावश्यक यूरिया से बचें।${nextBlock}`
        : `No extra fertilizer dose is scheduled during ${stage.name.en} for ${crop.name.en}. Avoid excess urea.${nextBlock}`;
    return { answer, source: "field-guide", configured: reason === "unavailable", notice };
  }

  // 4. Harvest / storage / moisture questions
  if (
    hasAny(q, [
      "harvest",
      "store",
      "storage",
      "dry",
      "sack",
      "bag",
      "moisture",
      "spoil",
      "shelf",
      "कटाई",
      "भंडारण",
      "सुखा",
      "बोरे",
      "खराब",
      "सड़न",
    ])
  ) {
    const methods = crop.storage.methods
      .slice(0, 3)
      .map((m) => `- ${m.name[lang]}: ${m.shelfLife[lang]}`)
      .join("\n");
    const answer =
      lang === "hi"
        ? `${crop.name.hi} | कटाई व भंडारण:\n- कटाई का संकेत: ${crop.storage.harvestSigns[0].hi}\n- सुरक्षित नमी: ${crop.storage.safeMoisturePct.hi}\n- सुखाना: ${crop.storage.dryingTarget.hi}\n${methods}\n- खराबी के संकेत: ${crop.storage.spoilageSigns[0].hi}`
        : `${crop.name.en} | Harvest & Storage:\n- Harvest sign: ${crop.storage.harvestSigns[0].en}\n- Safe moisture: ${crop.storage.safeMoisturePct.en}\n- Drying: ${crop.storage.dryingTarget.en}\n${methods}\n- Spoilage check: ${crop.storage.spoilageSigns[0].en}`;
    return { answer, source: "field-guide", configured: reason === "unavailable", notice };
  }

  // 5. Profit / cost / price / mandi questions
  if (
    hasAny(q, [
      "profit",
      "cost",
      "price",
      "mandi",
      "sell",
      "msp",
      "income",
      "yield",
      "money",
      "earn",
      "मुनाफ",
      "लागत",
      "भाव",
      "मंडी",
      "बेच",
      "उपज",
      "कमाई",
      "खर्च",
    ])
  ) {
    const c = crop.economics.costsPerAcre;
    const totalPerAcre =
      c.seed + c.manureFertilizer + c.irrigation + c.labor + c.pestCare + c.harvestTransport;
    const breakEven = Math.round(totalPerAcre / crop.economics.yieldQuintalsPerAcre.avg);
    const estRevenue =
      crop.economics.yieldQuintalsPerAcre.avg * crop.economics.baselinePricePerQuintal;
    const estProfit = Math.round((estRevenue - totalPerAcre) * safeArea);
    const answer =
      lang === "hi"
        ? `${crop.name.hi} | अनुमानित मंडी हिसाब (${safeArea.toFixed(1)} एकड़):\n- प्रति एकड़ लागत: ₹${totalPerAcre.toLocaleString("en-IN")}\n- औसत उपज: ${crop.economics.yieldQuintalsPerAcre.avg} क्विंटल/एकड़\n- आधार भाव: ₹${crop.economics.baselinePricePerQuintal.toLocaleString("en-IN")}/क्विंटल\n- ब्रेक-ईवन दर: ₹${breakEven.toLocaleString("en-IN")}/क्विंटल\n- अनुमानित शुद्ध लाभ: ₹${estProfit.toLocaleString("en-IN")}\n\nसटीक खर्च व 12-माह के भाव रुझान के लिए /profit पेज खोलें।`
        : `${crop.name.en} | Indicative mandi snapshot (${safeArea.toFixed(1)} acre):\n- Cost per acre: Rs ${totalPerAcre.toLocaleString("en-IN")}\n- Average yield: ${crop.economics.yieldQuintalsPerAcre.avg} qtl/acre\n- Baseline price: Rs ${crop.economics.baselinePricePerQuintal.toLocaleString("en-IN")}/qtl\n- Break-even rate: Rs ${breakEven.toLocaleString("en-IN")}/qtl\n- Estimated net profit: Rs ${estProfit.toLocaleString("en-IN")}\n\nOpen /profit to edit local costs, yields, and compare holding vs. selling now.`;
    return { answer, source: "field-guide", configured: reason === "unavailable", notice };
  }

  // 6. General stage / sowing / overview answer
  const dos = stage.dos.slice(0, 3).map((d) => `- ${d[lang]}`).join("\n");
  const donts = stage.donts.slice(0, 2).map((d) => `- ${d[lang]}`).join("\n");
  const answer =
    lang === "hi"
      ? `${crop.name.hi} | ${stage.name.hi} (दिन ${stage.startDay} से ${stage.endDay}):\n${stage.summary.hi}\n\nअभी क्या करें:\n${dos}\n\nक्या न करें:\n${donts}\n\nसिंचाई: ${stage.irrigation.guidance.hi}`
      : `${crop.name.en} | ${stage.name.en} (Days ${stage.startDay} to ${stage.endDay}):\n${stage.summary.en}\n\nWhat to do now:\n${dos}\n\nWhat to avoid:\n${donts}\n\nIrrigation: ${stage.irrigation.guidance.en}`;
  return { answer, source: "field-guide", configured: reason === "unavailable", notice };
}
