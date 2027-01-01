import type { LocalizedText } from "@/lib/i18n/types";
import type { SoilType } from "@/lib/schemas";

export interface DistrictPreset {
  id: string;
  name: LocalizedText;
  state: LocalizedText;
  lat: number;
  lon: number;
  commonSoil: SoilType;
}

export const DISTRICT_PRESETS: DistrictPreset[] = [
  {
    id: "indore",
    name: { en: "Indore", hi: "इंदौर" },
    state: { en: "Madhya Pradesh", hi: "मध्य प्रदेश" },
    lat: 22.7196,
    lon: 75.8577,
    commonSoil: "black",
  },
  {
    id: "ludhiana",
    name: { en: "Ludhiana", hi: "लुधियाना" },
    state: { en: "Punjab", hi: "पंजाब" },
    lat: 30.901,
    lon: 75.8573,
    commonSoil: "alluvial",
  },
  {
    id: "karnal",
    name: { en: "Karnal", hi: "करनाल" },
    state: { en: "Haryana", hi: "हरियाणा" },
    lat: 29.6857,
    lon: 76.9905,
    commonSoil: "alluvial",
  },
  {
    id: "lucknow",
    name: { en: "Lucknow", hi: "लखनऊ" },
    state: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    lat: 26.8467,
    lon: 80.9462,
    commonSoil: "alluvial",
  },
  {
    id: "varanasi",
    name: { en: "Varanasi", hi: "वाराणसी" },
    state: { en: "Uttar Pradesh", hi: "उत्तर प्रदेश" },
    lat: 25.3176,
    lon: 82.9739,
    commonSoil: "alluvial",
  },
  {
    id: "patna",
    name: { en: "Patna", hi: "पटना" },
    state: { en: "Bihar", hi: "बिहार" },
    lat: 25.5941,
    lon: 85.1376,
    commonSoil: "alluvial",
  },
  {
    id: "jaipur",
    name: { en: "Jaipur", hi: "जयपुर" },
    state: { en: "Rajasthan", hi: "राजस्थान" },
    lat: 26.9124,
    lon: 75.7873,
    commonSoil: "sandy",
  },
  {
    id: "bhopal",
    name: { en: "Bhopal", hi: "भोपाल" },
    state: { en: "Madhya Pradesh", hi: "मध्य प्रदेश" },
    lat: 23.2599,
    lon: 77.4126,
    commonSoil: "black",
  },
  {
    id: "nagpur",
    name: { en: "Nagpur", hi: "नागपुर" },
    state: { en: "Maharashtra", hi: "महाराष्ट्र" },
    lat: 21.1458,
    lon: 79.0882,
    commonSoil: "black",
  },
  {
    id: "nashik",
    name: { en: "Nashik", hi: "नासिक" },
    state: { en: "Maharashtra", hi: "महाराष्ट्र" },
    lat: 19.9975,
    lon: 73.7898,
    commonSoil: "black",
  },
  {
    id: "pune",
    name: { en: "Pune", hi: "पुणे" },
    state: { en: "Maharashtra", hi: "महाराष्ट्र" },
    lat: 18.5204,
    lon: 73.8567,
    commonSoil: "black",
  },
  {
    id: "rajkot",
    name: { en: "Rajkot", hi: "राजकोट" },
    state: { en: "Gujarat", hi: "गुजरात" },
    lat: 22.3039,
    lon: 70.8022,
    commonSoil: "black",
  },
  {
    id: "anand",
    name: { en: "Anand", hi: "आणंद" },
    state: { en: "Gujarat", hi: "गुजरात" },
    lat: 22.5645,
    lon: 72.9289,
    commonSoil: "loamy",
  },
  {
    id: "raipur",
    name: { en: "Raipur", hi: "रायपुर" },
    state: { en: "Chhattisgarh", hi: "छत्तीसगढ़" },
    lat: 21.2514,
    lon: 81.6296,
    commonSoil: "clay",
  },
  {
    id: "warangal",
    name: { en: "Warangal", hi: "वारंगल" },
    state: { en: "Telangana", hi: "तेलंगाना" },
    lat: 17.9689,
    lon: 79.5941,
    commonSoil: "red",
  },
  {
    id: "guntur",
    name: { en: "Guntur", hi: "गुंटूर" },
    state: { en: "Andhra Pradesh", hi: "आंध्र प्रदेश" },
    lat: 16.3067,
    lon: 80.4365,
    commonSoil: "black",
  },
  {
    id: "mysuru",
    name: { en: "Mysuru", hi: "मैसूरु" },
    state: { en: "Karnataka", hi: "कर्नाटक" },
    lat: 12.2958,
    lon: 76.6394,
    commonSoil: "red",
  },
  {
    id: "coimbatore",
    name: { en: "Coimbatore", hi: "कोयंबटूर" },
    state: { en: "Tamil Nadu", hi: "तमिलनाडु" },
    lat: 11.0168,
    lon: 76.9558,
    commonSoil: "red",
  },
];

export const DEFAULT_DISTRICT: DistrictPreset = DISTRICT_PRESETS[0];
