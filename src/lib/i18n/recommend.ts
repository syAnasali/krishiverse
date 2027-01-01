import type { FitLabel } from "../engines/recommend";
import type { LocalizedText } from "./types";
import type {
  DrainageLevel,
  PhBucket,
  Season,
  SoilType,
  WaterLevel,
} from "../schemas";

export const RECOMMEND_COPY = {
  eyebrow: { en: "Soil & Water Check", hi: "मिट्टी और पानी जाँच" },
  title: {
    en: "What should grow in this plot?",
    hi: "इस खेत में क्या बोना सही रहेगा?",
  },
  subtitle: {
    en: "Enter what you actually know | leave pH unknown if untested. Scores settle live beside your plot.",
    hi: "जितना पता है उतना ही चुनें | मिट्टी जाँच न हुई हो तो pH अज्ञात रखें। अंक साथ-साथ बदलते हैं।",
  },
  fields: {
    season: { en: "Growing season", hi: "फसल का मौसम" },
    soil: { en: "Soil type", hi: "मिट्टी का प्रकार" },
    water: { en: "Water availability", hi: "पानी की उपलब्धता" },
    ph: { en: "Soil pH (if tested)", hi: "मिट्टी का pH (यदि जाँचा हो)" },
    drainage: { en: "Field drainage", hi: "खेत में जल निकासी" },
    area: { en: "Farm area", hi: "खेत का रकबा" },
  },
  seasons: {
    kharif: {
      label: { en: "Kharif", hi: "खरीफ" },
      hint: { en: "Jun–Oct", hi: "जून–अक्तू" },
    },
    rabi: {
      label: { en: "Rabi", hi: "रबी" },
      hint: { en: "Nov–Mar", hi: "नव–मार्च" },
    },
    zaid: {
      label: { en: "Zaid", hi: "जायद" },
      hint: { en: "Apr–May", hi: "अप्रैल–मई" },
    },
  } satisfies Record<Season, { label: LocalizedText; hint: LocalizedText }>,
  soils: {
    alluvial: {
      label: { en: "Alluvial", hi: "जलोढ़" },
      hint: { en: "River plains", hi: "मैदानी उपजाऊ" },
    },
    black: {
      label: { en: "Black (Regur)", hi: "काली (रेगुर)" },
      hint: { en: "Moisture-holding", hi: "नमी धारक" },
    },
    loamy: {
      label: { en: "Loamy", hi: "दोमट" },
      hint: { en: "Balanced & airy", hi: "संतुलित" },
    },
    red: {
      label: { en: "Red", hi: "लाल" },
      hint: { en: "Iron-rich upland", hi: "हल्की लाल" },
    },
    clay: {
      label: { en: "Clay", hi: "चिकनी" },
      hint: { en: "Heavy & wet", hi: "भारी व गीली" },
    },
    sandy: {
      label: { en: "Sandy", hi: "बलुई" },
      hint: { en: "Fast-draining", hi: "शीघ्र सूखने वाली" },
    },
  } satisfies Record<SoilType, { label: LocalizedText; hint: LocalizedText }>,
  water: {
    low: {
      label: { en: "Low / Rainfed", hi: "कम / वर्षा आधारित" },
      hint: { en: "1–2 irrigations max", hi: "अधिकतम 1–2 सिंचाई" },
    },
    medium: {
      label: { en: "Medium / Limited", hi: "मध्यम / सीमित" },
      hint: { en: "Tubewell / canal", hi: "नलकूप / नहर" },
    },
    high: {
      label: { en: "High / Assured", hi: "अधिक / सुनिश्चित" },
      hint: { en: "Flood / steady supply", hi: "निरंतर उपलब्धता" },
    },
  } satisfies Record<WaterLevel, { label: LocalizedText; hint: LocalizedText }>,
  ph: {
    acidic: { en: "Acidic (<6.2)", hi: "अम्लीय (<6.2)" },
    neutral: { en: "Neutral (6.3–7.5)", hi: "उदासीन (6.3–7.5)" },
    alkaline: { en: "Alkaline (>7.5)", hi: "क्षारीय (>7.5)" },
    unknown: { en: "Don't know", hi: "पता नहीं" },
  } satisfies Record<PhBucket, LocalizedText>,
  drainage: {
    poor: { en: "Holds water", hi: "पानी रुकता है" },
    moderate: { en: "Moderate", hi: "मध्यम निकासी" },
    well: { en: "Well-drained", hi: "अच्छी निकासी" },
  } satisfies Record<DrainageLevel, LocalizedText>,
  fitLabels: {
    strong: { en: "Strong fit", hi: "उत्तम मेल" },
    good: { en: "Good fit", hi: "अच्छा मेल" },
    moderate: { en: "Moderate fit", hi: "सामान्य मेल" },
    risky: { en: "Risky choice", hi: "जोखिमपूर्ण" },
  } satisfies Record<FitLabel, LocalizedText>,
  results: {
    heading: { en: "How each crop reads this plot", hi: "इस खेत पर हर फसल का हाल" },
    whyFits: { en: "Why it fits", hi: "क्यों उपयुक्त है" },
    watchOut: { en: "Watch out", hi: "सावधानी" },
    estProfit: { en: "Est. net profit", hi: "अनुमानित शुद्ध लाभ" },
    perAcre: { en: "/ acre", hi: "/ एकड़" },
    forFarm: { en: "for your field", hi: "आपके खेत हेतु" },
    breakdown: { en: "Score breakdown", hi: "अंक विवरण" },
    hideBreakdown: { en: "Hide breakdown", hi: "विवरण छिपाएँ" },
    growThis: { en: "Grow this crop", hi: "यह फसल लगाएँ" },
    sowingDateLabel: { en: "Sowing / transplant date", hi: "बुवाई / रोपाई की तिथि" },
    startPlan: { en: "Start daily plan", hi: "दैनिक योजना शुरू करें" },
    cancel: { en: "Cancel", hi: "रद्द करें" },
    activeBadge: { en: "Active crop", hi: "सक्रिय फसल" },
    seedRate: { en: "Seed rate", hi: "बीज दर" },
    duration: { en: "Cycle", hi: "अवधि" },
    tempNote: { en: "Scored using", hi: "तापमान आधार" },
    useLiveTemp: { en: "Use live forecast temp", hi: "लाइव तापमान उपयोग करें" },
    useSeasonTemp: { en: "Use season average", hi: "मौसम औसत उपयोग करें" },
    scoreParts: {
      soil: { en: "Soil", hi: "मिट्टी" },
      seasonTemp: { en: "Season & temp", hi: "मौसम व ताप" },
      water: { en: "Water", hi: "पानी" },
      ph: { en: "pH", hi: "pH" },
      drainage: { en: "Drainage", hi: "निकासी" },
    },
  },
} as const;
