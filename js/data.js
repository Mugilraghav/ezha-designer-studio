/* ==========================================================================
   Ezha Designer Studio — Karur Bridal Blouse & Couture Lookbook Data
   ========================================================================== */

window.EZHA_CONFIG = {
  phoneDisplay: "+91 98400 72108",
  phoneHref: "tel:+919840072108",
  whatsappNumber: "919840072108",
  email: "atelier@ezhadesignerstudio.com",

  festiveBanner: {
    enabled: true,
    badge: {
      en: "Margazhi & Pongal Bridal Bookings Open",
      ta: "மார்கழி & பொங்கல் மணப்பெண் முன்பதிவுகள் ஆரம்பம்"
    },
    text: {
      en: "Reserve your custom Kanchipuram silk, Aari embroidery and exclusive bridal blouse design slots at least 4 weeks in advance.",
      ta: "உங்கள் காஞ்சிபுரம் பட்டு, ஆரி எம்பிராய்டரி மற்றும் பிரத்யேக மணப்பெண் பிளவுஸ் முன்பதிவுகளை குறைந்தது 4 வாரங்களுக்கு முன் உறுதி செய்யுங்கள்."
    },
    ctaText: {
      en: "Explore Festive Collection",
      ta: "பண்டிகை தொகுப்பைப் பார்க்க"
    },
    ctaCategory: "Festive"
  }
};

window.EZHA_CATEGORIES = [
  { id: "all", key: "cat.all", icon: "❖" },
  { id: "Bridal", key: "cat.bridal", icon: "♛" },
  { id: "Custom Designs", key: "cat.customDesigns", icon: "✎" },
  { id: "Silk Sarees", key: "cat.silkSarees", icon: "◈" },
  { id: "Festive", key: "cat.festive", icon: "✺" },
  { id: "Lehengas", key: "cat.lehengas", icon: "❋" },
  { id: "Kids' Wear", key: "cat.kidsWear", icon: "✿" },
  { id: "Casual", key: "cat.casual", icon: "❧" }
];

window.EZHA_COLOR_OPTIONS = [
  { id: "all", label: { en: "All", ta: "அனைத்தும்" }, hex: null },
  { id: "Kumkum Maroon", label: { en: "Kumkum Maroon", ta: "குங்கும மெரூன்" }, hex: "#7B1E2B" },
  { id: "Antique Gold", label: { en: "Antique Gold", ta: "பழமையான தங்கம்" }, hex: "#C9A24B" },
  { id: "Peacock Teal", label: { en: "Peacock Teal", ta: "மயில் நீலம்" }, hex: "#0F6B6B" },
  { id: "Marigold", label: { en: "Marigold", ta: "சாமந்தி மஞ்சள்" }, hex: "#F2A516" },
  { id: "Ivory Cream", label: { en: "Ivory Cream", ta: "தந்த நிறம்" }, hex: "#EFE4CE" }
];

window.EZHA_HERO_SLIDES = [
  {
    dressId: "ezh-01",
    image: "assets/images/hero-bridal.jpg",
    kicker: { en: "Featured Bridal Set", ta: "சிறப்பு மணப்பெண் ஆடை" },
    title: { en: "Kaveri Kumkum Kanchipuram", ta: "காவேரி குங்கும காஞ்சிபுரம்" },
    meta: { en: "Pure Silk • Custom Aari Blouse", ta: "சுத்தமான பட்டு • பிரத்யேக ஆரி பிளவுஸ்" }
  },
  {
    dressId: "ezh-ry-01",
    image: "assets/images/royal-gold-coin-blouse.jpg",
    kicker: { en: "Royal Luxury Collection", ta: "ராயல் லக்ஸரி தொகுப்பு" },
    title: { en: "Rajalakshmi 22K Gold Coin Blouse", ta: "ராஜலட்சுமி 22K தங்க நாணய பிளவுஸ்" },
    meta: { en: "Real 22K Gold Coins • Kanchipuram Silk", ta: "அசல் 22K தங்க நாணயங்கள் • காஞ்சிபுரம் பட்டு" }
  },
  {
    dressId: "ezh-03",
    image: "assets/images/dress-peacock-silk.jpg",
    kicker: { en: "Plain Saree + Aari + Blouse", ta: "பிளைன் புடவை + ஆரி + பிளவுஸ்" },
    title: { en: "Mayil Peacock Silk & Blouse", ta: "மயில் நீலப் பட்டு & பிளவுஸ்" },
    meta: { en: "Handloom Silk • Contrast Custom Blouse", ta: "கைத்தறி பட்டு • பிரத்யேக பிளவுஸ்" }
  }
];

