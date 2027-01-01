import { CropSchema, type Crop } from "@/lib/schemas";

export const cotton: Crop = CropSchema.parse({
  slug: "cotton",
  name: { en: "Cotton", hi: "कपास" },
  scientificName: "Gossypium hirsutum",
  category: "cash",
  tagline: {
    en: "High-value deep-rooted cash crop built for black cotton soil and warm summers.",
    hi: "काली मिट्टी और गर्म मौसम के लिए उपयुक्त गहरी जड़ वाली नकदी फसल।",
  },
  suitability: {
    seasons: ["kharif"],
    primarySoils: ["black"],
    secondarySoils: ["alluvial", "loamy"],
    waterDemand: "medium",
    preferredDrainage: ["well", "moderate"],
    idealPhRange: [6.0, 8.0],
    idealTempRangeC: [21, 35],
    frostSensitive: true,
    heatSensitiveAboveC: 40,
    durationDays: 165,
    durationRangeLabel: { en: "155–180 days", hi: "155–180 दिन" },
    seedRatePerAcre: { en: "0.9–1.2 kg/acre (hybrid/Bt)", hi: "0.9–1.2 किग्रा/एकड़ (संकर/बीटी)" },
    spacing: { en: "90–120 × 45–60 cm", hi: "90–120 × 45–60 सेमी" },
  },
  stages: [
    {
      id: "sowing",
      name: { en: "Sowing & Emergence", hi: "बुवाई व अंकुरण" },
      startDay: 0,
      endDay: 20,
      summary: {
        en: "Deeply prepare soil and sow on onset of steady monsoon moisture.",
        hi: "गहरी जुताई के बाद मानसून की पर्याप्त नमी पर बुवाई करें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Rely on pre-sowing moisture or onset rain; give light support watering only if top 5 cm dries completely.",
          hi: "वर्षा या पलेवा की नमी पर बोएँ; ऊपरी मिट्टी सूखने पर ही हल्की सिंचाई दें।",
        },
      },
      dos: [
        { en: "Prepare ridges and furrows to improve drainage in heavy black soil.", hi: "काली मिट्टी में जल निकासी के लिए मेड़ और नाली बनाएँ।" },
        { en: "Gap-fill missing hills within 10–12 days to preserve plant stand.", hi: "10–12 दिन में खाली जगहों पर दोबारा बुवाई (गैप फिलिंग) करें।" },
      ],
      donts: [
        { en: "Do not let standing rain sit in furrows | young cotton rots quickly.", hi: "नालियों में बारिश का पानी जमा न रहने दें, पौध गल जाती है।" },
      ],
      nutrients: [
        {
          name: { en: "Well-rotted FYM", hi: "सड़ी गोबर खाद" },
          timing: { en: "Before sowing", hi: "बुवाई से पहले" },
          amountPerAcre: 3.5,
          unit: { en: "tonnes", hi: "टन" },
        },
        {
          name: { en: "DAP (basal)", hi: "डीएपी (आधार)" },
          timing: { en: "At sowing", hi: "बुवाई के समय" },
          amountPerAcre: 45,
          unit: { en: "kg", hi: "किग्रा" },
        },
        {
          name: { en: "MOP (basal)", hi: "पोटाश (आधार)" },
          timing: { en: "At sowing", hi: "बुवाई के समय" },
          amountPerAcre: 25,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "seedling",
      name: { en: "Seedling & Early Growth", hi: "प्रारंभिक बढ़वार" },
      startDay: 21,
      endDay: 45,
      summary: {
        en: "Keep plots weed-free and watch undersides of leaves for whitefly and aphids.",
        hi: "खरपतवार नियंत्रण रखें और पत्तियों की निचली सतह पर सफेद मक्खी जाँचें।",
      },
      irrigation: {
        intervalDays: 14,
        critical: false,
        guidance: {
          en: "Irrigate only during prolonged dry spells (12–15 days without rain).",
          hi: "केवल लंबे सूखे (12–15 दिन बिना बारिश) में हल्की सिंचाई दें।",
        },
      },
      dos: [
        { en: "Inter-cultivate lightly to break crust and conserve soil moisture.", hi: "नमी बचाने व हवा के लिए हल्की गुड़ाई करें।" },
        { en: "Place yellow sticky traps (6–8/acre) to monitor whitefly early.", hi: "सफेद मक्खी की निगरानी हेतु 6–8 पीले चिपचिपे ट्रैप लगाएँ।" },
      ],
      donts: [
        { en: "Do not jump to broad-spectrum sprays early | they kill helpful spiders & ladybirds.", hi: "शुरुआत में ही तेज कीटनाशक न छिड़कें, इससे मित्र कीट मर जाते हैं।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (1st split)", hi: "यूरिया (पहली किस्त)" },
          timing: { en: "Day 30–35", hi: "30–35 दिन पर" },
          amountPerAcre: 30,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "squaring",
      name: { en: "Squaring (Bud Formation)", hi: "कलियाँ बनना (स्क्वेयरिंग)" },
      startDay: 46,
      endDay: 75,
      summary: {
        en: "First flower buds appear | prevent shedding caused by water stress or bollworms.",
        hi: "शुरुआती कलियाँ बनती हैं | नमी की कमी व इल्ली से झड़ने से बचाएँ।",
      },
      irrigation: {
        intervalDays: 12,
        critical: true,
        guidance: {
          en: "Avoid severe dry stress during squaring; light irrigation helps retain buds.",
          hi: "इस चरण में सूखे से बचें; हल्की सिंचाई से कलियाँ सुरक्षित रहती हैं।",
        },
      },
      dos: [
        { en: "Install pink bollworm pheromone traps (4–5/acre) right at squaring.", hi: "गुलाबी सुंडी के लिए 4–5 फेरोमोन ट्रैप अवश्य लगाएँ।" },
        { en: "Check fallen squares for clean exit holes or larvae.", hi: "झड़ी हुई कलियों को खोलकर इल्ली के निशान जाँचें।" },
      ],
      donts: [
        { en: "Do not leave dense weeds competing along the canopy base.", hi: "पौधों की जड़ के पास घने खरपतवार न रहने दें।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (2nd split)", hi: "यूरिया (दूसरी किस्त)" },
          timing: { en: "Day 55–65", hi: "55–65 दिन पर" },
          amountPerAcre: 35,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "flowering",
      name: { en: "Flowering & Boll Set", hi: "फूल व टिंडे बनना" },
      startDay: 76,
      endDay: 112,
      summary: {
        en: "Peak water and potassium demand; protect young green bolls vigorously.",
        hi: "पानी और पोटाश की सबसे अधिक माँग; नए हरे टिंडों की रक्षा करें।",
      },
      irrigation: {
        intervalDays: 10,
        critical: true,
        guidance: {
          en: "Maintain steady moisture in deep soil; skip if monsoon rain exceeds 15 mm.",
          hi: "गहरी मिट्टी में स्थिर नमी रखें; 15 मिमी से अधिक बारिश पर सिंचाई रोकें।",
        },
      },
      dos: [
        { en: "Inspect rosetted flowers daily (classic early pink bollworm sign).", hi: "गुलाब जैसे बंद फूल (गुलाबी सुंडी का शुरुआती संकेत) रोज जाँचें।" },
        { en: "Ensure adequate potash for firm, heavy bolls.", hi: "भारी व मजबूत टिंडों के लिए पर्याप्त पोटाश सुनिश्चित करें।" },
      ],
      donts: [
        { en: "Do not over-apply nitrogen during late flowering | excess leaf growth hides pests.", hi: "फूल के बाद अतिरिक्त यूरिया न डालें; घनी पत्तियों में कीट छिप जाते हैं।" },
      ],
      nutrients: [
        {
          name: { en: "MOP (Potash top-dress)", hi: "पोटाश (टॉप-ड्रेस)" },
          timing: { en: "Day 75–85 if crop load is heavy", hi: "भारी फलन पर 75–85 दिन" },
          amountPerAcre: 20,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "boll_dev",
      name: { en: "Boll Development & Opening", hi: "टिंडा विकास व खिलना" },
      startDay: 113,
      endDay: 145,
      summary: {
        en: "Dry sunlit conditions improve lint whiteness and reduce boll rot.",
        hi: "धूप और सूखा मौसम रुई की सफेदी बढ़ाता है और टिंडा सड़न घटाता है।",
      },
      irrigation: {
        intervalDays: 15,
        critical: false,
        guidance: {
          en: "Taper irrigation gradually as bolls begin cracking open.",
          hi: "टिंडे फटने लगें तो धीरे-धीरे सिंचाई कम करें।",
        },
      },
      dos: [
        { en: "Drain any late unseasonal rain immediately to stop boll rot.", hi: "बेमौसम बारिश होने पर तुरंत पानी निकालें ताकि टिंडे न सड़ें।" },
      ],
      donts: [
        { en: "Do not irrigate heavily once 40% of bolls open.", hi: "40% टिंडे खुलने के बाद भारी सिंचाई न करें।" },
      ],
      nutrients: [],
    },
    {
      id: "picking",
      name: { en: "Picking & Post-Harvest", hi: "चुगाई व कटाई उपरांत" },
      startDay: 146,
      endDay: 180,
      summary: {
        en: "Pick dry, fully opened bolls cleanly in separate grades for higher mandi price.",
        hi: "अच्छी मंडी दर पाने के लिए सूखी व पूरी खिली रुई को साफ व अलग-अलग चुनें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Stop irrigation completely during picking.",
          hi: "चुगाई के समय सिंचाई पूर्णतः बंद रखें।",
        },
      },
      dos: [
        { en: "Pick only after morning dew evaporates completely.", hi: "सुबह की ओस पूरी तरह सूखने के बाद ही चुगाई करें।" },
        { en: "Keep clean first-pick cotton separate from stained/late-pick cotton.", hi: "साफ पहली चुगाई को दागदार/आखिरी चुगाई से अलग रखें।" },
      ],
      donts: [
        { en: "Do not pack seed cotton in damp plastic sacks | lint yellows and loses grade.", hi: "गीली प्लास्टिक बोरियों में कपास न भरें, रुई पीली पड़ जाती है।" },
      ],
      nutrients: [],
    },
  ],
  diseases: [
    {
      id: "cotton-bollworm",
      name: { en: "Pink Bollworm Risk", hi: "गुलाबी सुंडी जोखिम" },
      kind: "pest",
      affectedStages: ["squaring", "flowering", "boll_dev"],
      trigger: {
        minHumidityPct: 65,
        tempMinC: 24,
        tempMaxC: 34,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Petals twisted closed ('rosette flowers').", hi: "फूल की पंखुड़ियाँ आपस में चिपककर बंद (गुलाब जैसा फूल)।" },
        { en: "Stained lint and hollowed seeds inside cracked green bolls.", hi: "हरे टिंडों के भीतर दागदार रुई और खोखले बीज।" },
      ],
      precautions: [
        { en: "Remove and destroy rosette flowers by hand early in season.", hi: "शुरुआती बंद (रोसेट) फूलों को तोड़कर नष्ट करें।" },
        { en: "Monitor pheromone traps twice weekly; act early when catches spike.", hi: "सप्ताह में दो बार फेरोमोन ट्रैप की गिनती करें।" },
        { en: "Do not extend the crop too late | end season timely to break pest cycle.", hi: "फसल को बहुत लंबा न खींचें ताकि कीट चक्र टूटे।" },
      ],
      sprayNote: {
        en: "Use neem-based deterrents early; verify economic threshold and approved options with your local KVK.",
        hi: "शुरुआत में नीम-आधारित रोकथाम करें; रासायनिक उपाय हेतु KVK से पुष्टि करें।",
      },
    },
    {
      id: "cotton-whitefly",
      name: { en: "Whitefly & Leaf Curl Vector", hi: "सफेद मक्खी व पत्ता मरोड़" },
      kind: "viral",
      affectedStages: ["seedling", "squaring", "flowering"],
      trigger: {
        minHumidityPct: 55,
        tempMinC: 28,
        tempMaxC: 38,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Clouds of tiny white insects flying when shaking leaves.", hi: "पौधा हिलाने पर सफेद छोटे कीट उड़ना।" },
        { en: "Upward leaf curling and thickened veins (leaf curl virus).", hi: "पत्तियाँ ऊपर की ओर मुड़ना और नसें मोटी होना।" },
      ],
      precautions: [
        { en: "Use yellow sticky traps and remove weed hosts along field margins.", hi: "पीले चिपचिपे ट्रैप लगाएँ और मेड़ों के खरपतवार हटाएँ।" },
        { en: "Avoid excess nitrogen and unnecessary pyrethroid sprays.", hi: "अधिक यूरिया और अनावश्यक तेज छिड़काव से बचें।" },
      ],
      sprayNote: {
        en: "Early neem-oil spray helps check nymphs; consult an agriculture officer if curling spreads.",
        hi: "नीम तेल से शुरुआत में नियंत्रण होता है; रोग बढ़ने पर कृषि अधिकारी से सलाह लें।",
      },
    },
    {
      id: "cotton-boll-rot",
      name: { en: "Boll Rot (Wet Spell)", hi: "टिंडा सड़न (लगातार नमी)" },
      kind: "fungal",
      affectedStages: ["flowering", "boll_dev"],
      trigger: {
        minHumidityPct: 85,
        tempMinC: 24,
        tempMaxC: 33,
        minRainMmPerDay: 8,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Dark water-soaked lesions softening green bolls near base of canopy.", hi: "निचले टिंडों पर काले गीले धब्बे और सड़न।" },
      ],
      precautions: [
        { en: "Open furrows immediately for rapid rainwater drainage.", hi: "नालियों से बारिश का पानी तुरंत बाहर निकालें।" },
        { en: "Avoid dense overlapping canopy in future seasons.", hi: "अगले सीजन में उचित कतार दूरी रखें ताकि हवा लगे।" },
      ],
      sprayNote: {
        en: "Consult local agri extension staff before any fungicide application during humid rain weeks.",
        hi: "लगातार बारिश में फफूंदनाशक से पहले स्थानीय कृषि विशेषज्ञ की सलाह लें।",
      },
    },
  ],
  storage: {
    isPerishable: false,
    harvestSigns: [
      { en: "Bolls open wide with fluffy, dry white lint pulling free easily.", hi: "टिंडे पूरी तरह खुल जाएँ और सफेद सूखी रुई आसानी से निकले।" },
      { en: "Seeds snap hard rather than crushing wet.", hi: "कपास के बीज दबाने पर सख्त महसूस हों।" },
    ],
    dryingTarget: {
      en: "Spread picked seed cotton on clean cloth sheets for 1–2 dry sunny afternoons before bagging.",
      hi: "भंडारण से पहले साफ कपड़े पर 1–2 दिन की हल्की धूप में अच्छी तरह सुखाएँ।",
    },
    safeMoisturePct: { en: "8–10% (kapas)", hi: "8–10% (कपास)" },
    idealTempHumidity: {
      en: "Dry, dust-free room away from sparks/open lamps and below 60% RH.",
      hi: "सूखा, धूल-रहित व आग/दीपक से सुरक्षित स्थान (60% से कम नमी)।",
    },
    maxRecommendedMonths: 6,
    methods: [
      {
        name: { en: "Clean Cotton Cloth Bags (Borah) on Pallets", hi: "तख्तों पर साफ सूती कपड़े के थैले" },
        costTier: "low",
        shelfLife: { en: "4–6 months", hi: "4–6 माह" },
        bestFor: { en: "Avoids plastic fibre contamination that cuts mandi price.", hi: "प्लास्टिक रेशा मिल जाने से होने वाली भाव कटौती रोकता है।" },
      },
      {
        name: { en: "Loose Clean Heap in Dry Ventilated Room", hi: "सूखे हवादार कमरे में साफ ढेर" },
        costTier: "low",
        shelfLife: { en: "2–4 months", hi: "2–4 माह" },
        bestFor: { en: "Short waiting period when prices soften right after peak arrivals.", hi: "आवक अधिक होने पर कुछ सप्ताह भाव का इंतजार करने हेतु।" },
      },
    ],
    spoilageSigns: [
      { en: "Yellow/grey discoloration or sour smell inside bales/bags.", hi: "रुई का पीला/भूरा पड़ना या खट्टी गंध आना।" },
      { en: "Warm spots inside stored heaps indicating excess moisture.", hi: "ढेर के भीतर गर्मी महसूस होना (अधिक नमी का संकेत)।" },
    ],
  },
  economics: {
    costsPerAcre: {
      seed: 1850,
      manureFertilizer: 5400,
      irrigation: 2800,
      labor: 11500,
      pestCare: 4200,
      harvestTransport: 6800,
    },
    yieldQuintalsPerAcre: { low: 5.5, avg: 8, high: 11 },
    baselinePricePerQuintal: 7121,
    priceSourceNote: {
      en: "Indicative medium-staple kapas MSP | update with your local CCI/mandi rate.",
      hi: "मध्यम रेशा कपास का अनुमानित MSP | स्थानीय CCI/मंडी भाव अनुसार बदलें।",
    },
    monthlyPriceIndex: [1.04, 1.06, 1.08, 1.07, 1.05, 1.04, 1.02, 1.0, 0.96, 0.92, 0.94, 0.99],
    storageCostPerQuintalPerMonth: 55,
    monthlySpoilagePct: 0.6,
  },
});
