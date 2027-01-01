import { CropSchema, type Crop } from "@/lib/schemas";

export const tomato: Crop = CropSchema.parse({
  slug: "tomato",
  name: { en: "Tomato", hi: "टमाटर" },
  scientificName: "Solanum lycopersicum",
  category: "vegetable",
  tagline: {
    en: "High-return year-round vegetable needing close blight watch and quick market planning.",
    hi: "अधिक मुनाफ़े वाली सब्जी | झुलसा रोग की नियमित निगरानी और तेज बिक्री योजना जरूरी।",
  },
  suitability: {
    seasons: ["rabi", "zaid", "kharif"],
    primarySoils: ["loamy", "red"],
    secondarySoils: ["alluvial", "black"],
    waterDemand: "medium",
    preferredDrainage: ["well"],
    idealPhRange: [6.0, 7.0],
    idealTempRangeC: [18, 30],
    frostSensitive: true,
    heatSensitiveAboveC: 35,
    durationDays: 105,
    durationRangeLabel: { en: "90–115 days", hi: "90–115 दिन" },
    seedRatePerAcre: { en: "100–150 g (hybrid nursery)", hi: "100–150 ग्राम (संकर नर्सरी)" },
    spacing: { en: "60–90 × 45 cm on raised beds", hi: "उठी हुई क्यारी में 60–90 × 45 सेमी" },
  },
  stages: [
    {
      id: "transplant",
      name: { en: "Nursery & Transplanting", hi: "नर्सरी व रोपाई" },
      startDay: 0,
      endDay: 18,
      summary: {
        en: "Transplant hardened seedlings onto raised beds during cool late afternoon.",
        hi: "ठंडी शाम में उठी हुई क्यारियों पर मजबूत पौध की रोपाई करें।",
      },
      irrigation: {
        intervalDays: 2,
        critical: true,
        guidance: {
          en: "Give gentle root-zone watering immediately after transplanting and keep evenly damp.",
          hi: "रोपाई के तुरंत बाद जड़ों में हल्का पानी दें और नियमित नमी बनाए रखें।",
        },
      },
      dos: [
        { en: "Use raised beds and mulch to cut soil splash and fungal spread.", hi: "मिट्टी से रोग न फैले इसलिए उठी क्यारी और मल्चिंग उपयोग करें।" },
        { en: "Transplant 25–28 day sturdy seedlings in late afternoon.", hi: "25–28 दिन की मजबूत पौध शाम को रोपें।" },
      ],
      donts: [
        { en: "Do not transplant under scorching midday sun.", hi: "तेज दोपहर की धूप में रोपाई न करें।" },
        { en: "Do not reuse soil from recent tomato/potato/brinjal crops.", hi: "लगातार टमाटर/आलू/बैंगन वाले खेत में न लगाएँ।" },
      ],
      nutrients: [
        {
          name: { en: "Well-rotted FYM / Vermicompost", hi: "सड़ी गोबर खाद / वर्मीकम्पोस्ट" },
          timing: { en: "Bed preparation", hi: "क्यारी तैयारी के समय" },
          amountPerAcre: 6,
          unit: { en: "tonnes", hi: "टन" },
        },
        {
          name: { en: "DAP (basal)", hi: "डीएपी (आधार)" },
          timing: { en: "Before transplanting", hi: "रोपाई से पहले" },
          amountPerAcre: 55,
          unit: { en: "kg", hi: "किग्रा" },
        },
        {
          name: { en: "MOP (basal)", hi: "पोटाश (आधार)" },
          timing: { en: "Before transplanting", hi: "रोपाई से पहले" },
          amountPerAcre: 30,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "vegetative",
      name: { en: "Vegetative & Staking", hi: "बढ़वार व सहारा देना" },
      startDay: 19,
      endDay: 38,
      summary: {
        en: "Stake plants early and remove bottom leaves touching damp soil.",
        hi: "जल्दी सहारा (स्टेकिंग) दें और मिट्टी से छूने वाली निचली पत्तियाँ हटाएँ।",
      },
      irrigation: {
        intervalDays: 4,
        critical: true,
        guidance: {
          en: "Water at the root zone (drip/furrow) in morning | keep foliage dry.",
          hi: "सुबह के समय जड़ों के पास पानी दें ताकि पत्तियाँ सूखी रहें।",
        },
      },
      dos: [
        { en: "Install bamboo/wire stakes before plants lean or touch wet soil.", hi: "पौधों के झुकने से पहले ही बाँस/तार का सहारा लगा दें।" },
        { en: "Keep airflow open between lower stems to lower blight pressure.", hi: "निचली पत्तियाँ छँटाई कर हवा का प्रवाह बनाए रखें।" },
      ],
      donts: [
        { en: "Do not wet leaves in the evening | triggers rapid fungal blight.", hi: "शाम को पत्तियों पर पानी न पड़ने दें, फफूंद तेजी से बढ़ती है।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (1st split)", hi: "यूरिया (पहली किस्त)" },
          timing: { en: "Day 25 after transplant", hi: "रोपाई के 25 दिन बाद" },
          amountPerAcre: 30,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "flowering",
      name: { en: "Flowering", hi: "फूल अवस्था" },
      startDay: 39,
      endDay: 55,
      summary: {
        en: "Consistent moisture keeps flowers setting; high heat (>35°C) causes flower drop.",
        hi: "नियमित नमी फूलों को गिरने से रोकती है; 35°C से ऊपर गर्मी से फूल झड़ सकते हैं।",
      },
      irrigation: {
        intervalDays: 4,
        critical: true,
        guidance: {
          en: "Maintain steady moisture | erratic dry-then-flood cycles trigger blossom-end rot.",
          hi: "नमी एकसमान रखें | कभी सूखा कभी ज्यादा पानी देने से फल सड़ते हैं।" ,
        },
      },
      dos: [
        { en: "Tie growing stems softly to stakes with cotton twine.", hi: "बढ़ते तनों को सूती डोरी से हल्का बाँधें।" },
        { en: "Monitor leaf curl virus vector (whitefly) with yellow sticky traps.", hi: "पीले चिपचिपे ट्रैप से सफेद मक्खी पर नजर रखें।" },
      ],
      donts: [
        { en: "Do not let plants wilt mid-bloom or over-apply urea.", hi: "फूल के समय पौधों को मुरझाने न दें और अधिक यूरिया न डालें।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (2nd split)", hi: "यूरिया (दूसरी किस्त)" },
          timing: { en: "At early flowering (~day 40)", hi: "फूल शुरुआत (~40 दिन)" },
          amountPerAcre: 25,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "fruit_set",
      name: { en: "Fruit Set & Sizing", hi: "फल बनना व आकार बढ़ना" },
      startDay: 56,
      endDay: 78,
      summary: {
        en: "Watch 7-day humidity tightly | Late Blight can wipe out foliage in 48 hours.",
        hi: "7 दिन की नमी पर कड़ी नजर रखें | पछेती झुलसा तेजी से फसल को नुकसान पहुँचा सकता है।",
      },
      irrigation: {
        intervalDays: 4,
        critical: true,
        guidance: {
          en: "Keep evenly moist without over-saturating; uneven watering cracks ripening fruits.",
          hi: "समान हल्की नमी रखें; अनियमित सिंचाई से फल फटने लगते हैं।",
        },
      },
      dos: [
        { en: "Inspect lower & inner leaves after every humid morning or rain.", hi: "हर नम सुबह या बारिश के बाद निचली व भीतरी पत्तियाँ जाँचें।" },
        { en: "Boost potash slightly for firm, glossy, transport-ready fruit.", hi: "मजबूत व चमकदार फलों हेतु पोटाश संतुलित रखें।" },
      ],
      donts: [
        { en: "Do not ignore dark greasy leaf spots during humid weather.", hi: "नम मौसम में काले चिकने पत्ती धब्बों को बिल्कुल न टालें।" },
      ],
      nutrients: [
        {
          name: { en: "MOP (Potash top-dress)", hi: "पोटाश (फल आकार हेतु)" },
          timing: { en: "Day 55–65", hi: "55–65 दिन पर" },
          amountPerAcre: 20,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "harvest",
      name: { en: "Picking & Rapid Dispatch", hi: "तुड़ाई व समय पर बिक्री" },
      startDay: 79,
      endDay: 115,
      summary: {
        en: "Pick at breaker/pink stage for distant mandis; handle gently in ventilated crates.",
        hi: "दूर की मंडी के लिए हल्के लाल (ब्रेकर) रंग में तोड़ें और हवादार क्रेट में रखें।",
      },
      irrigation: {
        intervalDays: 5,
        critical: false,
        guidance: {
          en: "Light, even morning watering sustains later flushes without cracking ripe fruit.",
          hi: "फल फटे बिना अगली तुड़ाई के लिए सुबह हल्की सिंचाई दें।",
        },
      },
      dos: [
        { en: "Harvest early morning while fruit temperature is cool.", hi: "सुबह ठंडे मौसम में तुड़ाई करें ताकि फल ज्यादा दिन ताजा रहें।" },
        { en: "Sort out cracked/bruised fruit immediately so rot doesn't spread in crates.", hi: "कटे या दबे फलों को तुरंत अलग करें ताकि क्रेट में सड़न न फैले।" },
      ],
      donts: [
        { en: "Do not pile ripe tomatoes in deep plastic sacks or direct afternoon sun.", hi: "पके टमाटर गहरे प्लास्टिक बोरों या सीधी धूप में न रखें।" },
      ],
      nutrients: [],
    },
  ],
  diseases: [
    {
      id: "tomato-late-blight",
      name: { en: "Late Blight (High Risk)", hi: "पछेती झुलसा (गंभीर जोखिम)" },
      kind: "fungal",
      affectedStages: ["vegetative", "flowering", "fruit_set", "harvest"],
      trigger: {
        minHumidityPct: 80,
        tempMinC: 14,
        tempMaxC: 24,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Dark water-soaked patches on leaf margins turning black quickly.", hi: "पत्तियों के किनारों पर गहरे गीले धब्बे जो तेजी से काले पड़ें।" },
        { en: "Faint white fuzzy ring underneath infected leaves in early morning.", hi: "सुबह की ओस में पत्ती के नीचे हल्की सफेद फफूंद।" },
        { en: "Firm brown greasy blotches spreading across green fruits.", hi: "हरे फलों पर सख्त भूरे चिकने धब्बे फैलना।" },
      ],
      precautions: [
        { en: "Stop overhead watering immediately; irrigate root zone only in mornings.", hi: "ऊपर से पानी देना तुरंत बंद करें, केवल सुबह जड़ों में पानी दें।" },
        { en: "Prune and bag severely infected lower leaves away from the field.", hi: "गंभीर रूप से प्रभावित निचली पत्तियाँ काटकर खेत से दूर हटाएँ।" },
        { en: "Clear furrows fast if rain falls so roots stay aerated.", hi: "बारिश होने पर नालियाँ तुरंत खोल दें।" },
      ],
      sprayNote: {
        en: "Late blight spreads fast in cool humidity | contact your local KVK or agriculture officer promptly for approved preventive fungicide advice.",
        hi: "पछेती झुलसा बहुत तेजी से फैलता है | प्रमाणित फफूंदनाशक सलाह हेतु तुरंत KVK या कृषि अधिकारी से संपर्क करें।",
      },
    },
    {
      id: "tomato-early-blight",
      name: { en: "Early Blight", hi: "अगेती झुलसा" },
      kind: "fungal",
      affectedStages: ["vegetative", "flowering", "fruit_set", "harvest"],
      trigger: {
        minHumidityPct: 72,
        tempMinC: 24,
        tempMaxC: 31,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Brown target-board concentric ring spots on older lower leaves.", hi: "पुरानी निचली पत्तियों पर गोल छल्लेदार भूरे धब्बे।" },
      ],
      precautions: [
        { en: "Keep lower foliage staked and mulched away from soil splash.", hi: "सहारा व मल्चिंग रखें ताकि मिट्टी पत्तियों पर न उछले।" },
        { en: "Remove yellow spotted bottom leaves to improve air movement.", hi: "पीली धब्बेदार निचली पत्तियाँ हटाकर हवा लगने दें।" },
      ],
      sprayNote: {
        en: "Verify approved preventive options with your local agri extension officer if rings spread upward.",
        hi: "धब्बे ऊपरी पत्तियों तक फैलें तो स्थानीय कृषि अधिकारी से सलाह लें।",
      },
    },
    {
      id: "tomato-leaf-curl",
      name: { en: "Leaf Curl Virus (Whitefly)", hi: "पत्ता मरोड़ वायरस (सफेद मक्खी)" },
      kind: "viral",
      affectedStages: ["transplant", "vegetative", "flowering"],
      trigger: {
        minHumidityPct: 50,
        tempMinC: 26,
        tempMaxC: 37,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Stunted plants with crinkled, upward-cupped yellow-edged leaves.", hi: "बौने पौधे और मुड़ी हुई पीले किनारे वाली पत्तियाँ।" },
      ],
      precautions: [
        { en: "Set up yellow sticky traps (8–10/acre) immediately.", hi: "तुरंत प्रति एकड़ 8–10 पीले चिपचिपे ट्रैप लगाएँ।" },
        { en: "Uproot severely curled young plants early to stop spread.", hi: "शुरुआती संक्रमित पौधों को उखाड़कर हटाएँ ताकि बीमारी न फैले।" },
      ],
      sprayNote: {
        en: "Viruses cannot be cured by spray | focus on controlling whitefly vectors early; consult KVK for safe options.",
        hi: "वायरस का सीधा इलाज नहीं होता | सफेद मक्खी को शुरू से नियंत्रित करें व KVK से सलाह लें।",
      },
    },
  ],
  storage: {
    isPerishable: true,
    harvestSigns: [
      { en: "For distant markets: breaker/turning stage (pink blush at blossom end).", hi: "दूर की मंडी हेतु: फल के निचले हिस्से पर हल्की गुलाबी झलक।" },
      { en: "For local same-day sale: firm, rich red with intact green calyx.", hi: "स्थानीय तुरंत बिक्री हेतु: सख्त, गहरा लाल व हरा डंठल।" },
    ],
    dryingTarget: {
      en: "Do NOT sun-dry | wipe off dew gently and cool harvested crates in deep shade immediately.",
      hi: "धूप में बिल्कुल न रखें | ओस पोंछकर तुरंत ठंडी छाया में क्रेट रखें।",
    },
    safeMoisturePct: { en: "Fresh perishable (~94% water)", hi: "ताजी शीघ्र खराब होने वाली फसल" },
    idealTempHumidity: {
      en: "12–15°C at 85–90% RH for pink/breaker fruit (avoid freezing below 10°C).",
      hi: "हल्के लाल फलों हेतु 12–15°C व 85–90% नमी (10°C से नीचे न रखें)।",
    },
    maxRecommendedMonths: 0.5,
    methods: [
      {
        name: { en: "Ventilated Plastic Crates in Shade", hi: "छाया में हवादार प्लास्टिक क्रेट" },
        costTier: "low",
        shelfLife: { en: "4–7 days (breaker stage)", hi: "4–7 दिन (हल्का लाल)" },
        bestFor: { en: "Everyday mandi dispatch without crushing bottom layers.", hi: "बिना दबे रोजाना मंडी भेजने के लिए सबसे बेहतर।" },
      },
      {
        name: { en: "Zero-Energy Cool Chamber (ZECC)", hi: "जीरो-एनर्जी कूल चैंबर (मिट्टी/ईंट)" },
        costTier: "low",
        shelfLife: { en: "7–12 days (zero electricity)", hi: "7–12 दिन (बिना बिजली)" },
        bestFor: { en: "Low-cost brick & wet-sand cooling chamber to wait out brief gluts.", hi: "कम लागत में कुछ दिन भाव सुधरने का इंतजार करने हेतु।" },
      },
      {
        name: { en: "Cold Storage (12–15°C)", hi: "कोल्ड स्टोरेज (12–15°C)" },
        costTier: "higher",
        shelfLife: { en: "2–3 weeks", hi: "2–3 सप्ताह" },
        bestFor: { en: "Firm breaker-stage lots during extreme harvest gluts.", hi: "अधिक आवक के समय सख्त फलों को सुरक्षित रखने हेतु।" },
      },
    ],
    spoilageSigns: [
      { en: "Soft watery shoulders, cracked skin, or white mould at stem scar.", hi: "मुलायम गीले धब्बे, फटा छिलका या डंठल पर सफेद फफूंद।" },
      { en: "Vinegar/fermented smell rising from stacked crates.", hi: "क्रेट से सिरके जैसी खट्टी गंध आना।" },
    ],
  },
  economics: {
    costsPerAcre: {
      seed: 4200,
      manureFertilizer: 9500,
      irrigation: 4800,
      labor: 18500,
      pestCare: 6800,
      harvestTransport: 11200,
    },
    yieldQuintalsPerAcre: { low: 75, avg: 105, high: 140 },
    baselinePricePerQuintal: 1400,
    priceSourceNote: {
      en: "Highly volatile mandi rate | always enter your current local crate/quintal price.",
      hi: "मंडी भाव तेजी से बदलते हैं | कृपया अपना स्थानीय भाव जरूर दर्ज करें।",
    },
    monthlyPriceIndex: [0.85, 0.82, 0.88, 0.96, 1.05, 1.25, 1.38, 1.28, 1.08, 0.95, 0.88, 0.82],
    storageCostPerQuintalPerMonth: 180,
    monthlySpoilagePct: 18,
  },
});
