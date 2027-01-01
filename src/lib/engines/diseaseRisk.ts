import type { LocalizedText } from "../i18n/types";
import type { Crop, DiseaseRule, ForecastDay, RiskLevel } from "../schemas";

export interface DiseaseAlert {
  rule: DiseaseRule;
  riskLevel: RiskLevel;
  stageVulnerable: boolean;
  maxConsecutiveMatched: number;
  matchedDates: string[];
  triggerSummary: LocalizedText;
}

export interface WeatherHazard {
  kind: "heatwave" | "frost" | "heavy_rain" | "high_wind";
  severity: "moderate" | "high";
  dates: string[];
  title: LocalizedText;
  advice: LocalizedText;
}

export interface SprayWindow {
  status: "favorable" | "caution" | "avoid";
  headline: LocalizedText;
  reason: LocalizedText;
}

export interface RiskScanResult {
  alerts: DiseaseAlert[];
  hazards: WeatherHazard[];
  sprayWindow: SprayWindow;
  highestRisk: RiskLevel;
}

const RISK_ORDER: Record<RiskLevel, number> = {
  high: 3,
  moderate: 2,
  low: 1,
};

function matchesDay(day: ForecastDay, rule: DiseaseRule): boolean {
  const { trigger } = rule;
  if (trigger.minHumidityPct !== undefined && day.humidityPct < trigger.minHumidityPct) {
    return false;
  }
  if (trigger.tempMinC !== undefined && day.tempMaxC < trigger.tempMinC) {
    return false;
  }
  if (trigger.tempMaxC !== undefined && day.tempMinC > trigger.tempMaxC) {
    return false;
  }
  if (trigger.minRainMmPerDay !== undefined && day.rainMm < trigger.minRainMmPerDay) {
    return false;
  }
  return true;
}

