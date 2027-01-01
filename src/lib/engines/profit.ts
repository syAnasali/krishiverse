import type { LocalizedText } from "../i18n/types";
import type {
  AreaUnit,
  Crop,
  CropCostBreakdown,
  YieldScenario,
} from "../schemas";
import { toAcres } from "../units";

export interface ProfitOptions {
  areaValue: number;
  areaUnit: AreaUnit;
  yieldScenario: YieldScenario;
  yieldPerAcreOverride?: number;
  sellingPriceOverride?: number;
  costPerAcreOverrides?: Partial<CropCostBreakdown>;
  harvestMonthIndex: number; // 0..11
}

export interface MonthlyPricePoint {
  monthIndex: number; // 0..11
  indexFactor: number;
  pricePerQuintal: number;
  isHarvestMonth: boolean;
  isPeakMonth: boolean;
}

export interface StoreVsSellResult {
  verdict: "sell_now" | "store_wait" | "neutral";
  harvestMonthIndex: number;
  peakMonthIndex: number;
  monthsStored: number;
  sellNowRevenue: number;
  storeNetRevenue: number;
  netAdvantage: number; // storeNetRevenue - sellNowRevenue
  storageCostTotal: number;
  spoilageLossQuintals: number;
  summary: LocalizedText;
}

export interface ProfitResult {
  areaAcres: number;
  costsPerAcre: CropCostBreakdown;
  totalCostPerAcre: number;
  totalCost: number;
  yieldPerAcre: number;
  totalYieldQuintals: number;
  sellingPricePerQuintal: number;
  grossRevenue: number;
  netProfit: number;
  roiPct: number;
  costPerQuintal: number;
  breakEvenPricePerQuintal: number;
  breakEvenYieldPerAcre: number;
  monthlyPrices: MonthlyPricePoint[];
  storeVsSell: StoreVsSellResult;
}

function monthsBetweenCircular(fromMonth: number, toMonth: number): number {
  return (toMonth - fromMonth + 12) % 12;
}