/* Shared helper pairings for Multi-Angle & Saree Matching Detail Modal */
const SHARED_COLOR_PAIRINGS = [
  {
    colorName: "Bridal Maroon",
    hex: "#7B1E2B",
    sareeMatch: "Maroon + Pure Gold Zari Kanchipuram Saree",
    src: "assets/images/blouse-color-maroon.jpg",
    sareeImg: "assets/images/hero-bridal.jpg"
  },
  {
    colorName: "Royal Blue",
    hex: "#1B3F8B",
    sareeMatch: "Royal Blue + Ivory or Gold Temple Border Saree",
    src: "assets/images/blouse-color-royal-blue.jpg",
    sareeImg: "assets/images/dress-ivory-organza.jpg"
  },
  {
    colorName: "Emerald Green",
    hex: "#0E5E42",
    sareeMatch: "Emerald Green + Kumkum Red Kanchipuram Saree",
    src: "assets/images/blouse-color-emerald.jpg",
    sareeImg: "assets/images/stage-plain-saree.jpg"
  },
  {
    colorName: "Royal Purple",
    hex: "#531B6B",
    sareeMatch: "Royal Purple + Champagne Gold Silk Saree",
    src: "assets/images/blouse-color-purple.jpg",
    sareeImg: "assets/images/royal-kanchipuram-ensemble.jpg"
  },
  {
    colorName: "Mustard Gold",
    hex: "#B87D14",
    sareeMatch: "Mustard Gold + Peacock Teal Silk Saree",
    src: "assets/images/blouse-color-mustard-gold.jpg",
    sareeImg: "assets/images/dress-peacock-silk.jpg"
  }
];

