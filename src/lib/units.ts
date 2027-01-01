import type { LocalizedText } from "./i18n/types";
import type { AreaUnit, PhBucket, Season } from "./schemas";

/** Standard conversion factors relative to 1 acre.
 * Note: 1 bigha varies by state in India; we use 0.619 acre (common North India standard)
 * and label it transparently in the UI.
 */
export const AREA_TO_ACRES: Record<AreaUnit, number> = {
  acre: 1,
  hectare: 2.47105,
  bigha: 0.619,
};

export const AREA_UNIT_LABELS: Record<AreaUnit, LocalizedText> = {
  acre: { en: "acre", hi: "एकड़" },
  hectare: { en: "hectare", hi: "हेक्टेयर" },
  bigha: { en: "bigha", hi: "बीघा" },
};

export const AREA_UNIT_LABELS_PLURAL: Record<AreaUnit, LocalizedText> = {
  acre: { en: "acres", hi: "एकड़" },
  hectare: { en: "hectares", hi: "हेक्टेयर" },
  bigha: { en: "bighas", hi: "बीघा" },
};

export const PH_BUCKET_RANGES: Record<Exclude<PhBucket, "unknown">, [number, number]> = {
  acidic: [5.0, 6.2],
  neutral: [6.3, 7.5],
  alkaline: [7.6, 8.6],
};

export const MONTH_LABELS_SHORT: LocalizedText[] = [
  { en: "Jan", hi: "जन" },
  { en: "Feb", hi: "फर" },
  { en: "Mar", hi: "मार्च" },
  { en: "Apr", hi: "अप्रैल" },
  { en: "May", hi: "मई" },
  { en: "Jun", hi: "जून" },
  { en: "Jul", hi: "जुला" },
  { en: "Aug", hi: "अग" },
  { en: "Sep", hi: "सित" },
  { en: "Oct", hi: "अक्तू" },
  { en: "Nov", hi: "नव" },
  { en: "Dec", hi: "दिस" },
];

export function toAcres(value: number, unit: AreaUnit): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value * AREA_TO_ACRES[unit];
}

export function fromAcres(acres: number, unit: AreaUnit): number {
  if (!Number.isFinite(acres) || acres < 0) return 0;
  return acres / AREA_TO_ACRES[unit];
}

export function scaleDose(amountPerAcre: number, areaAcres: number): number {
  const scaled = amountPerAcre * areaAcres;
  if (scaled >= 100) return Math.round(scaled);
  if (scaled >= 10) return Math.round(scaled * 10) / 10;
  return Math.round(scaled * 100) / 100;
}

export function formatINR(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  const formatted = new Intl.NumberFormat("en-IN").format(Math.abs(rounded));
  return `${sign}₹${formatted}`;
}

export function formatNumber(value: number, maxDigits = 1): string {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: maxDigits,
  }).format(value);
}

/** Parse YYYY-MM-DD safely at UTC midnight to avoid timezone off-by-one errors. */
export function parseIsoDateUTC(isoDate: string): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y || 2026, (m || 1) - 1, d || 1);
}

export function formatIsoDateUTC(timestampMs: number): string {
  const d = new Date(timestampMs);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function diffDaysUTC(startIso: string, endIso: string): number {
  const msPerDay = 86_400_000;
  return Math.floor((parseIsoDateUTC(endIso) - parseIsoDateUTC(startIso)) / msPerDay);
}

export function addDaysIso(startIso: string, days: number): string {
  return formatIsoDateUTC(parseIsoDateUTC(startIso) + days * 86_400_000);
}

export function getMonthIndexUTC(isoDate: string): number {
  const d = new Date(parseIsoDateUTC(isoDate));
  return d.getUTCMonth(); // 0..11
}

export function getTodayIsoLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getSeasonFromMonth(monthIndex0: number): Season {
  // Jun–Oct: Kharif, Nov–Mar: Rabi, Apr–May: Zaid
  if (monthIndex0 >= 5 && monthIndex0 <= 9) return "kharif";
  if (monthIndex0 >= 3 && monthIndex0 <= 4) return "zaid";
  return "rabi";
}

export function getDefaultSeasonTempC(season: Season): number {
  if (season === "kharif") return 29;
  if (season === "zaid") return 32;
  return 20;
}
