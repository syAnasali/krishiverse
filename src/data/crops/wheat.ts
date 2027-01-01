import { CropSchema, type Crop } from "@/lib/schemas";

export const wheat: Crop = CropSchema.parse({
  slug: "wheat",
  name: { en: "Wheat", hi: "गेहूँ" },
  scientificName: "Triticum aestivum",
  category: "cereal",
  tagline: {
    en: "Reliable cool-season staple with predictable irrigation stages and strong MSP demand.",
    hi: "ठंडे मौसम की भरोसेमंद मुख्य फसल | स्पष्ट सिंचाई चरण और मजबूत MSP माँग के साथ।",
  },
  suitability: {
    seasons: ["rabi"],
    primarySoils: ["alluvial", "loamy"],
    secondarySoils: ["clay", "black"],
    waterDemand: "medium",
    preferredDrainage: ["well", "moderate"],
    idealPhRange: [6.0, 7.5],
    idealTempRangeC: [12, 26],
    frostSensitive: false,
    heatSensitiveAboveC: 32,
    durationDays: 125,
    durationRangeLabel: { en: "120–135 days", hi: "120–135 दिन" },
    seedRatePerAcre: { en: "40–45 kg/acre", hi: "40–45 किग्रा/एकड़" },
    spacing: { en: "20–22.5 cm row spacing", hi: "20–22.5 सेमी कतार दूरी" },
  },
  stages: [
    {
      id: "sowing",
      name: { en: "Land Prep & Sowing", hi: "खेत तैयारी व बुवाई" },
      startDay: 0,
      endDay: 20,
      summary: {
        en: "Establish a firm, moist seedbed for even germination before winter deepens.",
        hi: "समान अंकुरण के लिए नमीयुक्त और समतल क्यारी तैयार करें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Sow on pre-sowing moisture (palewa). Wait for Crown Root Initiation at day 21 unless soil cracks dry.",
          hi: "पलेवा की नमी में बुवाई करें। यदि मिट्टी बहुत सूखी न हो तो 21 दिन पर पहली सिंचाई (CRI) करें।",
        },
      },
      dos: [
        { en: "Use certified, treated seed suited to your sowing window.", hi: "समय के अनुसार प्रमाणित व उपचारित बीज उपयोग करें।" },
        { en: "Incorporate well-rotted FYM before final ploughing.", hi: "अंतिम जुताई से पहले सड़ी हुई गोबर खाद मिलाएँ।" },
        { en: "Keep seed depth around 4–5 cm so seedlings emerge evenly.", hi: "समान अंकुरण के लिए बीज 4–5 सेमी गहराई पर बोएँ।" },
      ],
      donts: [
        { en: "Do not delay sowing past late November if heat hits early in March.", hi: "मार्च की गर्मी से बचने के लिए बुवाई नवंबर के अंत से आगे न टालें।" },
        { en: "Do not bury seed deeper than 6 cm; weak emergence follows.", hi: "बीज 6 सेमी से अधिक गहरा न डालें, जमाव कमजोर होता है।" },
      ],
      nutrients: [
        {
          name: { en: "Well-rotted FYM / Compost", hi: "सड़ी गोबर खाद / कम्पोस्ट" },
          timing: { en: "Before final ploughing", hi: "अंतिम जुताई से पहले" },
          amountPerAcre: 3,
          unit: { en: "tonnes", hi: "टन" },
        },
        {
          name: { en: "DAP (basal dose)", hi: "डीएपी (आधार खुराक)" },
          timing: { en: "At sowing", hi: "बुवाई के समय" },
          amountPerAcre: 50,
          unit: { en: "kg", hi: "किग्रा" },
        },
        {
          name: { en: "MOP (Potash)", hi: "पोटाश (एमओपी)" },
          timing: { en: "At sowing", hi: "बुवाई के समय" },
          amountPerAcre: 25,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "cri",
      name: { en: "Crown Root Initiation", hi: "शीर्ष जड़ बनना (CRI)" },
      startDay: 21,
      endDay: 40,
      summary: {
        en: "The single most yield-sensitive irrigation stage for wheat.",
        hi: "गेहूँ में उपज के लिए यह सबसे महत्वपूर्ण सिंचाई अवस्था है।",
      },
      irrigation: {
        intervalDays: 18,
        critical: true,
        guidance: {
          en: "Give a light, even first irrigation around day 21–25; avoid standing water.",
          hi: "21–25 दिन पर हल्की और समान सिंचाई दें; खेत में पानी न भरने दें।",
        },
      },
      dos: [
        { en: "Irrigate on time at day 21–25 even if tops look green.", hi: "पौधे हरे दिखें तब भी 21–25 दिन पर पहली सिंचाई अवश्य दें।" },
        { en: "Remove narrow-leaf and broad-leaf weeds early before tillering.", hi: "कल्ले निकलने से पहले शुरुआती खरपतवार निकाल दें।" },
        { en: "Top-dress nitrogen after irrigation once soil is walkable.", hi: "सिंचाई के बाद पैर जमने पर यूरिया की पहली टॉप-ड्रेसिंग करें।" },
      ],
      donts: [
        { en: "Do not flood deeply; yellowing happens in poorly drained patches.", hi: "गहरा पानी न भरें, जलभराव वाले हिस्सों में पीलापन आ जाता है।" },
        { en: "Do not skip CRI irrigation if water is limited | prioritize it first.", hi: "पानी सीमित हो तो भी CRI सिंचाई न छोड़ें, इसे पहली प्राथमिकता दें।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (1st top-dress)", hi: "यूरिया (पहली किस्त)" },
          timing: { en: "2–3 days after CRI irrigation", hi: "CRI सिंचाई के 2–3 दिन बाद" },
          amountPerAcre: 45,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "tillering",
      name: { en: "Tillering & Jointing", hi: "कल्ले फूटना व गाँठ बनना" },
      startDay: 41,
      endDay: 70,
      summary: {
        en: "Build strong tillers and healthy leaves while checking for yellow rust in cool fog.",
        hi: "मजबूत कल्ले और स्वस्थ पत्तियाँ बढ़ाएँ; ठंडे कोहरे में पीला रतुआ जाँचें।",
      },
      irrigation: {
        intervalDays: 20,
        critical: true,
        guidance: {
          en: "Maintain steady moisture around day 45 and day 65; adjust if winter rain occurs.",
          hi: "45 व 65 दिन के आसपास नमी बनाए रखें; सर्दियों की बारिश होने पर सिंचाई टालें।",
        },
      },
      dos: [
        { en: "Walk field edges weekly to spot yellow stripes (rust) on lower leaves.", hi: "सप्ताह में एक बार मेड़ के पास पीली धारियाँ (रतुआ) जाँचें।" },
        { en: "Complete the final split of nitrogen before jointing ends.", hi: "गाँठ बनने की अवस्था से पहले यूरिया की आखिरी किस्त पूरी करें।" },
        { en: "Keep field bunds weed-free to reduce aphid migration.", hi: "माहू रोकने के लिए मेड़ों को खरपतवार से साफ रखें।" },
      ],
      donts: [
        { en: "Do not apply excess urea; lush soft stems lodge easily in wind.", hi: "अधिक यूरिया न डालें; नरम पौधे हवा में गिर सकते हैं।" },
        { en: "Do not irrigate right before predicted strong winds.", hi: "तेज हवा की संभावना से ठीक पहले सिंचाई न करें।" },
      ],
      nutrients: [
        {
          name: { en: "Urea (final split)", hi: "यूरिया (अंतिम किस्त)" },
          timing: { en: "Around day 45–50 after irrigation", hi: "45–50 दिन पर सिंचाई के बाद" },
          amountPerAcre: 35,
          unit: { en: "kg", hi: "किग्रा" },
        },
      ],
    },
    {
      id: "flowering",
      name: { en: "Booting & Flowering", hi: "बाली बनना व फूल अवस्था" },
      startDay: 71,
      endDay: 92,
      summary: {
        en: "Protect flowers and emerging spikes from moisture stress and aphids.",
        hi: "निकलती बालियों और फूलों को नमी की कमी व माहू से बचाएँ।",
      },
      irrigation: {
        intervalDays: 18,
        critical: true,
        guidance: {
          en: "Keep soil gently moist during flowering; avoid waterlogging.",
          hi: "फूल अवस्था में हल्की नमी जरूरी है; पानी जमा न होने दें।",
        },
      },
      dos: [
        { en: "Inspect ears and flag leaves for aphid colonies and honeydew.", hi: "बालियों व ऊपरी पत्तियों पर माहू की कॉलोनी की जाँच करें।" },
        { en: "Irrigate calmly during cool morning hours to prevent lodging.", hi: "पौधों को गिरने से बचाने के लिए शांत सुबह में सिंचाई करें।" },
      ],
      donts: [
        { en: "Do not apply nitrogen at or after flowering.", hi: "फूल आने के बाद यूरिया बिल्कुल न डालें।" },
        { en: "Do not spray harsh pesticides during midday pollinator activity.", hi: "दोपहर में परागण के समय तेज छिड़काव न करें।" },
      ],
      nutrients: [],
    },
    {
      id: "grain_fill",
      name: { en: "Grain Filling (Milk & Dough)", hi: "दाना भराई (दुग्धावस्था)" },
      startDay: 93,
      endDay: 112,
      summary: {
        en: "Keep plants cool and hydrated if March temperatures spike above 32°C.",
        hi: "यदि तापमान 32°C से ऊपर जाए तो हल्की नमी से फसल को ठंडा रखें।",
      },
      irrigation: {
        intervalDays: 14,
        critical: true,
        guidance: {
          en: "One light irrigation at milk stage prevents shrivelled grains during warm spells.",
          hi: "दुग्धावस्था में हल्की सिंचाई करने से गर्म हवा में दाने सिकुड़ते नहीं हैं।",
        },
      },
      dos: [
        { en: "Monitor forecasts for hot dry winds and schedule light evening/morning watering.", hi: "गर्म शुष्क हवा की चेतावनी हो तो सुबह या शाम हल्की सिंचाई करें।" },
        { en: "Arrange threshing/cleaning tarpaulins before maturity rush.", hi: "कटाई की भीड़ से पहले तिरपाल व बोरे तैयार रखें।" },
      ],
      donts: [
        { en: "Do not give heavy flooding at dough stage | lodging ruins grain quality.", hi: "दाना सख्त होते समय भारी सिंचाई न करें, फसल गिरने से गुणवत्ता घटती है।" },
      ],
      nutrients: [],
    },
    {
      id: "maturity",
      name: { en: "Maturity & Harvest", hi: "पकना व कटाई" },
      startDay: 113,
      endDay: 135,
      summary: {
        en: "Stop irrigation and harvest promptly once grains turn hard and golden.",
        hi: "सिंचाई बंद करें और दाने सख्त व सुनहरे होते ही समय पर कटाई करें।",
      },
      irrigation: {
        intervalDays: 0,
        critical: false,
        guidance: {
          en: "Stop all irrigation 10–15 days before harvest for uniform drying.",
          hi: "समान सुखाई के लिए कटाई से 10–15 दिन पहले सिंचाई बंद कर दें।",
        },
      },
      dos: [
        { en: "Harvest when straw turns golden yellow and grains snap cleanly between teeth.", hi: "डंठल सुनहरा होने और दाना दाँत से साफ टूटने पर कटाई करें।" },
        { en: "Sun-dry harvested grain to below 12% moisture before bagging.", hi: "भंडारण से पहले दाने को धूप में 12% से कम नमी तक सुखाएँ।" },
      ],
      donts: [
        { en: "Do not leave dead-ripe wheat standing too long | shattering loss rises.", hi: "अधिक पकी फसल खेत में न छोड़ें, दाने झड़ने से नुकसान होता है।" },
      ],
      nutrients: [],
    },
  ],
  diseases: [
    {
      id: "wheat-yellow-rust",
      name: { en: "Yellow (Stripe) Rust", hi: "पीला रतुआ रोग" },
      kind: "fungal",
      affectedStages: ["tillering", "flowering", "grain_fill"],
      trigger: {
        minHumidityPct: 75,
        tempMinC: 8,
        tempMaxC: 20,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Yellow powdery stripes arranged along leaf veins that rub off on fingers.", hi: "पत्तियों की नसों के साथ पीली पाउडर जैसी धारियाँ जो उँगली पर लग जाती हैं।" },
        { en: "Starts in cool, shaded patches near field edges or trees.", hi: "अक्सर छायादार हिस्सों और मेड़ों के पास पहले दिखता है।" },
      ],
      precautions: [
        { en: "Scout cool, foggy pockets twice a week immediately.", hi: "ठंडे व कोहरे वाले हिस्सों की सप्ताह में दो बार जाँच करें।" },
        { en: "Avoid excessive nitrogen and dense sowing in humid zones.", hi: "नमी वाले क्षेत्रों में अतिरिक्त यूरिया और घनी बुवाई से बचें।" },
        { en: "Choose rust-resistant certified varieties next season.", hi: "अगले सीजन में रतुआ-रोधी प्रमाणित किस्में चुनें।" },
      ],
      sprayNote: {
        en: "If yellow stripes spread beyond isolated spots, consult your local KVK or agriculture officer for an approved fungicide schedule.",
        hi: "यदि पीली धारियाँ तेजी से फैलें तो प्रमाणित फफूंदनाशक सलाह हेतु अपने नजदीकी KVK या कृषि अधिकारी से संपर्क करें।",
      },
    },
    {
      id: "wheat-aphids",
      name: { en: "Wheat Aphids", hi: "माहू (चेपा) कीट" },
      kind: "pest",
      affectedStages: ["tillering", "flowering", "grain_fill"],
      trigger: {
        minHumidityPct: 60,
        tempMinC: 16,
        tempMaxC: 26,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "Clusters of tiny green-yellow insects on earheads and young stems.", hi: "बालियों और कोमल तनों पर छोटे हरे-पीले कीड़ों के झुंड।" },
        { en: "Sticky honeydew sheen on leaves attracting ladybird beetles.", hi: "पत्तियों पर चिपचिपा पदार्थ; मित्र कीट (लेडीबर्ड) की मौजूदगी भी संकेत है।" },
      ],
      precautions: [
        { en: "Preserve natural predators like ladybird beetles | avoid unnecessary sprays.", hi: "लेडीबर्ड जैसे मित्र कीटों को बचाएँ, अनावश्यक छिड़काव न करें।" },
        { en: "Use gentle neem-based preventive spray around field borders if numbers climb.", hi: "कीट बढ़ने पर मेड़ों के आसपास नीम-आधारित रोकथाम छिड़काव कर सकते हैं।" },
      ],
      sprayNote: {
        en: "Treat only when colonies average high counts per earhead; verify exact recommendation with a licensed agri officer.",
        hi: "केवल गंभीर प्रकोप की स्थिति में ही उपचार करें; सटीक मात्रा हेतु कृषि अधिकारी से सलाह लें।",
      },
    },
    {
      id: "wheat-loose-smut",
      name: { en: "Powdery Mildew", hi: "चूर्णिल आसिता (सफेद पाउडर रोग)" },
      kind: "fungal",
      affectedStages: ["tillering", "flowering"],
      trigger: {
        minHumidityPct: 80,
        tempMinC: 15,
        tempMaxC: 24,
        consecutiveDays: 2,
      },
      symptoms: [
        { en: "White flour-like fungal patches on upper leaf surfaces.", hi: "पत्तियों की ऊपरी सतह पर सफेद आटे जैसे धब्बे।" },
      ],
      precautions: [
        { en: "Improve airflow by avoiding over-irrigation and heavy urea doses.", hi: "अधिक सिंचाई और ज्यादा यूरिया न देकर हवा का बहाव बनाए रखें।" },
        { en: "Clear crop residue after harvest to break fungal carryover.", hi: "कटाई के बाद अवशेष साफ करें ताकि फफूंद अगले साल न फैले।" },
      ],
      sprayNote: {
        en: "Confirm with your local KVK before spraying if lower-to-upper spread continues.",
        hi: "यदि रोग ऊपरी पत्तियों तक फैले तो छिड़काव से पहले KVK से पुष्टि करें।",
      },
    },
  ],
  storage: {
    isPerishable: false,
    harvestSigns: [
      { en: "Stalks and spikes turn golden yellow and droop slightly.", hi: "डंठल व बालियाँ सुनहरी पीली होकर हल्की झुक जाएँ।" },
      { en: "Grain feels hard and snaps cleanly instead of denting under a fingernail.", hi: "नाखून से दबाने पर दाना दबे नहीं, बल्कि कड़ा रहे और साफ टूटे।" },
      { en: "Moisture drops near 12–14% before threshing.", hi: "थ्रेशिंग के समय नमी लगभग 12–14% हो।" },
    ],
    dryingTarget: {
      en: "Spread grain in thin layers on clean tarpaulins for 2–3 sunny days until thoroughly cool and crisp.",
      hi: "साफ तिरपाल पर पतली परत में फैलाकर 2–3 दिन धूप में अच्छी तरह सुखाएँ।",
    },
    safeMoisturePct: { en: "Below 12%", hi: "12% से कम" },
    idealTempHumidity: {
      en: "Cool, dry store under 25°C and below 60% relative humidity.",
      hi: "ठंडा और सूखा स्थान, 25°C से कम तापमान व 60% से कम नमी।",
    },
    maxRecommendedMonths: 9,
    methods: [
      {
        name: { en: "Hermetic Bags (e.g., PICS / SuperGrain)", hi: "एयरटाइट हर्मेटिक बैग (PICS)" },
        costTier: "medium",
        shelfLife: { en: "8–12 months without chemicals", hi: "बिना रसायन 8–12 माह" },
        bestFor: { en: "Blocking weevils and monsoon moisture completely.", hi: "घुन और बरसाती नमी रोकने के लिए सर्वोत्तम।" },
      },
      {
        name: { en: "Elevated Jute Gunny Bags on Wooden Pallets", hi: "लकड़ी के तख्तों पर जूट के बोरे" },
        costTier: "low",
        shelfLife: { en: "4–6 months", hi: "4–6 माह" },
        bestFor: { en: "Keep 15 cm off the floor and 30 cm away from damp walls.", hi: "फर्श से 15 सेमी ऊँचा और दीवार से 30 सेमी दूर रखें।" },
      },
      {
        name: { en: "Metal Grain Drum with Dried Neem Leaves", hi: "सूखी नीम पत्तियों के साथ टिन/मेटल कोठी" },
        costTier: "low",
        shelfLife: { en: "6–9 months (household / small lots)", hi: "6–9 माह (छोटी मात्रा हेतु)" },
        bestFor: { en: "Small farm storage | seal lid tightly after cooling grain.", hi: "दाने ठंडे होने के बाद ढक्कन कसकर बंद करें।" },
      },
    ],
    spoilageSigns: [
      { en: "Musty smell or warm clumps when dipping your hand into a sack.", hi: "बोरे में हाथ डालने पर गर्मी या सीलन की गंध आना।" },
      { en: "Fine dust or tiny holes on kernels (grain weevil/borer).", hi: "दानों में बारीक छेद या भूसा दिखना (घुन का संकेत)।" },
      { en: "Darkened tips or white fungal webbing near bottom sacks.", hi: "निचले बोरों में दाने काले पड़ना या सफेद फफूंद लगना।" },
    ],
  },
  economics: {
    costsPerAcre: {
      seed: 2200,
      manureFertilizer: 4800,
      irrigation: 2400,
      labor: 5800,
      pestCare: 1400,
      harvestTransport: 4200,
    },
    yieldQuintalsPerAcre: { low: 14, avg: 18, high: 22 },
    baselinePricePerQuintal: 2425,
    priceSourceNote: {
      en: "Indicative MSP/mandi baseline | edit to match your local mandi rate.",
      hi: "अनुमानित MSP/मंडी भाव | अपनी नजदीकी मंडी दर के अनुसार बदलें।",
    },
    // Jan..Dec seasonal relative price index (April-May harvest dip, Oct-Jan firmer)
    monthlyPriceIndex: [1.07, 1.05, 1.01, 0.94, 0.95, 0.98, 1.01, 1.03, 1.05, 1.07, 1.09, 1.08],
    storageCostPerQuintalPerMonth: 28,
    monthlySpoilagePct: 0.4,
  },
});
