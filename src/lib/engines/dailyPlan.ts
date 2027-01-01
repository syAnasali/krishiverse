import type { LocalizedText } from "../i18n/types";
import type { Crop, ForecastDay, GrowthStage } from "../schemas";
import { addDaysIso, diffDaysUTC, scaleDose } from "../units";

export type IrrigationAction = "irrigate" | "pause" | "monitor" | "dry_off";

export interface IrrigationCall {
  action: IrrigationAction;
  headline: LocalizedText;
  reason: LocalizedText;
  baseIntervalDays: number;
  criticalStage: boolean;
  rainNext48hMm: number;
}

export interface ScaledNutrient {
  name: LocalizedText;
  timing: LocalizedText;
  amount: number;
  unit: LocalizedText;
  amountPerAcre: number;
  note?: LocalizedText;
  isUpcoming: boolean;
}

export interface DailyPlan {
  cropAgeDays: number;
  durationDays: number;
  progressPct: number;
  daysUntilHarvest: number;
  harvestDateIso: string;
  isPreSowing: boolean;
  isHarvestReady: boolean;
  stageIndex: number;
  currentStage: GrowthStage;
  nextStage: GrowthStage | null;
  irrigation: IrrigationCall;
  nutrientsNow: ScaledNutrient[];
  nutrientsUpcoming: ScaledNutrient[];
  dos: LocalizedText[];
  donts: LocalizedText[];
}

