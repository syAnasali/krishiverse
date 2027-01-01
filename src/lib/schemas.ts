import { z } from "zod";

export const LocalizedTextSchema = z.object({
  en: z.string().min(1),
  hi: z.string().min(1),
});

export const SoilTypeSchema = z.enum([
  "alluvial",
  "black",
  "red",
  "loamy",
  "clay",
  "sandy",
]);
export type SoilType = z.infer<typeof SoilTypeSchema>;

export const SeasonSchema = z.enum(["kharif", "rabi", "zaid"]);
export type Season = z.infer<typeof SeasonSchema>;

export const WaterLevelSchema = z.enum(["low", "medium", "high"]);
export type WaterLevel = z.infer<typeof WaterLevelSchema>;

export const DrainageLevelSchema = z.enum(["poor", "moderate", "well"]);
export type DrainageLevel = z.infer<typeof DrainageLevelSchema>;

export const PhBucketSchema = z.enum([
  "acidic",
  "neutral",
  "alkaline",
  "unknown",
]);
export type PhBucket = z.infer<typeof PhBucketSchema>;

export const AreaUnitSchema = z.enum(["acre", "hectare", "bigha"]);
export type AreaUnit = z.infer<typeof AreaUnitSchema>;

export const YieldScenarioSchema = z.enum(["low", "avg", "high"]);
export type YieldScenario = z.infer<typeof YieldScenarioSchema>;

export const RiskLevelSchema = z.enum(["low", "moderate", "high"]);
export type RiskLevel = z.infer<typeof RiskLevelSchema>;

export const NutrientItemSchema = z.object({
  name: LocalizedTextSchema,
  timing: LocalizedTextSchema,
  amountPerAcre: z.number().nonnegative(),
  unit: LocalizedTextSchema,
  note: LocalizedTextSchema.optional(),
});
export type NutrientItem = z.infer<typeof NutrientItemSchema>;

export const GrowthStageSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  startDay: z.number().int().nonnegative(),
  endDay: z.number().int().positive(),
  summary: LocalizedTextSchema,
  irrigation: z.object({
    intervalDays: z.number().int().nonnegative(), // 0 = no irrigation / dry-off
    critical: z.boolean(),
    guidance: LocalizedTextSchema,
  }),
  dos: z.array(LocalizedTextSchema).min(1),
  donts: z.array(LocalizedTextSchema).min(1),
  nutrients: z.array(NutrientItemSchema),
});
export type GrowthStage = z.infer<typeof GrowthStageSchema>;

export const DiseaseTriggerSchema = z.object({
  minHumidityPct: z.number().min(0).max(100).optional(),
  tempMinC: z.number().optional(),
  tempMaxC: z.number().optional(),
  minRainMmPerDay: z.number().nonnegative().optional(),
  consecutiveDays: z.number().int().min(1).max(7).default(2),
});

export const DiseaseRuleSchema = z.object({
  id: z.string().min(1),
  name: LocalizedTextSchema,
  kind: z.enum(["fungal", "bacterial", "viral", "pest"]),
  affectedStages: z.array(z.string()).min(1),
  trigger: DiseaseTriggerSchema,
  symptoms: z.array(LocalizedTextSchema).min(1),
  precautions: z.array(LocalizedTextSchema).min(1),
  sprayNote: LocalizedTextSchema,
});
export type DiseaseRule = z.infer<typeof DiseaseRuleSchema>;

export const StorageMethodSchema = z.object({
  name: LocalizedTextSchema,
  costTier: z.enum(["low", "medium", "higher"]),
  shelfLife: LocalizedTextSchema,
  bestFor: LocalizedTextSchema,
});

export const CropCostBreakdownSchema = z.object({
  seed: z.number().nonnegative(),
  manureFertilizer: z.number().nonnegative(),
  irrigation: z.number().nonnegative(),
  labor: z.number().nonnegative(),
  pestCare: z.number().nonnegative(),
  harvestTransport: z.number().nonnegative(),
});
export type CropCostBreakdown = z.infer<typeof CropCostBreakdownSchema>;

export const CropSchema = z.object({
  slug: z.enum(["wheat", "rice", "cotton", "chickpea", "tomato"]),
  name: LocalizedTextSchema,
  scientificName: z.string().min(1),
  category: z.enum(["cereal", "pulse", "cash", "vegetable"]),
  tagline: LocalizedTextSchema,
  suitability: z.object({
    seasons: z.array(SeasonSchema).min(1),
    primarySoils: z.array(SoilTypeSchema).min(1),
    secondarySoils: z.array(SoilTypeSchema),
    waterDemand: WaterLevelSchema,
    preferredDrainage: z.array(DrainageLevelSchema).min(1),
    idealPhRange: z.tuple([z.number(), z.number()]),
    idealTempRangeC: z.tuple([z.number(), z.number()]),
    frostSensitive: z.boolean(),
    heatSensitiveAboveC: z.number(),
    durationDays: z.number().int().positive(),
    durationRangeLabel: LocalizedTextSchema,
    seedRatePerAcre: LocalizedTextSchema,
    spacing: LocalizedTextSchema,
  }),
  stages: z.array(GrowthStageSchema).min(4),
  diseases: z.array(DiseaseRuleSchema).min(2),
  storage: z.object({
    isPerishable: z.boolean(),
    harvestSigns: z.array(LocalizedTextSchema).min(2),
    dryingTarget: LocalizedTextSchema,
    safeMoisturePct: LocalizedTextSchema,
    idealTempHumidity: LocalizedTextSchema,
    maxRecommendedMonths: z.number().nonnegative(),
    methods: z.array(StorageMethodSchema).min(2),
    spoilageSigns: z.array(LocalizedTextSchema).min(2),
  }),
  economics: z.object({
    costsPerAcre: CropCostBreakdownSchema,
    yieldQuintalsPerAcre: z.object({
      low: z.number().positive(),
      avg: z.number().positive(),
      high: z.number().positive(),
    }),
    baselinePricePerQuintal: z.number().positive(),
    priceSourceNote: LocalizedTextSchema,
    monthlyPriceIndex: z.array(z.number().positive()).length(12),
    storageCostPerQuintalPerMonth: z.number().nonnegative(),
    monthlySpoilagePct: z.number().min(0).max(50),
  }),
});

export type Crop = z.infer<typeof CropSchema>;
export type CropSlug = Crop["slug"];

export const ForecastDaySchema = z.object({
  date: z.string(), // YYYY-MM-DD
  tempMinC: z.number(),
  tempMaxC: z.number(),
  humidityPct: z.number().min(0).max(100),
  rainMm: z.number().nonnegative(),
  rainProbPct: z.number().min(0).max(100),
  windKmh: z.number().nonnegative(),
  et0Mm: z.number().nonnegative().optional(),
  weatherCode: z.number().optional(),
});
export type ForecastDay = z.infer<typeof ForecastDaySchema>;

export const ActiveFarmSchema = z.object({
  cropSlug: z.enum(["wheat", "rice", "cotton", "chickpea", "tomato"]),
  sowingDate: z.string(), // YYYY-MM-DD
  areaValue: z.number().positive(),
  areaUnit: AreaUnitSchema,
  soilType: SoilTypeSchema.optional(),
  waterLevel: WaterLevelSchema.optional(),
  season: SeasonSchema.optional(),
  locationName: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional(),
});
export type ActiveFarm = z.infer<typeof ActiveFarmSchema>;
