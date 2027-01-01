import assert from "node:assert/strict";
import test from "node:test";
import { validateAllCrops, getCropBySlug } from "@/data/crops";
import {
  recommendCrops,
  buildDailyPlan,
  scanDiseaseRisks,
  calculateProfit,
} from "@/lib/engines";
import { toAcres, scaleDose, diffDaysUTC, formatINR } from "@/lib/units";
import type { ForecastDay } from "@/lib/schemas";

const CROPS = validateAllCrops();

test("all 5 crops validate cleanly against Zod schema and stage structure", () => {
  assert.equal(CROPS.length, 5);
  for (const crop of CROPS) {
    assert.equal(crop.economics.monthlyPriceIndex.length, 12);
    assert.ok(crop.stages.length >= 4);
    for (let i = 0; i < crop.stages.length; i += 1) {
      const stage = crop.stages[i];
      assert.ok(stage.startDay < stage.endDay, `${crop.slug}:${stage.id} invalid day range`);
      if (i > 0) {
        assert.ok(
          stage.startDay > crop.stages[i - 1].endDay,
          `${crop.slug}:${stage.id} overlaps previous stage`
        );
      }
    }
    // Every disease affected stage must exist in crop stages
    const stageIds = new Set(crop.stages.map((s) => s.id));
    for (const disease of crop.diseases) {
      for (const stageId of disease.affectedStages) {
        assert.ok(
          stageIds.has(stageId),
          `${crop.slug}:${disease.id} references unknown stage ${stageId}`
        );
      }
    }
  }
});

test("unit helpers convert area, doses, dates, and INR accurately", () => {
  assert.ok(Math.abs(toAcres(1, "hectare") - 2.47105) < 0.0001);
  assert.equal(scaleDose(45, 2), 90);
  assert.equal(scaleDose(0.25, 2), 0.5);
  assert.equal(diffDaysUTC("2026-11-01", "2026-11-26"), 25);
  assert.equal(formatINR(124500), "₹1,24,500");
  assert.equal(formatINR(-5000), "-₹5,000");
});

test("recommender ranks expected winners for iconic Indian field profiles", () => {
  const wheatWinner = recommendCrops(
    {
      soilType: "alluvial",
      season: "rabi",
      waterLevel: "medium",
      phBucket: "neutral",
      drainage: "well",
      avgTempC: 20,
    },
    CROPS
  );
  assert.equal(wheatWinner[0].crop.slug, "wheat");
  assert.ok(wheatWinner[0].score >= 90);

  const riceWinner = recommendCrops(
    {
      soilType: "clay",
      season: "kharif",
      waterLevel: "high",
      phBucket: "acidic",
      drainage: "poor",
      avgTempC: 29,
    },
    CROPS
  );
  assert.equal(riceWinner[0].crop.slug, "rice");
  assert.ok(riceWinner[0].score >= 90);

  const cottonWinner = recommendCrops(
    {
      soilType: "black",
      season: "kharif",
      waterLevel: "medium",
      phBucket: "alkaline",
      drainage: "well",
      avgTempC: 30,
    },
    CROPS
  );
  assert.equal(cottonWinner[0].crop.slug, "cotton");
  assert.ok(cottonWinner[0].score >= 90);

  const chickpeaWinner = recommendCrops(
    {
      soilType: "black",
      season: "rabi",
      waterLevel: "low",
      phBucket: "neutral",
      drainage: "well",
      avgTempC: 21,
    },
    CROPS
  );
  assert.equal(chickpeaWinner[0].crop.slug, "chickpea");
  assert.ok(chickpeaWinner[0].score >= 90);

  const tomatoWinner = recommendCrops(
    {
      soilType: "loamy",
      season: "zaid",
      waterLevel: "medium",
      phBucket: "neutral",
      drainage: "well",
      avgTempC: 26,
    },
    CROPS
  );
  assert.equal(tomatoWinner[0].crop.slug, "tomato");
  assert.ok(tomatoWinner[0].score >= 90);
});

