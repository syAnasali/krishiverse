import type { LocalizedText } from "../i18n/types";
import type {
  Crop,
  DrainageLevel,
  PhBucket,
  Season,
  SoilType,
  WaterLevel,
} from "../schemas";
import { PH_BUCKET_RANGES, getDefaultSeasonTempC } from "../units";

export interface RecommendInput {
  soilType: SoilType;
  season: Season;
  waterLevel: WaterLevel;
  phBucket: PhBucket;
  drainage: DrainageLevel;
  avgTempC?: number; // Optional override from selected location/forecast
}

export type FitLabel = "strong" | "good" | "moderate" | "risky";

export interface CropScoreBreakdown {
  soil: number; // max 30
  seasonTemp: number; // max 25
  water: number; // max 25
  ph: number; // max 10
  drainage: number; // max 10
}

export interface CropRecommendation {
  crop: Crop;
  score: number; // 0..100
  fitLabel: FitLabel;
  breakdown: CropScoreBreakdown;
  reasons: LocalizedText[];
  cautions: LocalizedText[];
  estimatedCostPerAcre: number;
  estimatedProfitPerAcre: number;
}

const SOIL_LABELS: Record<SoilType, LocalizedText> = {
  alluvial: { en: "Alluvial", hi: "जलोढ़" },
  black: { en: "Black (Regur)", hi: "काली (रेगुर)" },
  red: { en: "Red", hi: "लाल" },
  loamy: { en: "Loamy", hi: "दोमट" },
  clay: { en: "Clay", hi: "चिकनी" },
  sandy: { en: "Sandy", hi: "बलुई" },
};

const SEASON_LABELS: Record<Season, LocalizedText> = {
  kharif: { en: "Kharif", hi: "खरीफ" },
  rabi: { en: "Rabi", hi: "रबी" },
  zaid: { en: "Zaid / Summer", hi: "जायद / गर्मी" },
};

const WATER_RANK: Record<WaterLevel, number> = {
  low: 0,
  medium: 1,
  high: 2,
};

function sumCosts(costs: Crop["economics"]["costsPerAcre"]): number {
  return (
    costs.seed +
    costs.manureFertilizer +
    costs.irrigation +
    costs.labor +
    costs.pestCare +
    costs.harvestTransport
  );
}

export function getFitLabel(score: number): FitLabel {
  if (score >= 82) return "strong";
  if (score >= 66) return "good";
  if (score >= 48) return "moderate";
  return "risky";
}