export function calculateProfit(crop: Crop, options: ProfitOptions): ProfitResult {
  const { economics, storage } = crop;
  const areaAcres = Math.max(0.1, toAcres(options.areaValue, options.areaUnit));

  const costsPerAcre: CropCostBreakdown = {
    seed: options.costPerAcreOverrides?.seed ?? economics.costsPerAcre.seed,
    manureFertilizer:
      options.costPerAcreOverrides?.manureFertilizer ??
      economics.costsPerAcre.manureFertilizer,
    irrigation:
      options.costPerAcreOverrides?.irrigation ?? economics.costsPerAcre.irrigation,
    labor: options.costPerAcreOverrides?.labor ?? economics.costsPerAcre.labor,
    pestCare:
      options.costPerAcreOverrides?.pestCare ?? economics.costsPerAcre.pestCare,
    harvestTransport:
      options.costPerAcreOverrides?.harvestTransport ??
      economics.costsPerAcre.harvestTransport,
  };

  const totalCostPerAcre =
    costsPerAcre.seed +
    costsPerAcre.manureFertilizer +
    costsPerAcre.irrigation +
    costsPerAcre.labor +
    costsPerAcre.pestCare +
    costsPerAcre.harvestTransport;

  const totalCost = Math.round(totalCostPerAcre * areaAcres);

  const scenarioYield = economics.yieldQuintalsPerAcre[options.yieldScenario];
  const yieldPerAcre =
    options.yieldPerAcreOverride !== undefined && options.yieldPerAcreOverride > 0
      ? options.yieldPerAcreOverride
      : scenarioYield;
  const totalYieldQuintals = Math.round(yieldPerAcre * areaAcres * 100) / 100;

  const harvestMonth = ((options.harvestMonthIndex % 12) + 12) % 12;
  const harvestIndexFactor = economics.monthlyPriceIndex[harvestMonth] ?? 1;

  // Baseline price represents average index=1.0; harvest month price reflects seasonal dip/rise
  const defaultHarvestPrice = Math.round(
    economics.baselinePricePerQuintal * harvestIndexFactor
  );
  const sellingPricePerQuintal =
    options.sellingPriceOverride !== undefined && options.sellingPriceOverride > 0
      ? options.sellingPriceOverride
      : defaultHarvestPrice;

  const grossRevenue = Math.round(totalYieldQuintals * sellingPricePerQuintal);
  const netProfit = grossRevenue - totalCost;
  const roiPct = totalCost > 0 ? Math.round((netProfit / totalCost) * 1000) / 10 : 0;

  const costPerQuintal =
    totalYieldQuintals > 0 ? Math.round(totalCost / totalYieldQuintals) : 0;
  const breakEvenPricePerQuintal = costPerQuintal;
  const breakEvenYieldPerAcre =
    sellingPricePerQuintal > 0
      ? Math.round((totalCostPerAcre / sellingPricePerQuintal) * 100) / 100
      : 0;

  // Anchor 12-month projected curve to user's baseline/override price
  const baseAnchor =
    options.sellingPriceOverride !== undefined && options.sellingPriceOverride > 0
      ? options.sellingPriceOverride / harvestIndexFactor
      : economics.baselinePricePerQuintal;

  let peakMonthIndex = 0;
  let peakFactor = -1;
  economics.monthlyPriceIndex.forEach((factor, idx) => {
    if (factor > peakFactor) {
      peakFactor = factor;
      peakMonthIndex = idx;
    }
  });

  const monthlyPrices: MonthlyPricePoint[] = economics.monthlyPriceIndex.map(
    (factor, monthIndex) => ({
      monthIndex,
      indexFactor: factor,
      pricePerQuintal: Math.round(baseAnchor * factor),
      isHarvestMonth: monthIndex === harvestMonth,
      isPeakMonth: monthIndex === peakMonthIndex,
    })
  );

  // Evaluate Sell Now vs. Store & Wait (respecting crop max storage window)
  const rawMonthsToPeak = monthsBetweenCircular(harvestMonth, peakMonthIndex);
  const maxMonths = Math.max(0, Math.floor(storage.maxRecommendedMonths));
  const bestWaitMonths = Math.min(rawMonthsToPeak, maxMonths);

  let bestTargetMonth = harvestMonth;
  let bestStoreNetRevenue = grossRevenue;
  let bestStorageCost = 0;
  let bestSpoilageLoss = 0;

  if (!storage.isPerishable && maxMonths >= 1) {
    // Check every valid month within recommended storage window to find true net optimum
    for (let m = 1; m <= maxMonths; m += 1) {
      const targetMonth = (harvestMonth + m) % 12;
      const targetPrice = monthlyPrices[targetMonth].pricePerQuintal;
      const spoilageFraction = Math.min(0.6, (economics.monthlySpoilagePct / 100) * m);
      const sellableQuintals = totalYieldQuintals * (1 - spoilageFraction);
      const storageCost = Math.round(
        totalYieldQuintals * economics.storageCostPerQuintalPerMonth * m
      );
      const netRev = Math.round(sellableQuintals * targetPrice - storageCost);
      if (netRev > bestStoreNetRevenue) {
        bestStoreNetRevenue = netRev;
        bestTargetMonth = targetMonth;
        bestStorageCost = storageCost;
        bestSpoilageLoss =
          Math.round((totalYieldQuintals - sellableQuintals) * 100) / 100;
      }
    }
  } else if (storage.isPerishable && bestWaitMonths >= 1) {
    // Perishable fallback shows why holding hurts
    const targetPrice = monthlyPrices[(harvestMonth + 1) % 12].pricePerQuintal;
    const spoilageFraction = Math.min(0.5, economics.monthlySpoilagePct / 100);
    const sellableQuintals = totalYieldQuintals * (1 - spoilageFraction);
    bestStorageCost = Math.round(
      totalYieldQuintals * economics.storageCostPerQuintalPerMonth
    );
    bestStoreNetRevenue = Math.round(
      sellableQuintals * targetPrice - bestStorageCost
    );
    bestSpoilageLoss =
      Math.round((totalYieldQuintals - sellableQuintals) * 100) / 100;
    bestTargetMonth = (harvestMonth + 1) % 12;
  }

  const optimalMonthsStored = monthsBetweenCircular(harvestMonth, bestTargetMonth);
  const netAdvantage = bestStoreNetRevenue - grossRevenue;
  const meaningfulThreshold = Math.max(1500, Math.round(totalCost * 0.03));

  let storeVsSell: StoreVsSellResult;
  if (storage.isPerishable) {
    storeVsSell = {
      verdict: "sell_now",
      harvestMonthIndex: harvestMonth,
      peakMonthIndex,
      monthsStored: 0,
      sellNowRevenue: grossRevenue,
      storeNetRevenue: bestStoreNetRevenue,
      netAdvantage,
      storageCostTotal: bestStorageCost,
      spoilageLossQuintals: bestSpoilageLoss,
      summary: {
        en: "Sell promptly | perishable produce loses weight and quality fast without cold storage.",
        hi: "जल्दी बेचें | बिना कोल्ड स्टोरेज के ताजी फसल का वजन व गुणवत्ता तेजी से घटती है।",
      },
    };
  } else if (netAdvantage > meaningfulThreshold && optimalMonthsStored > 0) {
    storeVsSell = {
      verdict: "store_wait",
      harvestMonthIndex: harvestMonth,
      peakMonthIndex: bestTargetMonth,
      monthsStored: optimalMonthsStored,
      sellNowRevenue: grossRevenue,
      storeNetRevenue: bestStoreNetRevenue,
      netAdvantage,
      storageCostTotal: bestStorageCost,
      spoilageLossQuintals: bestSpoilageLoss,
      summary: {
        en: `Storing for ~${optimalMonthsStored} month(s) may improve net return even after storage cost and minor loss.`,
        hi: `~${optimalMonthsStored} माह सुरक्षित भंडारण से खर्च व हल्के नुकसान के बाद भी बेहतर भाव मिल सकता है।`,
      },
    };
  } else if (netAdvantage < -meaningfulThreshold) {
    storeVsSell = {
      verdict: "sell_now",
      harvestMonthIndex: harvestMonth,
      peakMonthIndex,
      monthsStored: 0,
      sellNowRevenue: grossRevenue,
      storeNetRevenue: bestStoreNetRevenue,
      netAdvantage,
      storageCostTotal: bestStorageCost,
      spoilageLossQuintals: bestSpoilageLoss,
      summary: {
        en: "Selling near harvest looks safer | seasonal gain does not clearly cover storage cost.",
        hi: "कटाई के आसपास बेचना सुरक्षित दिखता है | भाव बढ़त से भंडारण खर्च पूरा नहीं होता।",
      },
    };
  } else {
    storeVsSell = {
      verdict: "neutral",
      harvestMonthIndex: harvestMonth,
      peakMonthIndex: bestTargetMonth,
      monthsStored: optimalMonthsStored,
      sellNowRevenue: grossRevenue,
      storeNetRevenue: bestStoreNetRevenue,
      netAdvantage,
      storageCostTotal: bestStorageCost,
      spoilageLossQuintals: bestSpoilageLoss,
      summary: {
        en: "Sell-now and short storage are nearly tied | decide based on cash need and dry storage space.",
        hi: "अभी बेचना और थोड़ा रोकना लगभग बराबर है | पैसों की जरूरत व सूखे गोदाम के अनुसार तय करें।",
      },
    };
  }

  return {
    areaAcres,
    costsPerAcre,
    totalCostPerAcre,
    totalCost,
    yieldPerAcre,
    totalYieldQuintals,
    sellingPricePerQuintal,
    grossRevenue,
    netProfit,
    roiPct,
    costPerQuintal,
    breakEvenPricePerQuintal,
    breakEvenYieldPerAcre,
    monthlyPrices,
    storeVsSell,
  };
}
