import type { LocalizedText } from "./types";

export const UI_COPY = {
  brand: {
    name: { en: "KrishiVerse", hi: "कृषिवर्ष" },
    edition: {
      en: "Field Almanac · 5 Core Crops · Free & Offline-Ready",
      hi: "खेत पंचांग · 5 प्रमुख फसलें · निःशुल्क एवं ऑफ़लाइन तैयार",
    },
  },
  nav: {
    home: { en: "Home", hi: "मुख्य" },
    recommend: { en: "Find Crop", hi: "फसल चुनें" },
    recommendShort: { en: "Find", hi: "चुनें" },
    dashboard: { en: "Today", hi: "आज" },
    storage: { en: "Storage", hi: "भंडारण" },
    profit: { en: "Profit", hi: "मुनाफ़ा" },
    ask: { en: "AI", hi: "AI" },
  },
  home: {
    eyebrow: {
      en: "Season Record · Kharif, Rabi & Zaid",
      hi: "फसल बही · खरीफ, रबी और जायद",
    },
    headline: {
      en: "Know your soil before you sow. Know your price before you sell.",
      hi: "बोने से पहले मिट्टी जानें। बेचने से पहले भाव जानें।",
    },
    subtitle: {
      en: "Built for Indian fields | five essential crops, real seven-day weather, early blight and rain alerts, safe storage checks, and a plain mandi ledger. Works offline, zero login.",
      hi: "भारतीय खेतों के लिए | पाँच प्रमुख फसलें, सात दिन का वास्तविक मौसम, झुलसा व बारिश की अग्रिम चेतावनी, भंडारण जाँच और सीधी मंडी बही। बिना लॉगिन, ऑफ़लाइन भी।",
    },
    ctaPrimary: { en: "Check my plot", hi: "मेरा खेत जाँचें" },
    ctaSecondary: { en: "Open today's diary", hi: "आज की डायरी खोलें" },
    indexTitle: { en: "From seed to mandi", hi: "बुवाई से मंडी तक" },
    chapters: [
      {
        num: "01",
        href: "/recommend",
        title: { en: "Which crop fits?", hi: "कौन-सी फसल चलेगी?" },
        desc: {
          en: "Test soil, water, season and drainage before sowing | see transparent scores, never guesswork.",
          hi: "बुवाई से पहले मिट्टी, पानी, मौसम व निकासी परखें | स्पष्ट कारणों सहित सटीक अंक।",
        },
      },
      {
        num: "02",
        href: "/dashboard",
        title: { en: "Field diary", hi: "दैनिक खेत डायरी" },
        desc: {
          en: "Rain-aware watering, scaled manure doses, daily do's, and early disease warnings tied to live skies.",
          hi: "बारिश अनुसार सिंचाई, रकबे अनुसार खाद, आज के काम और लाइव मौसम आधारित रोग चेतावनी।",
        },
      },
      {
        num: "03",
        href: "/storage",
        title: { en: "After the harvest", hi: "कटाई के बाद" },
        desc: {
          en: "When to cut, safe drying moisture, low-cost sacks or cool chambers, and early rot checks.",
          hi: "कब काटें, सुरक्षित नमी, कम लागत के बोरे या कूल चैंबर और खराबी के शुरुआती संकेत।",
        },
      },
      {
        num: "04",
        href: "/profit",
        title: { en: "Mandi ledger", hi: "मंडी व लागत बही" },
        desc: {
          en: "Real per-acre expenses, break-even rate, 12-month price waves, and whether holding pays.",
          hi: "प्रति एकड़ असली खर्च, लागत भाव, 12-माह के भाव उतार-चढ़ाव और रोककर बेचने का हिसाब।",
        },
      },
    ],
    cropsTitle: { en: "Five crops in this edition", hi: "इस अंक की पाँच फसलें" },
    cropsNote: {
      en: "Kharif, Rabi & year-round cycles",
      hi: "खरीफ, रबी और बारहमासी चक्र",
    },
    crops: [
      {
        slug: "wheat",
        name: { en: "Wheat", hi: "गेहूँ" },
        season: { en: "Rabi", hi: "रबी" },
        water: { en: "Medium water", hi: "मध्यम पानी" },
      },
      {
        slug: "rice",
        name: { en: "Rice (Paddy)", hi: "धान (चावल)" },
        season: { en: "Kharif", hi: "खरीफ" },
        water: { en: "High water", hi: "अधिक पानी" },
      },
      {
        slug: "cotton",
        name: { en: "Cotton", hi: "कपास" },
        season: { en: "Kharif", hi: "खरीफ" },
        water: { en: "Medium water", hi: "मध्यम पानी" },
      },
      {
        slug: "chickpea",
        name: { en: "Chickpea (Chana)", hi: "चना" },
        season: { en: "Rabi", hi: "रबी" },
        water: { en: "Low water", hi: "कम पानी" },
      },
      {
        slug: "tomato",
        name: { en: "Tomato", hi: "टमाटर" },
        season: { en: "Year-round", hi: "वर्षभर" },
        water: { en: "Regular moisture", hi: "नियमित नमी" },
      },
    ],
  },
  stubs: {
    badge: { en: "Upcoming module", hi: "आगामी भाग" },
    backHome: { en: "Back to home", hi: "मुख्य पृष्ठ पर लौटें" },
    recommend: {
      title: { en: "Crop Suitability Finder", hi: "फसल उपयुक्तता चयन" },
      desc: {
        en: "The interactive soil, season, and water scoring wizard arrives in Part 4, powered by the 5 curated crop datasets and rule engines built in Part 2.",
        hi: "मिट्टी, मौसम और पानी आधारित फसल चयन भाग 4 में जुड़ेगा, जो भाग 2 में बनाए गए 5 फसलों के डेटा और नियम इंजन पर चलेगा।",
      },
      part: { en: "Scheduled · Part 4", hi: "निर्धारित · भाग 4" },
    },
    dashboard: {
      title: { en: "Today's Field Guide", hi: "आज की खेत सलाह" },
      desc: {
        en: "Stage-wise irrigation, area-scaled manure schedules, Do's & Don'ts checklists, and live Open-Meteo disease warnings arrive in Part 5.",
        hi: "चरण अनुसार सिंचाई, खाद अनुसूची, क्या करें/क्या न करें और लाइव मौसम आधारित रोग चेतावनी भाग 5 में जुड़ेगी।",
      },
      part: { en: "Scheduled · Part 5", hi: "निर्धारित · भाग 5" },
    },
    storage: {
      title: { en: "Harvest & Storage Guide", hi: "कटाई एवं भंडारण" },
      desc: {
        en: "Harvest readiness signs, safe drying moisture targets, and low-cost storage practices for all 5 crops arrive in Part 6.",
        hi: "कटाई के संकेत, सुरक्षित नमी स्तर और कम लागत वाले भंडारण उपाय भाग 6 में जुड़ेंगे।",
      },
      part: { en: "Scheduled · Part 6", hi: "निर्धारित · भाग 6" },
    },
    profit: {
      title: { en: "Profit & Price Ledger", hi: "मुनाफ़ा व भाव हिसाब" },
      desc: {
        en: "Editable cost rows, break-even calculations, 12-month seasonal price trend chart, and sell-now vs. store comparison arrive in Part 6.",
        hi: "लागत तालिका, ब्रेक-ईवन गणना, 12-माह का भाव रुझान और अभी बेचें या रोकें की तुलना भाग 6 में जुड़ेगी।",
      },
      part: { en: "Scheduled · Part 6", hi: "निर्धारित · भाग 6" },
    },
  },
  footer: {
    disclaimer: {
      en: "Advisory aid only | yields, prices, and care guidance are indicative estimates. Confirm high-risk or chemical decisions with your local KVK or agriculture officer.",
      hi: "यह केवल मार्गदर्शन सहायता है | उपज, भाव और देखभाल संबंधी जानकारी अनुमानित है। किसी भी बड़े या रासायनिक निर्णय से पहले स्थानीय कृषि विज्ञान केंद्र (KVK) या कृषि अधिकारी से सलाह लें।",
    },
    weatherCredit: {
      en: "Built for Technovation 2027 · Team Agripulse, Career Point University, Kota",
      hi: "Technovation 2027 · टीम Agripulse, करियर पॉइंट यूनिवर्सिटी, कोटा",
    },
  },
} satisfies Record<string, unknown>;

export function isLocalizedText(value: unknown): value is LocalizedText {
  return (
    typeof value === "object" &&
    value !== null &&
    "en" in value &&
    "hi" in value
  );
}