export function buildDailyPlan(
  crop: Crop,
  sowingDateIso: string,
  todayIso: string,
  areaAcres: number,
  forecast7Days?: ForecastDay[]
): DailyPlan {
  const rawAge = diffDaysUTC(sowingDateIso, todayIso);
  const cropAgeDays = Math.max(0, rawAge);
  const durationDays = crop.suitability.durationDays;
  const isPreSowing = rawAge < 0;
  const isHarvestReady = rawAge >= durationDays;
  const daysUntilHarvest = Math.max(0, durationDays - rawAge);
  const harvestDateIso = addDaysIso(sowingDateIso, durationDays);
  const progressPct = Math.max(
    0,
    Math.min(100, Math.round((cropAgeDays / durationDays) * 100))
  );

  // Locate active growth stage
  let stageIndex = crop.stages.findIndex(
    (s) => cropAgeDays >= s.startDay && cropAgeDays <= s.endDay
  );
  if (stageIndex === -1) {
    stageIndex = cropAgeDays < crop.stages[0].startDay ? 0 : crop.stages.length - 1;
  }

  const currentStage = crop.stages[stageIndex];
  const nextStage =
    stageIndex < crop.stages.length - 1 ? crop.stages[stageIndex + 1] : null;

  // Evaluate rain/heat over the next 48 hours for smart irrigation advice
  const next48h = (forecast7Days ?? []).slice(0, 2);
  const rainNext48hMm =
    Math.round(next48h.reduce((sum, d) => sum + d.rainMm, 0) * 10) / 10;
  const maxRainProb = next48h.reduce((max, d) => Math.max(max, d.rainProbPct), 0);
  const maxTemp48h = next48h.reduce((max, d) => Math.max(max, d.tempMaxC), -99);
  const highHeat = maxTemp48h >= crop.suitability.heatSensitiveAboveC;
  const heavyRainComing = rainNext48hMm >= 10 || (rainNext48hMm >= 6 && maxRainProb >= 70);

  let irrigation: IrrigationCall;
  if (currentStage.irrigation.intervalDays === 0) {
    irrigation = {
      action: "dry_off",
      headline: {
        en: "No irrigation scheduled at this stage",
        hi: "इस चरण में सिंचाई निर्धारित नहीं है",
      },
      reason: currentStage.irrigation.guidance,
      baseIntervalDays: 0,
      criticalStage: currentStage.irrigation.critical,
      rainNext48hMm,
    };
  } else if (heavyRainComing) {
    irrigation = {
      action: "pause",
      headline: {
        en: `Pause irrigation | ~${rainNext48hMm} mm rain expected`,
        hi: `सिंचाई रोकें | ~${rainNext48hMm} मिमी बारिश का अनुमान`,
      },
      reason: {
        en: `Hold watering for 48 hours and check furrow drainage. Base stage interval is every ${currentStage.irrigation.intervalDays} days.`,
        hi: `48 घंटे सिंचाई रोकें और जल निकासी जाँचें। इस चरण का सामान्य अंतराल ${currentStage.irrigation.intervalDays} दिन है।`,
      },
      baseIntervalDays: currentStage.irrigation.intervalDays,
      criticalStage: currentStage.irrigation.critical,
      rainNext48hMm,
    };
  } else if (highHeat) {
    const adjustedDays = Math.max(1, currentStage.irrigation.intervalDays - 2);
    irrigation = {
      action: "irrigate",
      headline: {
        en: `Check moisture early | high heat (${Math.round(maxTemp48h)}°C)`,
        hi: `नमी जल्दी जाँचें | तेज गर्मी (${Math.round(maxTemp48h)}°C)`,
      },
      reason: {
        en: `High temperature raises evaporation above ${crop.suitability.heatSensitiveAboveC}°C. Consider watering calmly in early morning (~every ${adjustedDays} days).`,
        hi: `तापमान ${crop.suitability.heatSensitiveAboveC}°C से अधिक होने से वाष्पीकरण बढ़ता है। सुबह ठंडे समय हल्की सिंचाई (~हर ${adjustedDays} दिन) पर विचार करें।`,
      },
      baseIntervalDays: currentStage.irrigation.intervalDays,
      criticalStage: currentStage.irrigation.critical,
      rainNext48hMm,
    };
  } else if (currentStage.irrigation.critical && rainNext48hMm < 4) {
    irrigation = {
      action: "irrigate",
      headline: {
        en: `Critical stage | keep soil evenly moist (every ${currentStage.irrigation.intervalDays}d)`,
        hi: `महत्वपूर्ण चरण | नमी बनाए रखें (हर ${currentStage.irrigation.intervalDays} दिन)`,
      },
      reason: currentStage.irrigation.guidance,
      baseIntervalDays: currentStage.irrigation.intervalDays,
      criticalStage: true,
      rainNext48hMm,
    };
  } else {
    irrigation = {
      action: "monitor",
      headline: {
        en: `Monitor topsoil | target every ${currentStage.irrigation.intervalDays} days`,
        hi: `ऊपरी मिट्टी की नमी देखें | लक्ष्य हर ${currentStage.irrigation.intervalDays} दिन`,
      },
      reason: currentStage.irrigation.guidance,
      baseIntervalDays: currentStage.irrigation.intervalDays,
      criticalStage: currentStage.irrigation.critical,
      rainNext48hMm,
    };
  }

  const safeArea = Math.max(0.1, areaAcres);
  const nutrientsNow: ScaledNutrient[] = currentStage.nutrients.map((n) => ({
    name: n.name,
    timing: n.timing,
    amount: scaleDose(n.amountPerAcre, safeArea),
    unit: n.unit,
    amountPerAcre: n.amountPerAcre,
    note: n.note,
    isUpcoming: false,
  }));

  const nutrientsUpcoming: ScaledNutrient[] = nextStage
    ? nextStage.nutrients.map((n) => ({
        name: n.name,
        timing: n.timing,
        amount: scaleDose(n.amountPerAcre, safeArea),
        unit: n.unit,
        amountPerAcre: n.amountPerAcre,
        note: n.note,
        isUpcoming: true,
      }))
    : [];

  return {
    cropAgeDays,
    durationDays,
    progressPct,
    daysUntilHarvest,
    harvestDateIso,
    isPreSowing,
    isHarvestReady,
    stageIndex,
    currentStage,
    nextStage,
    irrigation,
    nutrientsNow,
    nutrientsUpcoming,
    dos: currentStage.dos,
    donts: currentStage.donts,
  };
}