export function recommendCrops(
  input: RecommendInput,
  crops: Crop[]
): CropRecommendation[] {
  const effectiveTempC =
    input.avgTempC !== undefined
      ? input.avgTempC
      : getDefaultSeasonTempC(input.season);

  const results = crops.map((crop): CropRecommendation => {
    const { suitability, economics } = crop;
    const reasons: LocalizedText[] = [];
    const cautions: LocalizedText[] = [];

    // 1. Soil type compatibility (30 pts)
    let soilScore = 4;
    const soilLabel = SOIL_LABELS[input.soilType];
    if (suitability.primarySoils.includes(input.soilType)) {
      soilScore = 30;
      reasons.push({
        en: `Excels in ${soilLabel.en} soil`,
        hi: `${soilLabel.hi} मिट्टी के लिए सर्वोत्तम`,
      });
    } else if (suitability.secondarySoils.includes(input.soilType)) {
      soilScore = 22;
      reasons.push({
        en: `Grows well in ${soilLabel.en} soil`,
        hi: `${soilLabel.hi} मिट्टी में अच्छी उपज देता है`,
      });
    } else {
      cautions.push({
        en: `${soilLabel.en} soil is not ideal | yields may dip without amendments`,
        hi: `${soilLabel.hi} मिट्टी आदर्श नहीं है | सुधार के बिना उपज घट सकती है`,
      });
    }

    // 2. Season & temperature compatibility (25 pts)
    const seasonMatch = suitability.seasons.includes(input.season);
    const seasonLabel = SEASON_LABELS[input.season];
    const seasonPoints = seasonMatch ? 17 : 3;
    if (seasonMatch) {
      reasons.push({
        en: `Suits the ${seasonLabel.en} season`,
        hi: `${seasonLabel.hi} सीजन के लिए उपयुक्त`,
      });
    } else {
      cautions.push({
        en: `Off-season for ${seasonLabel.en} | heat or cold stress risk`,
        hi: `${seasonLabel.hi} के लिए बेमौसम | तापमान जोखिम अधिक`,
      });
    }

    const [tMin, tMax] = suitability.idealTempRangeC;
    let tempPoints = 0;
    if (effectiveTempC >= tMin && effectiveTempC <= tMax) {
      tempPoints = 8;
    } else if (effectiveTempC >= tMin - 4 && effectiveTempC <= tMax + 4) {
      tempPoints = 5;
    } else {
      tempPoints = 1;
      cautions.push({
        en: `Temperature (~${Math.round(effectiveTempC)}°C) is outside ideal ${tMin}–${tMax}°C`,
        hi: `तापमान (~${Math.round(effectiveTempC)}°C) आदर्श सीमा ${tMin}–${tMax}°C से बाहर है`,
      });
    }
    const seasonTemp = Math.min(25, seasonPoints + tempPoints);

    // 3. Water availability vs crop water demand (25 pts)
    const availableRank = WATER_RANK[input.waterLevel];
    const demandRank = WATER_RANK[suitability.waterDemand];
    const waterDiff = availableRank - demandRank;
    let water = 3;
    if (waterDiff === 0) {
      water = 25;
      reasons.push({
        en: "Water availability matches crop demand",
        hi: "उपलब्ध पानी फसल की जरूरत से बिल्कुल मेल खाता है",
      });
    } else if (waterDiff > 0) {
      water = 21;
      if (demandRank === 0) {
        reasons.push({
          en: "Low-water crop | saves irrigation cost and risk",
          hi: "कम पानी की फसल | सिंचाई खर्च और जोखिम बचाती है",
        });
      }
    } else if (waterDiff === -1) {
      water = 12;
      cautions.push({
        en: "Needs slightly more irrigation than currently available",
        hi: "उपलब्धता से थोड़ी अधिक सिंचाई की जरूरत पड़ेगी",
      });
    } else {
      water = 3;
      cautions.push({
        en: "Water shortage risk | high chance of yield loss",
        hi: "पानी की भारी कमी का खतरा | उपज नुकसान की आशंका",
      });
    }

    // 4. Soil pH (10 pts)
    let ph = 7; // Fair neutral default when farmer hasn't tested soil pH
    if (input.phBucket !== "unknown") {
      const [userMin, userMax] = PH_BUCKET_RANGES[input.phBucket];
      const [idealMin, idealMax] = suitability.idealPhRange;
      const overlaps = userMax >= idealMin && userMin <= idealMax;
      if (overlaps) {
        ph = 10;
        reasons.push({
          en: `Soil pH aligns with ideal ${idealMin}–${idealMax}`,
          hi: `मिट्टी का pH आदर्श सीमा ${idealMin}–${idealMax} के अनुकूल है`,
        });
      } else {
        const gap = Math.min(
          Math.abs(userMin - idealMax),
          Math.abs(idealMin - userMax)
        );
        ph = gap <= 0.6 ? 6 : 2;
        cautions.push({
          en: `Prefers pH ${idealMin}–${idealMax}; test soil before heavy inputs`,
          hi: `यह pH ${idealMin}–${idealMax} पसंद करती है; खाद से पहले मिट्टी जाँचें`,
        });
      }
    }

    // 5. Drainage match (10 pts)
    let drainage = 2;
    if (suitability.preferredDrainage.includes(input.drainage)) {
      drainage = 10;
      if (input.drainage === "poor" && crop.slug === "rice") {
        reasons.push({
          en: "Holds water well | ideal for puddled paddy",
          hi: "पानी रोकती है | धान की रोपाई के लिए उत्तम",
        });
      }
    } else if (input.drainage === "moderate") {
      drainage = 6;
    } else {
      drainage = input.drainage === "poor" ? 2 : 5;
      cautions.push({
        en:
          input.drainage === "poor"
            ? "Needs better drainage to prevent root rot"
            : "Very fast drainage may need more frequent light watering",
        hi:
          input.drainage === "poor"
            ? "जड़ सड़न रोकने के लिए बेहतर जल निकासी चाहिए"
            : "तेज निकासी के कारण बार-बार हल्की सिंचाई लग सकती है",
      });
    }

    const score = Math.max(
      0,
      Math.min(100, soilScore + seasonTemp + water + ph + drainage)
    );
    const estimatedCostPerAcre = sumCosts(economics.costsPerAcre);
    const estimatedRevenuePerAcre =
      economics.yieldQuintalsPerAcre.avg * economics.baselinePricePerQuintal;
    const estimatedProfitPerAcre = Math.round(
      estimatedRevenuePerAcre - estimatedCostPerAcre
    );

    return {
      crop,
      score,
      fitLabel: getFitLabel(score),
      breakdown: {
        soil: soilScore,
        seasonTemp,
        water,
        ph,
        drainage,
      },
      reasons,
      cautions,
      estimatedCostPerAcre,
      estimatedProfitPerAcre,
    };
  });

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.estimatedProfitPerAcre - a.estimatedProfitPerAcre;
  });
}