test("daily plan resolves CRI stage, scales manure, and pauses irrigation for rain", () => {
  const wheat = getCropBySlug("wheat")!;
  const rainyForecast: ForecastDay[] = [
    {
      date: "2026-11-26",
      tempMinC: 12,
      tempMaxC: 22,
      humidityPct: 78,
      rainMm: 14,
      rainProbPct: 85,
      windKmh: 10,
    },
    {
      date: "2026-11-27",
      tempMinC: 11,
      tempMaxC: 21,
      humidityPct: 72,
      rainMm: 4,
      rainProbPct: 40,
      windKmh: 8,
    },
  ];

  const plan = buildDailyPlan(wheat, "2026-11-01", "2026-11-26", 2, rainyForecast);
  assert.equal(plan.cropAgeDays, 25);
  assert.equal(plan.currentStage.id, "cri");
  assert.equal(plan.irrigation.action, "pause");
  assert.equal(plan.nutrientsNow[0].amount, 90); // 45 kg * 2 acres
  assert.equal(plan.isPreSowing, false);
  assert.equal(plan.isHarvestReady, false);

  const hotForecast: ForecastDay[] = [
    {
      date: "2027-02-10",
      tempMinC: 19,
      tempMaxC: 36,
      humidityPct: 35,
      rainMm: 0,
      rainProbPct: 5,
      windKmh: 8,
    },
  ];
  const hotPlan = buildDailyPlan(wheat, "2026-11-01", "2027-02-10", 1, hotForecast);
  assert.equal(hotPlan.irrigation.action, "irrigate");
  assert.match(hotPlan.irrigation.headline.en, /high heat/i);
});

test("disease scanner triggers high-risk Late Blight and flags unsafe spray window", () => {
  const tomato = getCropBySlug("tomato")!;
  const humidForecast: ForecastDay[] = [
    {
      date: "2026-08-01",
      tempMinC: 18,
      tempMaxC: 23,
      humidityPct: 88,
      rainMm: 8,
      rainProbPct: 80,
      windKmh: 22,
    },
    {
      date: "2026-08-02",
      tempMinC: 17,
      tempMaxC: 22,
      humidityPct: 91,
      rainMm: 12,
      rainProbPct: 85,
      windKmh: 16,
    },
    {
      date: "2026-08-03",
      tempMinC: 18,
      tempMaxC: 25,
      humidityPct: 75,
      rainMm: 0,
      rainProbPct: 20,
      windKmh: 8,
    },
  ];

  const scan = scanDiseaseRisks(tomato, "fruit_set", humidForecast);
  assert.equal(scan.highestRisk, "high");
  const lateBlight = scan.alerts.find((a) => a.rule.id === "tomato-late-blight");
  assert.ok(lateBlight);
  assert.equal(lateBlight.riskLevel, "high");
  assert.equal(lateBlight.maxConsecutiveMatched, 2);
  assert.equal(scan.sprayWindow.status, "avoid");
});

test("profit calculator computes break-even, perishable sell-now, and wheat storage math", () => {
  const wheat = getCropBySlug("wheat")!;
  const wheatResult = calculateProfit(wheat, {
    areaValue: 2,
    areaUnit: "acre",
    yieldScenario: "avg",
    harvestMonthIndex: 3, // April harvest dip
  });
  assert.equal(wheatResult.totalCost, wheatResult.totalCostPerAcre * 2);
  assert.equal(wheatResult.totalYieldQuintals, 36);
  assert.equal(wheatResult.netProfit, wheatResult.grossRevenue - wheatResult.totalCost);
  assert.ok(wheatResult.breakEvenPricePerQuintal > 0);
  assert.ok(wheatResult.storeVsSell.monthsStored >= 1);
  assert.equal(wheatResult.storeVsSell.verdict, "store_wait");
  assert.ok(wheatResult.storeVsSell.netAdvantage > 0);

  const tomato = getCropBySlug("tomato")!;
  const tomatoResult = calculateProfit(tomato, {
    areaValue: 1,
    areaUnit: "acre",
    yieldScenario: "avg",
    harvestMonthIndex: 1, // Feb dip
  });
  assert.equal(tomatoResult.storeVsSell.verdict, "sell_now");

  // Hectare conversion check
  const haResult = calculateProfit(wheat, {
    areaValue: 1,
    areaUnit: "hectare",
    yieldScenario: "avg",
    harvestMonthIndex: 3,
  });
  assert.ok(haResult.totalCost > wheatResult.totalCost);
});
