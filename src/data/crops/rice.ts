import { CropSchema, type Crop } from "@/lib/schemas";

export const rice: Crop = CropSchema.parse({
  slug: "rice",
  name: { en: "Rice (Paddy)", hi: "धान (चावल)" },
  scientificName: "Oryza sativa",
  category: "cereal",
  tagline: {
    en: "High-yielding monsoon staple suited to moisture-retentive clay and alluvial plains.",
    hi: "नमी रोकने वाली चिकनी व दोमट मिट्टी के लिए खरीफ की अधिक उपज देने वाली मुख्य फसल।",
  },
  suitability: {
    seasons: ["kharif"],
    primarySoils: ["clay", "alluvial"],
    secondarySoils: ["loamy"],
    waterDemand: "high",
    preferredDrainage: ["poor", "moderate"],
    idealPhRange: [5.5, 6.8],
    idealTempRangeC: [22, 35],
    frostSensitive: true,
    heatSensitiveAboveC: 38,
    durationDays: 125,
    durationRangeLabel: { en: "115–135 days", hi: "115–135 दिन" },
    seedRatePerAcre: { en: "10–12 kg (transplanted)", hi: "10–12 किग्रा (रोपाई हेतु)" },
    spacing: { en: "20 × 15 cm hill spacing", hi: "20 × 15 सेमी पौध दूरी" },
  },
  stages: [
    {
      id: "transplant",
      name: { en: "Nursery & Transplanting", hi: "नर्सरी व रोपाई" },
      startDay: 0,
      endDay: 22,
      summary: {
        en: "Transplant young, vigorous seedlings shallowly into well-levelled puddled plots.",
        hi: "समतल कीचड़युक्त खेत में स्वस्थ व कोमल पौध की उथली रोपाई करें।",
      },
      irrigation: {
        intervalDays: 3,
        critical: true,
        guidance: {
          en: "Keep a thin 2–3 cm film of water after transplanting until seedlings establish firmly.",
          hi: "पौध जमने तक खेत में 2–3 सेमी हल्का पानी बनाए रखें।",
        },
      },
      dos: [
        { en: "Transplant 21–25 day old seedlings at 2–3 per hill.", hi: "21–25 दिन की पौध प्रति स्थान 2–3 पौधे रोपें।" },
        { en: "Level the plot properly so water depth stays uniform.", hi: "पानी समान रखने के लिए खेत को अच्छी तरह समतल करें।" },
      ],
      donts: [
        { en: "Do not plant older (>35 day) seedlings | tillering drops sharply.", hi: "35 दिन से अधिक पुरानी पौध न लगाएँ, कल्ले कम बनते हैं।" },
        { en: "Do not submerge tiny seedlings deeper than 4 cm.", hi: "छोटी पौध को 4 सेमी से अधिक गहरे पानी में न डुबोएँ।" },
      ],
      nutrients: [
        {
          name: { en: "FYM / Green Manure", hi: "गोबर खाद / हरी खाद" },
          timing: { en: "Before puddling", hi: "कीचड़ तैयारी से पहले" },
          amountPerAcre: 4,
          unit: { en: "tonnes", hi: "टन" },
        },
        {
          name: { en: "DAP (basal)", hi: "डीएपी (आधार)" },
          timing: { en: "At transplanting", hi: "रोपाई के समय" },
          amountPerAcre: 45,
          unit: { en: "kg", hi: "किग्रा" },
        },
        {
          name: { en: "Zinc Sulphate (if deficient)", hi: "जिंक सल्फेट (कमी होने पर)" },
          timing: { en: "At transplanting", hi: "रोपाई के समय" },
          amountPerAcre: 10,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "tillering",
      name: { en: "Active Tillering", hi: "सक्रिय कल्ले फूटना" },
      startDay: 23,
      endDay: 52,
      summary: {
        en: "Use alternate wetting and drying to save water and strengthen roots.",
        hi: "पानी बचाने और जड़ें मजबूत करने के लिए बारी-बारी से सिंचाई व हल्की सुखाई करें।",
      },
      irrigation: {
        intervalDays: 5,
        critical: true,
        guidance: {
          en: "Maintain shallow 3–5 cm standing water; let water subside to moist mud before re-irrigating.",
          hi: "3–5 सेमी हल्का पानी रखें; अगली सिंचाई से पहले मिट्टी हल्की नम रहने दें।",
        },
      },
      dos: [
        { en: "Weed thoroughly around day 20–25 and day 40–45.", hi: "20–25 और 40–45 दिन पर अच्छी तरह निराई करें।" },
        { en: "Use Leaf Color Chart (LCC) logic before top-dressing nitrogen.", hi: "यूरिया डालने से पहले पत्तियों का हरा रंग देखकर ही मात्रा तय करें।" },
      ],
      donts: [
        { en: "Do not keep deep stagnant water continuously | it slows tillering.", hi: "लगातार गहरा स्थिर पानी न भरें, इससे कल्ले कम होते हैं।" },
        { en: "Do not over-apply urea in cloudy wet weeks (triggers blast).", hi: "बादल व नमी वाले हफ्तों में अधिक यूरिया न डालें (ब्लास्ट का खतरा)।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (1st top-dress)", hi: "यूरिया (पहली किस्त)" },
          timing: { en: "Day 25–30 after transplant", hi: "रोपाई के 25–30 दिन बाद" },
          amountPerAcre: 35,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "panicle",
      name: { en: "Panicle Initiation", hi: "बाली बनना शुरुआत" },
      startDay: 53,
      endDay: 78,
      summary: {
        en: "Protect developing panicles from stem borer and bacterial blight.",
        hi: "बनती बालियों को तना छेदक व जीवाणु झुलसा से बचाएँ।",
      },
      irrigation: {
        intervalDays: 4,
        critical: true,
        guidance: {
          en: "Keep continuous shallow moisture (3–5 cm) | water stress now cuts grain count.",
          hi: "लगातार 3–5 सेमी हल्की नमी रखें, इस समय सूखा पड़ने से दाने घटते हैं।",
        },
      },
      dos: [
        { en: "Check for dead-hearts (stem borer) and spindle lesions (blast).", hi: "सूखे गोभ (तना छेदक) और पत्ती पर आँख जैसे धब्बे (ब्लास्ट) जाँचें।" },
        { en: "Apply the final split of nitrogen + potash cleanly.", hi: "यूरिया व पोटाश की अंतिम किस्त संतुलित मात्रा में दें।" },
      ],
      donts: [
        { en: "Do not let the field crack dry during panicle formation.", hi: "बाली बनते समय खेत में दरारें न पड़ने दें।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (final split)", hi: "यूरिया (अंतिम किस्त)" },
          timing: { en: "At panicle initiation", hi: "बाली बनने की शुरुआत में" },
          amountPerAcre: 30,
          unit: { en: "kg", hi: "किग्रा" },
        },
        {
          name: { en: "MOP (Potash split)", hi: "पोटाश (अतिरिक्त किस्त)" },
          timing: { en: "At panicle initiation", hi: "बाली बनने की शुरुआत में" },
          amountPerAcre: 15,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "flowering",
      name: { en: "Flowering & Heading", hi: "फूल व बाली निकलना" },
      startDay: 79,
      endDay: 96,
      summary: {
        en: "The peak water-sensitivity stage; ensure calm conditions and zero chemical shock.",
        hi: "सबसे संवेदनशील सिंचाई चरण; शांत नमी रखें और अनावश्यक छिड़काव से बचें।",
      },
      irrigation: {
        intervalDays: 4,
        critical: true,
        guidance: {
          en: "Never allow dry stress during heading; drain only if cyclone/heavy flood threatens lodging.",
          hi: "बाली निकलते समय सूखा न पड़ने दें; केवल भारी जलभराव पर ही निकासी करें।",
        },
      },
      dos: [
        { en: "Watch panicle necks for brown/black neck blast lesions after rainy nights.", hi: "बारिश वाली रातों के बाद बालियों की गर्दन पर काले धब्बे जाँचें।" },
      ],
      donts: [
        { en: "Do not spray pesticides during morning flowering (9 AM–1 PM).", hi: "सुबह 9 से दोपहर 1 बजे फूल खिलने के समय छिड़काव न करें।" },
        { en: "Do not apply urea after heading.", hi: "बाली निकलने के बाद यूरिया बिल्कुल न डालें।" },
      ],
      nutrients: [],
    },
    {
      id: "grain_fill",
      name: { en: "Milk & Dough Stage", hi: "दुग्धावस्था व दाना भराई" },
      startDay: 97,
      endDay: 112,
      summary: {
        en: "Maintain damp soil without flooding, then begin gradual drainage.",
        hi: "मिट्टी नम रखें पर पानी न भरें; धीरे-धीरे जल निकासी शुरू करें।",
      },
      irrigation: {
        intervalDays: 7,
        critical: false,
        guidance: {
          en: "Keep moist only; reduce standing water depth gradually after dough stage.",
          hi: "केवल हल्की नमी रखें और दाना सख्त होने के बाद पानी धीरे-धीरे घटाएँ।",
        },
      },
      dos: [
        { en: "Guard ripening plots against birds and rodent burrows along bunds.", hi: "पकी फसल को पक्षियों और चूहों से बचाएँ।" },
      ],
      donts: [
        { en: "Do not drain completely too early during milk stage (causes chalky grains).", hi: "दुग्धावस्था में खेत जल्दी न सुखाएँ, वरना दाने खोखले रह जाते हैं।" },
      ],
      nutrients: [],
    },
    {
      id: "maturity",
      name: { en: "Drainage & Harvest", hi: "पानी निकासी व कटाई" },
      startDay: 113,
      endDay: 135,
      summary: {
        en: "Drain water 10–12 days pre-harvest and reap when 80–85% of grains turn golden.",
        hi: "कटाई से 10–12 दिन पहले पानी निकालें और 80–85% बालियाँ सुनहरी होने पर काटें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Keep field drained and firm so harvesting and drying stay clean.",
          hi: "कटाई व सुखाई के लिए खेत सूखा और ठोस रखें।",
        },
      },
      dos: [
        { en: "Harvest at ~20% grain moisture, thresh promptly, and dry to below 13.5%.", hi: "लगभग 20% नमी पर काटें, जल्दी झाड़ें और 13.5% से कम तक सुखाएँ।" },
      ],
      donts: [
        { en: "Do not pile wet freshly cut paddy overnight in heaps (causes yellowing/heat).", hi: "गीली कटी धान को रातभर ढेर में न रखें, इससे दाना पीला व खराब होता है।" },
      ],
      nutrients: [],
    },
  ],
  diseases: [
    {
      id: "rice-blast",
      name: { en: "Rice Blast", hi: "धान का झोंका (ब्लास्ट)" },
      kind: "fungal",
      affectedStages: ["tillering", "panicle", "flowering"],
      trigger: {
        minHumidityPct: 85,
        tempMinC: 20,
        tempMaxC: 28,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Diamond/spindle-shaped grey spots with brown borders on leaves.", hi: "पत्तियों पर आँख/तकली के आकार के भूरे किनारे वाले धब्बे।" },
        { en: "Blackening at panicle neck causing empty white ears.", hi: "बाली की गर्दन काली पड़कर सफेद खोखली बालियाँ बनना।" },
      ],
      precautions: [
        { en: "Pause excess nitrogen immediately during humid cloudy stretches.", hi: "अधिक नमी और बादलों के समय अतिरिक्त यूरिया तुरंत रोकें।" },
        { en: "Drain excess standing water briefly if rain continues for days.", hi: "लगातार बारिश में अतिरिक्त पानी की निकासी करें।" },
      ],
      sprayNote: {
        en: "Consult your local KVK for approved preventive care if spindle lesions spread across upper leaves.",
        hi: "ऊपरी पत्तियों तक धब्बे फैलने पर प्रमाणित उपाय हेतु नजदीकी KVK से सलाह लें।",
      },
    },
    {
      id: "rice-blb",
      name: { en: "Bacterial Leaf Blight (BLB)", hi: "जीवाणु झुलसा रोग" },
      kind: "bacterial",
      affectedStages: ["tillering", "panicle", "flowering"],
      trigger: {
        minHumidityPct: 80,
        tempMinC: 25,
        tempMaxC: 34,
        minRainMmPerDay: 5,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Wavy yellow-to-straw drying streaks starting from leaf tips and margins.", hi: "पत्ती के सिरों व किनारों से लहरदार पीली-सूखी धारियाँ बढ़ना।" },
      ],
      precautions: [
        { en: "Avoid moving water directly from infected fields to healthy plots.", hi: "संक्रमित खेत का पानी स्वस्थ खेत में न जाने दें।" },
        { en: "Keep potash balanced and avoid topping nitrogen during storms.", hi: "पोटाश संतुलित रखें और बारिश-तूफान में यूरिया न डालें।" },
      ],
      sprayNote: {
        en: "Bacterial blight needs local extension guidance | do not mix arbitrary chemicals.",
        hi: "जीवाणु झुलसा में स्थानीय कृषि अधिकारी की सलाह लें; बिना जाँचे रसायन न मिलाएँ।",
      },
    },
    {
      id: "rice-stem-borer",
      name: { en: "Yellow Stem Borer", hi: "पीला तना छेदक" },
      kind: "pest",
      affectedStages: ["tillering", "panicle", "flowering"],
      trigger: {
        minHumidityPct: 70,
        tempMinC: 24,
        tempMaxC: 33,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Dried central shoot ('dead heart') in vegetative phase or white empty panicle ('white ear').", hi: "बढ़वार में सूखा केंद्रीय गोभ (डेड हार्ट) या सफेद खोखली बाली।" },
      ],
      precautions: [
        { en: "Install pheromone traps (4–5 per acre) to track moth spikes early.", hi: "कीट गतिविधि पकड़ने हेतु प्रति एकड़ 4–5 फेरोमोन ट्रैप लगाएँ।" },
        { en: "Clip leaf tips carrying egg masses in nurseries before transplanting.", hi: "रोपाई से पहले नर्सरी में अंडों वाली पत्ती के सिरे काटकर नष्ट करें।" },
      ],
      sprayNote: {
        en: "Use neem-based prevention on early signs; consult KVK before any chemical intervention.",
        hi: "शुरुआती संकेतों पर नीम-आधारित रोकथाम अपनाएँ; रसायन हेतु KVK से पूछें।",
      },
    },
  ],
  storage: {
    isPerishable: false,
    harvestSigns: [
      { en: "80–85% of spikelets turn golden-straw colored.", hi: "80–85% बालियाँ सुनहरी-पुआल रंग की हो जाएँ।" },
      { en: "Lower grains near base feel firm and clear when hulled.", hi: "निचले हिस्से के दाने छीलने पर ठोस व साफ दिखें।" },
    ],
    dryingTarget: {
      en: "Dry gradually in moderate sun | turn paddy every 2 hours to prevent grain cracking during milling.",
      hi: "मध्यम धूप में धीरे-धीरे सुखाएँ और हर 2 घंटे में पलटते रहें ताकि मिलिंग में दाना न टूटे।",
    },
    safeMoisturePct: { en: "13–13.5% (paddy)", hi: "13–13.5% (धान)" },
    idealTempHumidity: {
      en: "Dry, ventilated store below 60% RH; keep off damp cement floors.",
      hi: "सूखा, हवादार गोदाम जहाँ नमी 60% से कम हो; गीले फर्श से दूर रखें।",
    },
    maxRecommendedMonths: 10,
    methods: [
      {
        name: { en: "Hermetic SuperGrain / PICS Bags", hi: "एयरटाइट हर्मेटिक बैग" },
        costTier: "medium",
        shelfLife: { en: "9–12 months", hi: "9–12 माह" },
        bestFor: { en: "Prevents rice weevil and keeps head-rice milling quality high.", hi: "घुन से बचाव व चावल की गुणवत्ता बनाए रखने हेतु उत्तम।" },
      },
      {
        name: { en: "Gunny Bags on Bamboo/Wood Dunnage", hi: "बाँस/लकड़ी के मंच पर जूट के बोरे" },
        costTier: "low",
        shelfLife: { en: "4–6 months", hi: "4–6 माह" },
        bestFor: { en: "Low-cost warehouse stacking with good side airflow.", hi: "अच्छे हवा प्रवाह के साथ कम लागत वाला भंडारण।" },
      },
    ],
    spoilageSigns: [
      { en: "Sour/fermented odour from damp sacks.", hi: "गीले बोरों से खट्टी या सड़ी गंध आना।" },
      { en: "Warm interior clumps or moth webbing across sack mouths.", hi: "बोरे के भीतर गर्माहट या मुँह पर पतंगों के जाले।" },
    ],
  },
  economics: {
    costsPerAcre: {
      seed: 1800,
      manureFertilizer: 5200,
      irrigation: 4500,
      labor: 9200,
      pestCare: 2200,
      harvestTransport: 4800,
    },
    yieldQuintalsPerAcre: { low: 17, avg: 23, high: 28 },
    baselinePricePerQuintal: 2300,
    priceSourceNote: {
      en: "Indicative common-grade paddy MSP | adjust for Basmati or local mandi rates.",
      hi: "सामान्य धान का अनुमानित MSP | बासमती या स्थानीय मंडी भाव के अनुसार बदलें।",
    },
    monthlyPriceIndex: [1.05, 1.07, 1.08, 1.09, 1.08, 1.05, 1.03, 1.0, 0.94, 0.91, 0.93, 1.0],
    storageCostPerQuintalPerMonth: 30,
    monthlySpoilagePct: 0.5,
  },
});
