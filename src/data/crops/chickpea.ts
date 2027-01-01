import { CropSchema, type Crop } from "@/lib/schemas";

export const chickpea: Crop = CropSchema.parse({
  slug: "chickpea",
  name: { en: "Chickpea (Chana)", hi: "चना" },
  scientificName: "Cicer arietinum",
  category: "pulse",
  tagline: {
    en: "Hardy low-water winter pulse that fixes soil nitrogen and thrives with minimal inputs.",
    hi: "कम पानी व कम लागत वाली रबी दलहन जो मिट्टी में नाइट्रोजन भी बढ़ाती है।",
  },
  suitability: {
    seasons: ["rabi"],
    primarySoils: ["black", "loamy"],
    secondarySoils: ["red", "sandy", "alluvial"],
    waterDemand: "low",
    preferredDrainage: ["well", "moderate"],
    idealPhRange: [6.0, 8.0],
    idealTempRangeC: [14, 28],
    frostSensitive: true,
    heatSensitiveAboveC: 33,
    durationDays: 105,
    durationRangeLabel: { en: "95–115 days", hi: "95–115 दिन" },
    seedRatePerAcre: { en: "28–32 kg/acre (Desi)", hi: "28–32 किग्रा/एकड़ (देसी)" },
    spacing: { en: "30 × 10 cm spacing", hi: "30 × 10 सेमी दूरी" },
  },
  stages: [
    {
      id: "sowing",
      name: { en: "Sowing & Establishment", hi: "बुवाई व जमाव" },
      startDay: 0,
      endDay: 22,
      summary: {
        en: "Treat seed with Rhizobium & Trichoderma to boost nodules and deter wilt.",
        hi: "जड़ गाँठें बढ़ाने और उकठा रोग रोकने हेतु राइजोबियम व ट्राइकोडर्मा से बीज उपचार करें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Sow on residual soil moisture. Avoid early irrigation unless soil is bone dry.",
          hi: "मौजूदा नमी पर बुवाई करें; बहुत सूखा होने पर ही हल्का पानी दें।",
        },
      },
      dos: [
        { en: "Inoculate seed with Rhizobium bio-fertilizer before sowing.", hi: "बुवाई से पहले राइजोबियम जैव-उर्वरक से बीज उपचारित करें।" },
        { en: "Sow slightly deeper (6–7 cm) in conserved moisture.", hi: "संरक्षित नमी में 6–7 सेमी गहराई पर बुवाई करें।" },
      ],
      donts: [
        { en: "Do not apply heavy urea | pulses fix their own nitrogen.", hi: "अधिक यूरिया न डालें | चना अपनी नाइट्रोजन स्वयं बनाता है।" },
        { en: "Do not sow in poorly drained low spots prone to waterlogging.", hi: "जलभराव वाले निचले खेतों में बुवाई न करें।" },
      ],
      nutrients: [
        {
          name: { en: "Well-rotted FYM", hi: "सड़ी गोबर खाद" },
          timing: { en: "Before sowing", hi: "बुवाई से पहले" },
          amountPerAcre: 2,
          unit: { en: "tonnes", hi: "टन" },
        },
        {
          name: { en: "DAP (starter basal)", hi: "डीएपी (आधार खुराक)" },
          timing: { en: "At sowing", hi: "बुवाई के समय" },
          amountPerAcre: 30,
          unit: { en: "kg", hi: "किग्रा" },
        },
        {
          name: { en: "Rhizobium Culture", hi: "राइजोबियम कल्चर" },
          timing: { en: "Seed treatment", hi: "बीज उपचार" },
          amountPerAcre: 0.25,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "vegetative",
      name: { en: "Branching & Vegetative", hi: "शाखाएँ बढ़ना" },
      startDay: 23,
      endDay: 48,
      summary: {
        en: "Encourage compact bushy branching with gentle pinching ('nipping') and clean weeding.",
        hi: "हल्की निपिंग (सिरा तुड़ाई) और निराई से घनी शाखाएँ विकसित करें।",
      },
      irrigation: {
        intervalDays: 28,
        critical: false,
        guidance: {
          en: "One light pre-flowering irrigation around day 35–40 only if rain is absent.",
          hi: "बारिश न होने पर 35–40 दिन पर केवल एक हल्की सिंचाई पर्याप्त है।",
        },
      },
      dos: [
        { en: "Pinch top 3–4 cm tips gently around day 35 to multiply flower branches.", hi: "35 दिन के आसपास ऊपरी कोमल सिरा हल्का तोड़ें ताकि अधिक फूल बनें।" },
        { en: "Keep rows weed-free during the first 40 days.", hi: "पहले 40 दिन कतारों को खरपतवार से साफ रखें।" },
      ],
      donts: [
        { en: "Do not over-water | lush vegetative growth invites wilt and fewer pods.", hi: "अधिक पानी न दें, इससे सिर्फ पत्तियाँ बढ़ती हैं और फलियाँ घटती हैं।" },
      ],
      nutrients: [],
    },
    {
      id: "flowering",
      name: { en: "Flowering", hi: "फूल अवस्था" },
      startDay: 49,
      endDay: 68,
      summary: {
        en: "Watch frost forecasts and avoid irrigation right during peak bloom.",
        hi: "पाले के पूर्वानुमान पर ध्यान दें और पूरे फूल के समय भारी सिंचाई से बचें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Avoid irrigating at full flowering to prevent flower drop.",
          hi: "फूल झड़ने से रोकने के लिए पूर्ण फूल अवस्था में सिंचाई न करें।",
        },
      },
      dos: [
        { en: "Place bird perches (8–10 T-shaped sticks/acre) to invite insect-eating birds.", hi: "कीट-भक्षी पक्षियों हेतु प्रति एकड़ 8–10 टी-आकार के डंडे लगाएँ।" },
        { en: "Set up 3–4 pheromone traps/acre for gram pod borer moths.", hi: "चना फली छेदक हेतु 3–4 फेरोमोन ट्रैप लगाएँ।" },
      ],
      donts: [
        { en: "Do not irrigate during peak bloom | flowers shed quickly.", hi: "तेज फूल अवस्था में सिंचाई न करें, फूल झड़ जाते हैं।" },
      ],
      nutrients: [],
    },
    {
      id: "pod_fill",
      name: { en: "Pod Formation & Filling", hi: "फली बनना व दाना भराई" },
      startDay: 69,
      endDay: 90,
      summary: {
        en: "Single light life-saving irrigation at pod set dramatically improves bold grain weight.",
        hi: "फली बनने पर एक हल्की सिंचाई दानों का वजन और चमक बढ़ाती है।",
      },
      irrigation: {
        intervalDays: 22,
        critical: true,
        guidance: {
          en: "If winter rain is missing, one light furrow irrigation at pod formation boosts yield.",
          hi: "यदि बारिश न हो तो फली बनने पर एक हल्की सिंचाई जरूर दें।",
        },
      },
      dos: [
        { en: "Scout green pods twice weekly for round holes made by pod borer.", hi: "सप्ताह में दो बार हरी फलियों पर गोल छेद (इल्ली) जाँचें।" },
        { en: "Hand-pick large visible caterpillars in small fields during mornings.", hi: "छोटे खेत में सुबह बड़ी इल्लियों को हाथ से चुनकर नष्ट करें।" },
      ],
      donts: [
        { en: "Do not flood pods or leave stagnant water between rows.", hi: "खेत में पानी जमा न होने दें।" },
      ],
      nutrients: [],
    },
    {
      id: "maturity",
      name: { en: "Maturity & Harvest", hi: "पकना व कटाई" },
      startDay: 91,
      endDay: 115,
      summary: {
        en: "Harvest as leaves yellow-brown and dry seeds rattle cleanly inside pods.",
        hi: "पत्तियाँ पीली-भूरी होने और फलियों के अंदर दाने बजने लगें तब कटाई करें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Stop all irrigation completely to let pods mature evenly.",
          hi: "समान पकाई के लिए सिंचाई पूर्णतः बंद रखें।",
        },
      },
      dos: [
        { en: "Harvest early morning to prevent dry pods from shattering.", hi: "फलियाँ चटकने से बचाने हेतु सुबह हल्की ओस में कटाई करें।" },
        { en: "Sun-dry seeds to below 10.5% moisture before sealed storage.", hi: "सुरक्षित भंडारण से पहले दाने को 10.5% से कम नमी तक सुखाएँ।" },
      ],
      donts: [
        { en: "Do not store un-dried chana | pulse beetles multiply explosively.", hi: "गीला चना कभी न रखें, इसमें घुन बहुत तेजी से लगते हैं।" },
      ],
      nutrients: [],
    },
  ],
  diseases: [
    {
      id: "chickpea-wilt",
      name: { en: "Fusarium Wilt", hi: "उकठा रोग (विल्ट)" },
      kind: "fungal",
      affectedStages: ["sowing", "vegetative", "flowering"],
      trigger: {
        minHumidityPct: 50,
        tempMinC: 22,
        tempMaxC: 30,
        consecutiveDays: 3,
      },
      symptoms: [
        { en: "Sudden drooping of whole plants while leaves remain dull green.", hi: "पत्ते हरे रहते ही पूरा पौधा अचानक मुरझाकर झुक जाना।" },
        { en: "Dark brown ring visible when splitting the main taproot vertically.", hi: "मुख्य जड़ चीरने पर भीतर गहरी भूरी लकीर दिखना।" },
      ],
      precautions: [
        { en: "Rotate chickpea away from the same plot for 2–3 years.", hi: "2–3 साल का फसल चक्र अपनाएँ।" },
        { en: "Treat seed with Trichoderma viride before sowing.", hi: "बुवाई से पहले ट्राइकोडर्मा से बीज उपचार करें।" },
        { en: "Uproot and remove wilted plants gently so spores don't spread.", hi: "मुरझाए पौधों को उखाड़कर खेत से बाहर हटाएँ।" },
      ],
      sprayNote: {
        en: "Soil-borne wilt cannot be cured by foliar sprays | focus on prevention and consult KVK for resistant varieties.",
        hi: "उकठा मिट्टी जनित रोग है; ऊपर से छिड़काव असरदार नहीं होता। रोगरोधी किस्मों हेतु KVK से सलाह लें।",
      },
    },
    {
      id: "chickpea-ascochyta",
      name: { en: "Ascochyta Blight", hi: "एस्कोकाइटा झुलसा" },
      kind: "fungal",
      affectedStages: ["vegetative", "flowering", "pod_fill"],
      trigger: {
        minHumidityPct: 80,
        tempMinC: 15,
        tempMaxC: 25,
        minRainMmPerDay: 2,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Circular tan spots with dark borders on leaves, stems, and pods.", hi: "पत्तियों, तनों और फलियों पर गहरे किनारे वाले गोल भूरे धब्बे।" },
      ],
      precautions: [
        { en: "Avoid overhead sprinklers during cool cloudy weather.", hi: "ठंडे व बादल भरे मौसम में ऊपर से फव्वारा सिंचाई से बचें।" },
        { en: "Use disease-free seed and clear debris after harvest.", hi: "रोगमुक्त बीज चुनें और कटाई बाद अवशेष साफ करें।" },
      ],
      sprayNote: {
        en: "If humid rains trigger rapid spotting on pods, consult your local agri officer for approved control.",
        hi: "नमी व बारिश में धब्बे तेजी से बढ़ें तो स्थानीय कृषि अधिकारी से सलाह लें।",
      },
    },
    {
      id: "chickpea-pod-borer",
      name: { en: "Gram Pod Borer", hi: "चना फली छेदक इल्ली" },
      kind: "pest",
      affectedStages: ["flowering", "pod_fill"],
      trigger: {
        minHumidityPct: 55,
        tempMinC: 20,
        tempMaxC: 32,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Circular clean holes eaten into green pods with empty shells.", hi: "हरी फलियों में गोल छेद और अंदर से खोखला दाना।" },
      ],
      precautions: [
        { en: "Use T-shaped bird perches and marigold border rows.", hi: "खेत में टी-आकार के पक्षी अड्डे व मेड़ पर गेंदा लगाएँ।" },
        { en: "Start neem-seed kernel preventive spray on small caterpillars early.", hi: "छोटी इल्लियों पर शुरुआत में नीम आधारित छिड़काव उपयोगी है।" },
      ],
      sprayNote: {
        en: "Verify threshold counts and approved biocontrol (e.g., HaNPV/Bt) with your local KVK.",
        hi: "जैविक नियंत्रण (HaNPV/Bt) व मात्रा की जानकारी के लिए KVK से संपर्क करें।",
      },
    },
  ],
  storage: {
    isPerishable: false,
    harvestSigns: [
      { en: "Leaves turn golden-brown and drop off naturally.", hi: "पत्तियाँ पीली-भूरी होकर झड़ने लगें।" },
      { en: "Dry pods rattle when shaken lightly.", hi: "हिलाने पर सूखी फलियों के भीतर दाने बजें।" },
    ],
    dryingTarget: {
      en: "Sun-dry threshed chana for 2–3 bright days until moisture drops below 10.5%.",
      hi: "भंडारण से पहले 2–3 दिन तेज धूप में सुखाकर नमी 10.5% से नीचे लाएँ।",
    },
    safeMoisturePct: { en: "Below 10.5%", hi: "10.5% से कम" },
    idealTempHumidity: {
      en: "Airtight, cool, dry storage below 25°C and under 55% RH.",
      hi: "एयरटाइट, ठंडा और सूखा स्थान (25°C व 55% नमी से कम)।",
    },
    maxRecommendedMonths: 10,
    methods: [
      {
        name: { en: "Hermetic Triple-Layer Bags (PICS)", hi: "एयरटाइट हर्मेटिक बैग (PICS)" },
        costTier: "medium",
        shelfLife: { en: "9–12 months zero beetle loss", hi: "बिना घुन 9–12 माह" },
        bestFor: { en: "Starves pulse beetles of oxygen naturally without chemicals.", hi: "बिना रसायन ऑक्सीजन रोककर घुन को खत्म करता है।" },
      },
      {
        name: { en: "Sealed Metal Bin + Dried Neem Leaves", hi: "सूखी नीम पत्तियों के साथ बंद डिब्बा" },
        costTier: "low",
        shelfLife: { en: "6–8 months", hi: "6–8 माह" },
        bestFor: { en: "Small lots; keep completely sealed after adding well-cooled grain.", hi: "छोटी मात्रा हेतु दाने ठंडे होने पर कसकर बंद करें।" },
      },
    ],
    spoilageSigns: [
      { en: "Tiny chalky white eggs stuck on seed coats (pulse beetle/bruchid).", hi: "दानों पर सफेद अंडे चिपके दिखना (घुन की शुरुआत)।" },
      { en: "Hollow kernels and powdery dust collecting at sack bottoms.", hi: "बोरे के तले में बारीक पाउडर व खोखले दाने।" },
    ],
  },
  economics: {
    costsPerAcre: {
      seed: 2600,
      manureFertilizer: 2400,
      irrigation: 1100,
      labor: 4800,
      pestCare: 1600,
      harvestTransport: 3200,
    },
    yieldQuintalsPerAcre: { low: 5.5, avg: 7.5, high: 10 },
    baselinePricePerQuintal: 5650,
    priceSourceNote: {
      en: "Indicative Desi Chana MSP | adjust for Kabuli grade or local mandi price.",
      hi: "देसी चना का अनुमानित MSP | काबुली या स्थानीय मंडी दर अनुसार बदलें।",
    },
    monthlyPriceIndex: [1.05, 1.02, 0.94, 0.93, 0.96, 0.99, 1.02, 1.04, 1.06, 1.08, 1.08, 1.06],
    storageCostPerQuintalPerMonth: 35,
    monthlySpoilagePct: 0.5,
  },
});