function maxStreak(flags: boolean[]): number {
  let best = 0;
  let current = 0;
  for (const ok of flags) {
    if (ok) {
      current += 1;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }
  return best;
}

export function scanDiseaseRisks(
  crop: Crop,
  stageId: string,
  forecast7Days: ForecastDay[]
): RiskScanResult {
  const alerts: DiseaseAlert[] = crop.diseases
    .map((rule): DiseaseAlert => {
      const stageVulnerable = rule.affectedStages.includes(stageId);
      const flags = forecast7Days.map((day) => matchesDay(day, rule));
      const matchedDates = forecast7Days
        .filter((_, idx) => flags[idx])
        .map((day) => day.date);
      const streak = maxStreak(flags);
      const required = rule.trigger.consecutiveDays;

      let riskLevel: RiskLevel = "low";
      if (streak >= required && stageVulnerable) {
        riskLevel = "high";
      } else if (
        (streak >= required && !stageVulnerable) ||
        (matchedDates.length > 0 && stageVulnerable)
      ) {
        riskLevel = "moderate";
      }

      const condPartsEn: string[] = [];
      const condPartsHi: string[] = [];
      if (rule.trigger.minHumidityPct !== undefined) {
        condPartsEn.push(`humidity ≥${rule.trigger.minHumidityPct}%`);
        condPartsHi.push(`नमी ≥${rule.trigger.minHumidityPct}%`);
      }
      if (rule.trigger.tempMinC !== undefined && rule.trigger.tempMaxC !== undefined) {
        condPartsEn.push(`${rule.trigger.tempMinC}–${rule.trigger.tempMaxC}°C`);
        condPartsHi.push(`${rule.trigger.tempMinC}–${rule.trigger.tempMaxC}°C`);
      }
      if (rule.trigger.minRainMmPerDay !== undefined) {
        condPartsEn.push(`rain ≥${rule.trigger.minRainMmPerDay} mm`);
        condPartsHi.push(`बारिश ≥${rule.trigger.minRainMmPerDay} मिमी`);
      }

      const triggerSummary: LocalizedText =
        riskLevel === "high"
          ? {
              en: `${streak} consecutive favorable days ahead (${condPartsEn.join(", ")})`,
              hi: `आगामी ${streak} लगातार दिन अनुकूल मौसम (${condPartsHi.join(", ")})`,
            }
          : riskLevel === "moderate"
            ? {
                en: stageVulnerable
                  ? `${matchedDates.length} day(s) near trigger (${condPartsEn.join(", ")})`
                  : `Weather matches (${condPartsEn.join(", ")}), lower sensitivity in current stage`,
                hi: stageVulnerable
                  ? `${matchedDates.length} दिन जोखिम सीमा के पास (${condPartsHi.join(", ")})`
                  : `मौसम अनुकूल (${condPartsHi.join(", ")}), पर वर्तमान चरण कम संवेदनशील है`,
              }
            : {
                en: "Forecast stays outside trigger conditions this week",
                hi: "इस सप्ताह मौसम इस रोग के अनुकूल नहीं है",
              };

      return {
        rule,
        riskLevel,
        stageVulnerable,
        maxConsecutiveMatched: streak,
        matchedDates,
        triggerSummary,
      };
    })
    .sort((a, b) => RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel]);

  // General weather hazards for the crop
  const hazards: WeatherHazard[] = [];

  const hotDays = forecast7Days.filter(
    (d) => d.tempMaxC >= crop.suitability.heatSensitiveAboveC
  );
  if (hotDays.length > 0) {
    const peak = Math.round(Math.max(...hotDays.map((d) => d.tempMaxC)));
    hazards.push({
      kind: "heatwave",
      severity: peak >= crop.suitability.heatSensitiveAboveC + 3 ? "high" : "moderate",
      dates: hotDays.map((d) => d.date),
      title: {
        en: `Heat stress warning (up to ${peak}°C)`,
        hi: `तेज गर्मी चेतावनी (${peak}°C तक)`,
      },
      advice: {
        en: "Give calm morning/evening moisture if soil is dry; avoid spraying in midday heat.",
        hi: "मिट्टी सूखी हो तो सुबह/शाम हल्की नमी दें; दोपहर की गर्मी में छिड़काव न करें।",
      },
    });
  }

  const frostThreshold = crop.suitability.frostSensitive ? 6 : 2;
  const coldDays = forecast7Days.filter((d) => d.tempMinC <= frostThreshold);
  if (coldDays.length > 0) {
    const lowest = Math.round(Math.min(...coldDays.map((d) => d.tempMinC)));
    hazards.push({
      kind: "frost",
      severity: lowest <= 3 ? "high" : "moderate",
      dates: coldDays.map((d) => d.date),
      title: {
        en: `Cold / frost risk (down to ${lowest}°C)`,
        hi: `ठंड / पाला जोखिम (${lowest}°C तक)`,
      },
      advice: {
        en: "Light evening irrigation keeps root soil slightly warmer on clear frosty nights.",
        hi: "पाले वाली रात में हल्की शाम की सिंचाई मिट्टी में गर्माहट बनाए रखती है।",
      },
    });
  }

  const heavyRainDays = forecast7Days.filter((d) => d.rainMm >= 20);
  if (heavyRainDays.length > 0) {
    const maxRain = Math.round(Math.max(...heavyRainDays.map((d) => d.rainMm)));
    hazards.push({
      kind: "heavy_rain",
      severity: maxRain >= 35 ? "high" : "moderate",
      dates: heavyRainDays.map((d) => d.date),
      title: {
        en: `Heavy rain / waterlogging risk (${maxRain} mm/day)`,
        hi: `भारी बारिश / जलभराव चेतावनी (${maxRain} मिमी/दिन)`,
      },
      advice: {
        en: "Clear drainage furrows before rain arrives; pause fertilizer top-dressing.",
        hi: "बारिश से पहले नालियाँ साफ करें और यूरिया टॉप-ड्रेसिंग रोक दें।",
      },
    });
  }

  const windyDays = forecast7Days.filter((d) => d.windKmh >= 24);
  if (windyDays.length > 0) {
    const maxWind = Math.round(Math.max(...windyDays.map((d) => d.windKmh)));
    hazards.push({
      kind: "high_wind",
      severity: maxWind >= 32 ? "high" : "moderate",
      dates: windyDays.map((d) => d.date),
      title: {
        en: `Strong wind advisory (${maxWind} km/h)`,
        hi: `तेज हवा चेतावनी (${maxWind} किमी/घंटा)`,
      },
      advice: {
        en: "Avoid heavy flooding right before gusty wind to prevent crop lodging; delay spraying.",
        hi: "तेज हवा से पहले भारी सिंचाई न करें ताकि फसल गिरे नहीं; छिड़काव टालें।",
      },
    });
  }

  // Spray window check based on today (day 0)
  const today = forecast7Days[0];
  let sprayWindow: SprayWindow;
  if (!today) {
    sprayWindow = {
      status: "caution",
      headline: {
        en: "Forecast unavailable | check local sky",
        hi: "मौसम डेटा उपलब्ध नहीं | स्थानीय स्थिति देखें",
      },
      reason: {
        en: "Avoid spraying when wind is gusty or rain appears likely within 6 hours.",
        hi: "तेज हवा या अगले 6 घंटों में बारिश की संभावना होने पर छिड़काव न करें।",
      },
    };
  } else if (today.rainMm >= 4 || today.rainProbPct >= 65) {
    sprayWindow = {
      status: "avoid",
      headline: {
        en: "Avoid spraying today | rain likely",
        hi: "आज छिड़काव न करें | बारिश की संभावना",
      },
      reason: {
        en: `${today.rainMm} mm rain (${today.rainProbPct}% chance) can wash away preventive applications.`,
        hi: `${today.rainMm} मिमी बारिश (${today.rainProbPct}% संभावना) से छिड़काव धुल सकता है।`,
      },
    };
  } else if (today.windKmh >= 18) {
    sprayWindow = {
      status: "avoid",
      headline: {
        en: `Avoid spraying | windy (${Math.round(today.windKmh)} km/h)`,
        hi: `छिड़काव टालें | तेज हवा (${Math.round(today.windKmh)} किमी/घंटा)`,
      },
      reason: {
        en: "High wind causes drift, waste, and uneven coverage.",
        hi: "तेज हवा से दवा उड़ती है और समान असर नहीं होता।",
      },
    };
  } else if (today.tempMaxC >= 35 || today.windKmh >= 12) {
    sprayWindow = {
      status: "caution",
      headline: {
        en: "Early morning or late afternoon only",
        hi: "केवल सुबह या देर शाम में ही छिड़काव करें",
      },
      reason: {
        en: "Midday heat or moderate breeze reduces absorption. Keep protective gear on.",
        hi: "दोपहर की गर्मी या हवा में असर कम होता है। सुरक्षा उपकरण पहनें।",
      },
    };
  } else {
    sprayWindow = {
      status: "favorable",
      headline: {
        en: "Good spray window today (calm & dry)",
        hi: "आज छिड़काव के लिए अनुकूल मौसम (शांत व सूखा)",
      },
      reason: {
        en: `Light wind (${Math.round(today.windKmh)} km/h) and low rain chance (${today.rainProbPct}%). Prefer calm morning hours.`,
        hi: `हल्की हवा (${Math.round(today.windKmh)} किमी/घंटा) व कम बारिश संभावना (${today.rainProbPct}%)। सुबह का समय चुनें।`,
      },
    };
  }

  const highestRisk: RiskLevel = alerts.some((a) => a.riskLevel === "high")
    ? "high"
    : alerts.some((a) => a.riskLevel === "moderate")
      ? "moderate"
      : "low";

  return {
    alerts,
    hazards,
    sprayWindow,
    highestRisk,
  };
}