/* ==================== THE ROYAL LUXURY COLLECTION ==================== */
window.EZHA_ROYAL_COLLECTION = [
  {
    id: "ezh-ry-01",
    code: "EZH-ROYAL-01",
    category: "Bridal",
    fabric: "Kanchipuram Silk",
    occasion: "Wedding / Muhurtham",
    color: "Kumkum Maroon",
    usesRealGoldCoins: true,
    goldBadge: {
      en: "★ Genuine 22K Hallmarked Gold Coins Used",
      ta: "★ அசல் 22K ஹால்மார்க் தங்க நாணயங்கள்"
    },
    goldSpec: {
      en: "Made with genuine hallmarked 22K gold Lakshmi coins hand-stitched along the neckline and sleeve border (weight receipt included).",
      ta: "கழுத்து மற்றும் கை ஓரங்களில் அசல் 22K ஹால்மார்க் தங்க லட்சுமி நாணயங்கள் இணைக்கப்பட்டுள்ளன."
    },
    name: {
      en: "Rajalakshmi 22K Gold Coin Bridal Creation",
      ta: "ராஜலட்சுமி 22K தங்க நாணய மணப்பெண் படைப்பு"
    },
    shortDesc: {
      en: "Collectible dark maroon Kanchipuram silk blouse with real 22K gold Lakshmi coins, temple Aari work, and matching silk drape.",
      ta: "அசல் 22K தங்க லட்சுமி நாணயங்கள் மற்றும் கோவில் ஆரி வேலைப்பாடு கொண்ட உயர்தர மணப்பெண் பிளவுஸ்."
    },
    workType: {
      en: "Genuine 22K Gold Coins + Temple Aari + Pure Gold Zari",
      ta: "அசல் 22K தங்க நாணயங்கள் + கோவில் ஆரி + தங்க ஜரிகை"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL"],
    customization: {
      en: "Choose gold coin count, neckline style, sleeve length, and matching pure Kanchipuram saree.",
      ta: "தங்க நாணய எண்ணிக்கை, கழுத்து வடிவமைப்பு மற்றும் பொருத்தமான காஞ்சிபுரம் புடவை."
    },
    timeline: { en: "5 – 6 Weeks", ta: "5 – 6 வாரங்கள்" },
    images: [
      { src: "assets/images/royal-gold-coin-blouse.jpg", label: "Front & Sleeve View", alt: "Rajalakshmi 22K Gold Coin bridal blouse front and sleeve view" },
      { src: "assets/images/dress-custom-blouse.jpg", label: "Gold Coin & Aari Close-Up", alt: "Macro close-up of stitched Lakshmi gold coins and Aari flowers" },
      { src: "assets/images/stage-aari-embroidery.jpg", label: "Khatla Handwork Frame", alt: "Artisan stitching Aari gold work on maroon silk" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-ry-02",
    code: "EZH-ROYAL-02",
    category: "Bridal",
    fabric: "Kanchipuram Silk & Raymond Couture Tailoring",
    occasion: "Wedding / Muhurtham",
    color: "Antique Gold",
    usesRealGoldCoins: false,
    goldBadge: {
      en: "✦ Pure Tested Gold Zari & Kanchipuram Silk (No Gold Coins)",
      ta: "✦ சுத்தமான தங்க ஜரிகை & காஞ்சிபுரம் பட்டு"
    },
    goldSpec: {
      en: "Crafted with pure tested gold zari and silk threads (this design does not use gold coins; gold coins can be added on custom request).",
      ta: "சுத்தமான தங்க ஜரிகை மற்றும் பட்டு நூல் வேலைப்பாடு (தங்க நாணயங்கள் விருப்பத்திற்கேற்ப சேர்க்கலாம்)."
    },
    name: {
      en: "Maharani Champagne Zari & Tailored Ensemble",
      ta: "மகாராணி சாம்பேன் ஜரிகை & பிரத்யேக ஆடை"
    },
    shortDesc: {
      en: "Champagne-gold and wine Kanchipuram silk saree paired with a finely structured Raymond-lined bridal blouse and hand Aari sleeves.",
      ta: "சாம்பேன் தங்க காஞ்சிபுரம் பட்டும் நேர்த்தியான தையல் கொண்ட ஆரி மணப்பெண் பிளவுஸும் இணைந்த ஆடை."
    },
    workType: {
      en: "Pure Gold Zari + Hand Aari + Custom Couture Tailoring",
      ta: "சுத்தமான தங்க ஜரிகை + கை ஆரி + பிரத்யேக தையல்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL", "2XL"],
    customization: {
      en: "Custom shoulder fit, antique gold or deep wine border tones, and matching bridal veil.",
      ta: "தோள்பட்டை தையல், பார்டர் நிறம் மற்றும் முக்காடு மாற்றங்கள்."
    },
    timeline: { en: "4 – 5 Weeks", ta: "4 – 5 வாரங்கள்" },
    images: [
      { src: "assets/images/royal-kanchipuram-ensemble.jpg", label: "Full Bridal Look", alt: "Maharani Champagne Zari Kanchipuram bridal ensemble" },
      { src: "assets/images/hero-bridal.jpg", label: "Saree Drape Angle", alt: "Kanchipuram silk saree drape view" },
      { src: "assets/images/stage-plain-saree.jpg", label: "Silk Texture Detail", alt: "Plain wine maroon Kanchipuram silk sheen" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-ry-03",
    code: "EZH-ROYAL-03",
    category: "Lehengas",
    fabric: "Raw Silk & Raymond Ceremonial Structure",
    occasion: "Reception / Sangeet",
    color: "Kumkum Maroon",
    usesRealGoldCoins: false,
    goldBadge: {
      en: "✦ Fine Zardozi & Antique Gold-Thread Handwork",
      ta: "✦ ஜர்தோசி & தங்க நூல் கைவேலைப்பாடு"
    },
    goldSpec: {
      en: "Detailed with antique zardozi, dabka, and silk threads (does not contain gold coins).",
      ta: "பழமையான ஜர்தோசி, தப்கா மற்றும் பட்டு நூல் கைவேலைப்பாடு."
    },
    name: {
      en: "Padmavathi Royal Zardozi Reception Set",
      ta: "பத்மாவதி ராயல் ஜர்தோசி வரவேற்பு ஆடை"
    },
    shortDesc: {
      en: "Reception lehenga and custom zardozi bridal blouse crafted with rich maroon silk and clean Raymond inner tailoring.",
      ta: "நுட்பமான ஜர்தோசி பிளவுஸுடன் ரேமண்ட் உள் தையல் கொண்ட அரச வரவேற்பு லெஹங்கா."
    },
    workType: {
      en: "Hand Zardozi + Antique Dabka + Tailored Choli",
      ta: "கை ஜர்தோசி + தப்கா + பிரத்யேக சோளி தையல்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL"],
    customization: {
      en: "Neckline style, sleeve length, skirt flare, and champagne-gold dupatta border.",
      ta: "கழுத்து வடிவம், கை நீளம் மற்றும் சாம்பேன் துப்பட்டா பார்டர்."
    },
    timeline: { en: "5 – 6 Weeks", ta: "5 – 6 வாரங்கள்" },
    images: [
      { src: "assets/images/hero-lehenga.jpg", label: "Full Reception View", alt: "Padmavathi Royal Zardozi bridal lehenga" },
      { src: "assets/images/stage-aari-embroidery.jpg", label: "Embroidery Frame", alt: "Hand Aari and zardozi work in progress" },
      { src: "assets/images/royal-gold-coin-blouse.jpg", label: "Blouse Craft Reference", alt: "Tailored bridal blouse craftsmanship" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  }
];

/* ==================== MULTI-COLOUR BLOUSE COLLECTION ==================== */
window.EZHA_MULTICOLOR_BLOUSE = {
  code: "EZH-MC-01",
  designName: {
    en: "Thamarai Floral & Kasu Bridal Blouse",
    ta: "தாமரை மலர் & காசு மணப்பெண் பிளவுஸ்"
  },
  variants: [
    {
      id: "maroon",
      name: { en: "Bridal Maroon", ta: "மணப்பெண் மெரூன்" },
      hex: "#7B1E2B",
      image: "assets/images/blouse-color-maroon.jpg",
      pairingTip: {
        en: "Classic match for gold and kumkum-red wedding sarees.",
        ta: "தங்க மற்றும் குங்குமப் பட்டுப் புடவைகளுக்குப் பொருத்தமான நிறம்."
      }
    },
    {
      id: "royal-blue",
      name: { en: "Royal Blue", ta: "ராயல் நீலம்" },
      hex: "#1B3F8B",
      image: "assets/images/blouse-color-royal-blue.jpg",
      pairingTip: {
        en: "Rich contrast for mustard, ivory, and reception silk sarees.",
        ta: "மஞ்சள், தந்த நிறம் மற்றும் வரவேற்பு புடவைகளுக்கு எடுப்பான நிறம்."
      }
    },
    {
      id: "emerald",
      name: { en: "Emerald Green", ta: "மரகதப் பச்சை" },
      hex: "#0E5E42",
      image: "assets/images/blouse-color-emerald.jpg",
      pairingTip: {
        en: "Fresh festive match for red, pink, and gold silk sarees.",
        ta: "சிவப்பு, இளஞ்சிவப்பு மற்றும் தங்க ஜரிகை புடவைகளுக்குச் சிறந்த நிறம்."
      }
    },
    {
      id: "purple",
      name: { en: "Royal Purple", ta: "அரச ஊதா" },
      hex: "#531B6B",
      image: "assets/images/blouse-color-purple.jpg",
      pairingTip: {
        en: "Evening reception shade that highlights antique gold embroidery.",
        ta: "மாலை நேர வரவேற்பு விழாக்களுக்கு அழகிய நிறம்."
      }
    },
    {
      id: "mustard-gold",
      name: { en: "Mustard Gold", ta: "கடுகு தங்கம்" },
      hex: "#B87D14",
      image: "assets/images/blouse-color-mustard-gold.jpg",
      pairingTip: {
        en: "Bright daytime colour for Haldi, Nalangu, and Pongal.",
        ta: "நலங்கு, ஹல்தி மற்றும் பொங்கல் விழாக்களுக்குப் பிரகாசமான நிறம்."
      }
    }
  ]
};

/* ==================== SIGNATURE LOOKBOOK CATALOG ==================== */
window.EZHA_DRESSES = [
  {
    id: "ezh-01",
    code: "EZH-BR-101",
    category: "Bridal",
    name: { en: "Kaveri Plain Saree + Custom Aari Blouse", ta: "காவேரி பிளைன் பட்டு + ஆரி பிளவுஸ்" },
    fabric: "Kanchipuram Silk",
    occasion: "Wedding / Muhurtham",
    color: "Kumkum Maroon",
    shortDesc: {
      en: "Plain maroon Kanchipuram saree upgraded with custom Aari borders and a tailored bridal blouse.",
      ta: "பிளைன் காஞ்சிபுரம் பட்டுப் புடவையில் ஆரி வேலைப்பாடும் பிரத்யேக பிளவுஸும் இணைந்த ஆடை."
    },
    workType: {
      en: "Plain Saree + Aari Design Touch + Custom Bridal Blouse",
      ta: "பிளைன் புடவை + ஆரி வேலைப்பாடு + பிரத்யேக பிளவுஸ்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL", "2XL"],
    customization: {
      en: "Custom neckline, elbow sleeves, Aari saree border, and choice of colour.",
      ta: "கழுத்து வடிவம், கை நீளம் மற்றும் விருப்ப நிற மாற்றங்கள்."
    },
    timeline: { en: "3 – 4 Weeks", ta: "3 – 4 வாரங்கள்" },
    images: [
      { src: "assets/images/hero-bridal.jpg", label: "Full Saree & Blouse", alt: "Kaveri bridal silk saree full look" },
      { src: "assets/images/stage-plain-saree.jpg", label: "Plain Silk Base", alt: "Plain Kanchipuram silk saree base" },
      { src: "assets/images/dress-custom-blouse.jpg", label: "Blouse Embroidery Detail", alt: "Close-up of maroon Aari bridal blouse" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-07",
    code: "EZH-CD-701",
    category: "Custom Designs",
    name: { en: "Thamarai Custom Bridal Aari Blouse", ta: "தாமரை பிரத்யேக மணப்பெண் ஆரி பிளவுஸ்" },
    fabric: "Raw Silk & Kanchipuram Silk",
    occasion: "Wedding / Muhurtham",
    color: "Antique Gold",
    shortDesc: {
      en: "Tailored bridal blouse with floral Aari work and pearls — available in 5 custom shades.",
      ta: "மலர் ஆரி வேலைப்பாடு மற்றும் முத்துக்கள் கொண்ட 5 நிறங்களில் கிடைக்கும் பிரத்யேக பிளவுஸ்."
    },
    workType: {
      en: "Hand Aari + Pearls + Custom Tailoring",
      ta: "கை ஆரி + முத்து + பிரத்யேக தையல்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL", "2XL"],
    customization: {
      en: "Available in Maroon, Royal Blue, Emerald, Purple, Mustard Gold, or matched to your saree.",
      ta: "மெரூன், நீலம், பச்சை, ஊதா, கடுகு மஞ்சள் அல்லது உங்கள் புடவை நிறத்தில்."
    },
    timeline: { en: "2 – 3 Weeks", ta: "2 – 3 வாரங்கள்" },
    images: [
      { src: "assets/images/dress-custom-blouse.jpg", label: "Embroidery Angle", alt: "Thamarai bridal blouse close-up" },
      { src: "assets/images/royal-gold-coin-blouse.jpg", label: "Mannequin Sleeve Angle", alt: "Full sleeve and neckline view on dress form" },
      { src: "assets/images/stage-aari-embroidery.jpg", label: "Handwork Frame", alt: "Artisan working on Aari embroidery frame" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-03",
    code: "EZH-SK-308",
    category: "Silk Sarees",
    name: { en: "Mayil Peacock Silk + Contrast Blouse", ta: "மயில் நீலப் பட்டு + கான்ட்ராஸ்ட் பிளவுஸ்" },
    fabric: "Kanchipuram Silk",
    occasion: "Engagement / Nichayathartham",
    color: "Peacock Teal",
    shortDesc: {
      en: "Peacock-teal Kanchipuram silk saree with gold temple borders and a custom Aari contrast blouse.",
      ta: "கோவில் பார்டர் மயில் நீலப் பட்டுப் புடவையும் பிரத்யேக ஆரி பிளவுஸும்."
    },
    workType: {
      en: "Korvai Silk + Custom Aari Blouse",
      ta: "கோர்வை பட்டு + பிரத்யேக ஆரி பிளவுஸ்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL", "2XL"],
    customization: {
      en: "Contrast maroon or teal Aari blouse, silk tassels, and custom sleeve embroidery.",
      ta: "மெரூன் அல்லது அதே நிற ஆரி பிளவுஸ், குஞ்சலம் மற்றும் கை வேலைப்பாடு."
    },
    timeline: { en: "2 – 3 Weeks", ta: "2 – 3 வாரங்கள்" },
    images: [
      { src: "assets/images/dress-peacock-silk.jpg", label: "Full Saree Drape", alt: "Mayil Peacock Silk saree look" },
      { src: "assets/images/stage-aari-embroidery.jpg", label: "Aari Border Work", alt: "Custom Aari border stitching" },
      { src: "assets/images/blouse-color-mustard-gold.jpg", label: "Contrast Blouse Option", alt: "Mustard gold contrast blouse option" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-02",
    code: "EZH-LH-204",
    category: "Lehengas",
    name: { en: "Meenakshi Zardozi Lehenga & Blouse", ta: "மீனாட்சி ஜர்தோசி லெஹங்கா & பிளவுஸ்" },
    fabric: "Raw Silk & Velvet",
    occasion: "Reception / Sangeet",
    color: "Kumkum Maroon",
    shortDesc: {
      en: "Deep maroon bridal lehenga paired with a hand-worked zardozi blouse and sheer gold dupatta.",
      ta: "ஜர்தோசி பிளவுஸுடன் கூடிய அரச மெரூன் வரவேற்பு லெஹங்கா."
    },
    workType: {
      en: "Hand Zardozi + Custom Tailored Blouse",
      ta: "கை ஜர்தோசி + பிரத்யேக பிளவுஸ் தையல்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL"],
    customization: {
      en: "Custom skirt length, blouse back pattern, and double bridal dupatta option.",
      ta: "உயரம், பிளவுஸ் பின் வடிவமைப்பு மற்றும் இரட்டை துப்பட்டா வசதி."
    },
    timeline: { en: "4 – 6 Weeks", ta: "4 – 6 வாரங்கள்" },
    images: [
      { src: "assets/images/hero-lehenga.jpg", label: "Full Lehenga Look", alt: "Meenakshi Zardozi Bridal Lehenga" },
      { src: "assets/images/dress-custom-blouse.jpg", label: "Blouse Detail", alt: "Zardozi and Aari blouse work" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-04",
    code: "EZH-FS-412",
    category: "Festive",
    name: { en: "Surya Marigold Festive Anarkali", ta: "சூர்யா சாமந்தி பண்டிகை அனார்கலி" },
    fabric: "Chanderi Silk",
    occasion: "Festive (Diwali / Pongal)",
    color: "Marigold",
    shortDesc: {
      en: "Bright marigold Chanderi festive suit with soft gold borders, ideal for Pongal and Diwali.",
      ta: "பொங்கல் மற்றும் தீபாவளி விழாக்களுக்கான சாமந்தி மஞ்சள் சந்தேரி ஆடை."
    },
    workType: {
      en: "Gota Patti + Zari Piping + Custom Tailoring",
      ta: "கோட்டா பட்டி + ஜரிகை + தனித்துவத் தையல்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL", "2XL"],
    customization: {
      en: "Sleeve length, churidar or palazzo bottom, and custom shade dyeing.",
      ta: "கை நீளம், சுடிதார் அல்லது பலாஸோ மற்றும் நிற மாற்றம்."
    },
    timeline: { en: "2 Weeks", ta: "2 வாரங்கள்" },
    images: [
      { src: "assets/images/dress-marigold-festive.jpg", label: "Full Outfit", alt: "Surya Marigold Chanderi festive suit" },
      { src: "assets/images/blouse-color-mustard-gold.jpg", label: "Gold Embroidery Match", alt: "Matching gold embroidery detail" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-05",
    code: "EZH-KD-502",
    category: "Kids' Wear",
    name: { en: "Chinni Pattu Pavadai Sattai", ta: "சின்னி பட்டுப் பாவாடை சட்டை" },
    fabric: "Kanchipuram Silk",
    occasion: "Naming / Cradle Ceremony",
    color: "Marigold",
    shortDesc: {
      en: "Soft pure silk pattu pavadai with breathable cotton lining and cute puff-sleeve sattai.",
      ta: "குழந்தைகளுக்கு இதமான காட்டன் உள் துணியுடன் கூடிய பட்டுப் பாவாடை சட்டை."
    },
    workType: {
      en: "Temple Zari + Custom Sattai Neckline",
      ta: "கோவில் ஜரிகை + ஆரி சட்டை"
    },
    sizes: ["6M – 1Y", "1 – 2Y", "3 – 5Y", "6 – 8Y", "9 – 12Y", "Custom Tailored"],
    customization: {
      en: "Mother-daughter matching blouse & saree set, puff sleeves, and soft drawstring waist.",
      ta: "அம்மா-மகள் ஒரே மாதிரி ஆடை மற்றும் பஃப் கை வடிவமைப்பு."
    },
    timeline: { en: "10 – 14 Days", ta: "10 – 14 நாட்கள்" },
    images: [
      { src: "assets/images/dress-kids-pavadai.jpg", label: "Front View", alt: "Chinni Pattu Pavadai Sattai kids wear" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-06",
    code: "EZH-CS-607",
    category: "Casual",
    name: { en: "Nila Ivory Plain Organza + Aari Blouse", ta: "நிலா தந்த நிற ஆர்கன்ஸா + ஆரி பிளவுஸ்" },
    fabric: "Organza & Chanderi",
    occasion: "Intimate / Casual Celebration",
    color: "Ivory Cream",
    shortDesc: {
      en: "Light plain ivory organza saree finished with delicate floral Aari work and a custom blouse.",
      ta: "மென்மையான மலர் ஆரி வேலைப்பாடும் பிரத்யேக பிளவுஸும் கொண்ட தந்த நிற ஆர்கன்ஸா புடவை."
    },
    workType: {
      en: "Plain Organza + Floral Aari + Tailored Blouse",
      ta: "பிளைன் ஆர்கன்ஸா + மலர் ஆரி + பிரத்யேக பிளவுஸ்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL"],
    customization: {
      en: "Boat-neck, sleeveless, or elbow-sleeve blouse stitched to order.",
      ta: "போட் நெக் அல்லது ஸ்லீவ்லெஸ் பிளவுஸ் விருப்பத் தையல்."
    },
    timeline: { en: "2 Weeks", ta: "2 வாரங்கள்" },
    images: [
      { src: "assets/images/dress-ivory-organza.jpg", label: "Full Drape", alt: "Nila Ivory Organza Saree" },
      { src: "assets/images/blouse-color-royal-blue.jpg", label: "Contrast Blouse Idea", alt: "Royal blue contrast blouse pairing" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  },
  {
    id: "ezh-08",
    code: "EZH-FS-420",
    category: "Festive",
    name: { en: "Valli Temple-Border Half Saree", ta: "வள்ளி கோவில் பார்டர் தாவணி" },
    fabric: "Kanchipuram Silk",
    occasion: "Festive (Diwali / Pongal)",
    color: "Peacock Teal",
    shortDesc: {
      en: "Festive silk half-saree with peacock-teal pleats, gold davani, and a custom Aari blouse.",
      ta: "மயில் நீலப் பாவாடையும் தங்கத் தாவணியும் இணைந்த பண்டிகை ஆடை."
    },
    workType: {
      en: "Temple Zari + Custom Aari Blouse",
      ta: "கோவில் ஜரிகை + ஆரி பிளவுஸ்"
    },
    sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL"],
    customization: {
      en: "Custom skirt waist, tie-back blouse, and matching potli bag.",
      ta: "இடுப்பு அளவு, பிளவுஸ் பின் கட்டு & பொருத்தமான பொட்லி பை."
    },
    timeline: { en: "3 Weeks", ta: "3 வாரங்கள்" },
    images: [
      { src: "assets/images/dress-peacock-silk.jpg", label: "Silk Drape", alt: "Valli Temple-Border Half Saree" },
      { src: "assets/images/dress-marigold-festive.jpg", label: "Festive Pairing", alt: "Festive marigold styling" }
    ],
    colorPairings: SHARED_COLOR_PAIRINGS
  }
];

window.EZHA_GALLERY = [
  {
    id: "gal-1",
    group: "finished",
    tag: { en: "Royal Luxury", ta: "ராயல் லக்ஸரி" },
    caption: { en: "22K Gold Coin & Temple Aari Bridal Blouse", ta: "22K தங்க நாணயம் & கோவில் ஆரி பிளவுஸ்" },
    image: "assets/images/royal-gold-coin-blouse.jpg"
  },
  {
    id: "gal-2",
    group: "bts",
    tag: { en: "Karur Workroom", ta: "கரூர் ஸ்டுடியோ" },
    caption: { en: "Hand Aari embroidery on maroon Kanchipuram silk", ta: "காஞ்சிபுரம் பட்டில் கை ஆரி வேலைப்பாடு" },
    image: "assets/images/stage-aari-embroidery.jpg"
  },
  {
    id: "gal-3",
    group: "client",
    tag: { en: "Client Diary • Karur", ta: "வாடிக்கையாளர் • கரூர்" },
    caption: { en: "Ananya in Champagne Zari Silk & Custom Blouse", ta: "சாம்பேன் ஜரிகை பட்டு & பிளவுஸில் அனன்யா" },
    image: "assets/images/royal-kanchipuram-ensemble.jpg"
  },
  {
    id: "gal-4",
    group: "bts",
    tag: { en: "Karur Studio", ta: "கரூர் ஸ்டுடியோ" },
    caption: { en: "Plain Kanchipuram silk ready for custom Aari work", ta: "ஆரி வடிவமைப்புக்கான பிளைன் பட்டுப் புடவை" },
    image: "assets/images/stage-plain-saree.jpg"
  },
  {
    id: "gal-5",
    group: "client",
    tag: { en: "Client Diary • Trichy", ta: "வாடிக்கையாளர் • திருச்சி" },
    caption: { en: "Priya in Mayil Peacock Silk & Contrast Blouse", ta: "மயில் நீலப் பட்டில் பிரியா" },
    image: "assets/images/dress-peacock-silk.jpg"
  },
  {
    id: "gal-6",
    group: "finished",
    tag: { en: "Multi-Colour Blouse", ta: "பல வண்ண பிளவுஸ்" },
    caption: { en: "Thamarai Bridal Blouse in Royal Blue", ta: "ராயல் நீலத்தில் தாமரை மணப்பெண் பிளவுஸ்" },
    image: "assets/images/blouse-color-royal-blue.jpg"
  }
];

window.EZHA_TESTIMONIALS = [
  {
    quote: {
      en: "I brought a plain maroon saree to Ezha in Karur. They added delicate Aari work and stitched a gorgeous bridal blouse that fit perfectly on the first trial.",
      ta: "கரூர் ஏழா ஸ்டுடியோவில் என் பிளைன் புடவைக்கு மிக அழகான ஆரி பிளவுஸ் தைத்துத் தந்தார்கள். முதல் முறையே சரியாகப் பொருந்தியது."
    },
    name: "Divya Raghavan",
    occasion: { en: "Bride • Karur", ta: "மணப்பெண் • கரூர்" }
  },
  {
    quote: {
      en: "Being able to see the same blouse design in royal blue, emerald, and maroon helped me choose my reception colour in minutes.",
      ta: "ஒரே பிளவுஸ் வடிவமைப்பைப் பல நிறங்களில் பார்க்க முடிந்ததால் என் வரவேற்பு நிறத்தை எளிதாகத் தேர்ந்தெடுத்தேன்."
    },
    name: "Lavanya Subramanian",
    occasion: { en: "Custom Blouse • Coimbatore", ta: "மணப்பெண் பிளவுஸ் • கோயம்புத்தூர்" }
  },
  {
    quote: {
      en: "We ordered a Royal Luxury 22K gold coin bridal blouse for my sister's wedding. Everything was clear, honest, and delivered right on time.",
      ta: "என் தங்கையின் திருமணத்திற்கு 22K தங்க நாணய பிளவுஸ் ஆர்டர் செய்தோம். சரியான நேரத்திலும் நேர்மையான தகவலுடனும் கொடுத்தார்கள்."
    },
    name: "Shruti Venkat",
    occasion: { en: "Royal Luxury • Trichy", ta: "ராயல் லக்ஸரி • திருச்சி" }
  }
];
