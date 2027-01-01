import type { LocalizedText } from "./types";

export const DASHBOARD_COPY = {
  eyebrow: { en: "Daily Field Diary", hi: "दैनिक खेत डायरी" },
  empty: {
    title: {
      en: "Log your plot to open today's diary",
      hi: "आज की खेत डायरी खोलने के लिए फसल चुनें",
    },
    subtitle: {
      en: "Pick one of the 5 crops below with your sowing date and area, or use the Soil & Water Finder first to choose the best match.",
      hi: "नीचे दी गई 5 फसलों में से बुवाई तिथि और रकबे के साथ चुनें, या पहले मिट्टी व पानी के अनुसार सर्वोत्तम फसल खोजें।",
    },
    findBest: { en: "Find the best crop for my soil", hi: "मिट्टी अनुसार सही फसल खोजें" },
    orQuick: { en: "Or start immediately with a crop", hi: "या सीधे किसी फसल से शुरू करें" },
    startBtn: { en: "Open daily dashboard", hi: "दैनिक डैशबोर्ड खोलें" },
  },
  header: {
    editField: { en: "Edit field", hi: "खेत बदलें" },
    closeEdit: { en: "Done", hi: "सहेजें" },
    crop: { en: "Crop", hi: "फसल" },
    sowingDate: { en: "Sowing date", hi: "बुवाई तिथि" },
    area: { en: "Area", hi: "रकबा" },
    dayLabel: { en: "Day", hi: "दिन" },
    ofLabel: { en: "of", hi: "/" },
    harvestIn: { en: "Est. harvest in", hi: "अनुमानित कटाई" },
    daysUnit: { en: "days", hi: "दिन में" },
    harvestReady: { en: "Harvest window open", hi: "कटाई का समय आ गया" },
    preSowing: { en: "Pre-sowing plan", hi: "बुवाई पूर्व तैयारी" },
    storageLink: { en: "Storage guide", hi: "भंडारण देखें" },
    profitLink: { en: "Profit ledger", hi: "मुनाफ़ा हिसाब" },
    clearDemoHint: {
      en: "Tip: Adjust sowing date above (e.g., 65 days ago) or open Weather preview to test alerts.",
      hi: "सुझाव: अलर्ट देखने के लिए ऊपर बुवाई तिथि (जैसे 65 दिन पहले) या मौसम डेमो प्रीव्यू बदलें।",
    },
  },
  timeline: {
    heading: { en: "Growth stages", hi: "वृद्धि चरण" },
    previewing: {
      en: "Previewing stage",
      hi: "चरण पूर्वावलोकन",
    },
    backCurrent: { en: "Return to today's stage", hi: "आज के चरण पर लौटें" },
  },
  irrigation: {
    heading: { en: "Today's irrigation call", hi: "आज की सिंचाई सलाह" },
    rain48h: { en: "Rain (next 48h)", hi: "बारिश (अगले 48 घंटे)" },
    baseInterval: { en: "Stage interval", hi: "सामान्य अंतराल" },
    everyDays: { en: "days", hi: "दिन" },
    critical: { en: "Critical stage", hi: "संवेदनशील चरण" },
    noneNeeded: { en: "None scheduled", hi: "सिंचाई नहीं" },
  },
  checklist: {
    dosHeading: { en: "What to do", hi: "क्या करें" },
    dontsHeading: { en: "What not to do", hi: "क्या न करें" },
    completedSuffix: { en: "done", hi: "पूर्ण" },
  },
  nutrients: {
    heading: { en: "Manure & nutrient schedule", hi: "खाद एवं पोषण अनुसूची" },
    scaledFor: { en: "Scaled for", hi: "मात्रा हेतु रकबा" },
    inputCol: { en: "Input", hi: "खाद / पोषण" },
    timingCol: { en: "Timing", hi: "समय" },
    totalCol: { en: "Total dose", hi: "कुल मात्रा" },
    perAcreCol: { en: "Per acre", hi: "प्रति एकड़" },
    noneThisStage: {
      en: "No scheduled fertilizer dose during this stage | focus on moisture and scouting.",
      hi: "इस चरण में कोई खाद खुराक निर्धारित नहीं है | नमी और निगरानी पर ध्यान दें।",
    },
    upcomingHeading: { en: "Coming in next stage", hi: "अगले चरण में देय" },
  },
  weather: {
    heading: { en: "7-day forecast", hi: "7-दिन पूर्वानुमान" },
    sprayHeading: { en: "Spray window today", hi: "आज छिड़काव स्थिति" },
    hazardsHeading: { en: "Weather cautions", hi: "मौसम सावधानियाँ" },
    diseasesHeading: { en: "Disease & pest watch", hi: "रोग एवं कीट चेतावनी" },
    riskHigh: { en: "High risk", hi: "गंभीर जोखिम" },
    riskModerate: { en: "Moderate risk", hi: "मध्यम जोखिम" },
    riskLow: { en: "Low risk", hi: "कम जोखिम" },
    symptoms: { en: "Symptoms to look for", hi: "प्रमुख लक्षण" },
    precautions: { en: "Preventive steps", hi: "बचाव के उपाय" },
    showDetails: { en: "Symptoms & steps", hi: "लक्षण व उपाय" },
    hideDetails: { en: "Hide details", hi: "विवरण छिपाएँ" },
    todayLabel: { en: "Today", hi: "आज" },
    humidityShort: { en: "RH", hi: "नमी" },
    rainShort: { en: "Rain", hi: "बारिश" },
  },
} satisfies Record<string, unknown>;

export function riskLabel(level: "low" | "moderate" | "high"): LocalizedText {
  if (level === "high") return DASHBOARD_COPY.weather.riskHigh;
  if (level === "moderate") return DASHBOARD_COPY.weather.riskModerate;
  return DASHBOARD_COPY.weather.riskLow;
}
