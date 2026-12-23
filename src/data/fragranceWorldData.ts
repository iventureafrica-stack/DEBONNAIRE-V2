export type AtmospherePaletteId = 'amber' | 'midnight' | 'rose';

export interface ScentMoodProfile {
  id: string;
  title: string;
  shortLabel: string;
  paletteId: AtmospherePaletteId;
  accentHex: string;
  evokes: string;
  impression: string;
  keyNotes: string[];
  bestSetting: string;
  energyLevel: number; // 1–5
  warmthLevel: number; // 1–5
  sampleProductIds: string[];
}

export interface WeatherGuide {
  id: string;
  climate: string;
  tempRange: string;
  accentHex: string;
  summary: string;
  wearFamilies: string[];
  avoidFamilies: string[];
  sprayTip: string;
  concentrationTip: string;
  recommendedIds: string[];
}

export interface ConcentrationLevel {
  id: string;
  code: string;
  name: string;
  oilPercent: string;
  oilFill: number; // 0–100 bar width
  longevityLabel: string;
  longevityFill: number;
  projectionLabel: string;
  projectionFill: number;
  sillageLabel: string;
  sillageFill: number;
  bestFor: string;
  summary: string;
}

export interface PerformanceTerm {
  id: string;
  term: string;
  shortRule: string;
  explanation: string;
  tip: string;
}

export interface SimilarFragranceAlternative {
  productId: string;
  similarity: number; // e.g. 88
  vibeTag: string;
  sharedNotes: string[];
  performanceNote: string;
  whyItWorks: string;
}

export interface SimilarFragranceGroup {
  id: string;
  referenceId: string;
  referenceLabel: string;
  dnaTitle: string;
  family: string;
  profileSummary: string;
  alternatives: SimilarFragranceAlternative[];
}

export const SCENT_MOODS: ScentMoodProfile[] = [
  {
    id: 'amber-wood',
    title: 'Warm Amber & Cedar',
    shortLabel: 'Amber & Wood',
    paletteId: 'amber',
    accentHex: '#e0b978',
    evokes: 'Quiet authority, assurance, and grounded warmth',
    impression:
      'Amber resins wrapped around dry cedarwood project calm composure. People often read woody-amber wearers as measured, trustworthy, and quietly confident.',
    keyNotes: ['Amber', 'Cedarwood', 'Saffron', 'Labdanum', 'Vanilla'],
    bestSetting: 'Boardrooms, dinner lounges, evening hosting, cool days',
    energyLevel: 3,
    warmthLevel: 5,
    sampleProductIds: [
      'imp-yves-saint-laurent-l-homme-eau-de-parfum-277',
      'imp-penhaligon-s-halfeti-185',
      'azzaro-wanted-gold',
    ],
  },
  {
    id: 'citrus-bergamot',
    title: 'Crisp Citrus & Bergamot',
    shortLabel: 'Citrus',
    paletteId: 'midnight',
    accentHex: '#9ac4df',
    evokes: 'Energy, mental clarity, and freshly pressed daylight',
    impression:
      'Sparkling citrus oils evaporate quickly, lifting the mood immediately and signalling cleanliness, optimism, and sharp focus in warm climates.',
    keyNotes: ['Bergamot', 'Lemon Zest', 'Neroli', 'Petitgrain', 'White Cedar'],
    bestSetting: 'Mornings, warm daytime travel, office wear, post-shower refresh',
    energyLevel: 5,
    warmthLevel: 1,
    sampleProductIds: [
      'azzaro-wanted',
      'imp-azzaro-chrome-52',
      'imp-penhaligon-s-quercus-199',
    ],
  },
  {
    id: 'spice-cardamom',
    title: 'Midnight Spice & Cardamom',
    shortLabel: 'Warm Spice',
    paletteId: 'midnight',
    accentHex: '#8fb4e2',
    evokes: 'Magnetism, intrigue, and close-range allure',
    impression:
      'Aromatic spices like cardamom, black pepper, and ginger paired with sweet tonka invite people closer, turning quiet conversation into lasting memory.',
    keyNotes: ['Cardamom', 'Ginger', 'Black Pepper', 'Tonka Bean', 'Lavender'],
    bestSetting: 'Date nights, cocktail lounges, rainy evenings, intimate dinners',
    energyLevel: 4,
    warmthLevel: 4,
    sampleProductIds: [
      'imp-yves-saint-laurent-la-nuit-de-l-homme-eau-de-toilette-gift-set-280',
      'imp-azzaro-the-most-wanted-61',
      'imp-azzaro-the-most-wanted-intense-65',
    ],
  },
  {
    id: 'oud-rose',
    title: 'Deep Rose & Smoked Oud',
    shortLabel: 'Oud & Rose',
    paletteId: 'rose',
    accentHex: '#df8ea8',
    evokes: 'Opulence, heritage, and unmistakable presence',
    impression:
      'Smoky agarwood tempered by velvety damask rose commands a room without shouting. Ideal when you want your signature remembered hours after leaving.',
    keyNotes: ['Damask Rose', 'Agarwood (Oud)', 'Saffron', 'Incense', 'Leather'],
    bestSetting: 'Weddings, black-tie galas, winter travel, grand celebrations',
    energyLevel: 3,
    warmthLevel: 5,
    sampleProductIds: [
      'imp-penhaligon-s-halfeti-184',
      'imp-roja-london-amber-aoud-409',
      'imp-creed-oud-zarian-105',
    ],
  },
  {
    id: 'iris-floral',
    title: 'White Floral & Iris',
    shortLabel: 'Floral & Iris',
    paletteId: 'rose',
    accentHex: '#d8b4c8',
    evokes: 'Poise, softness, and modern tailored elegance',
    impression:
      'Powdery iris and luminous orange blossom feel effortless and refined — never harsh — balancing crisp cleanliness with subtle sensuality.',
    keyNotes: ['Iris', 'Orange Blossom', 'Jasmine', 'Peony', 'Clean Musk'],
    bestSetting: 'Creative studios, daytime events, bridal styling, year-round office',
    energyLevel: 3,
    warmthLevel: 3,
    sampleProductIds: [
      'imp-creed-iris-debonair-93',
      'imp-yves-saint-laurent-libre-eau-de-parfum-gift-set-30ml-10ml-287',
      'imp-penhaligon-s-the-coveted-duchess-rose-209',
    ],
  },
  {
    id: 'marine-green',
    title: 'Marine, Green & Vetiver',
    shortLabel: 'Fresh & Green',
    paletteId: 'amber',
    accentHex: '#9ec9b0',
    evokes: 'Freedom, crisp air, and understated sophistication',
    impression:
      'Mineral sea air, crushed leaves, and earthy vetiver carry a cool, outdoor elegance that stays effortlessly fresh across long humid days.',
    keyNotes: ['Sea Salt', 'Vetiver', 'Green Tea', 'Oakmoss', 'Ambergris'],
    bestSetting: 'Coastal trips, golf mornings, smart-casual lunches, hot afternoons',
    energyLevel: 4,
    warmthLevel: 2,
    sampleProductIds: [
      'imp-creed-green-irish-tweed-91',
      'imp-yves-saint-laurent-y-eau-de-parfum-gift-set-60ml-10ml-443',
      'imp-penhaligon-s-luna-194',
    ],
  },
];

export const WEATHER_GUIDES: WeatherGuide[] = [
  {
    id: 'warm-humid',
    climate: 'Warm & Humid Days',
    tempRange: '26°C+ · High humidity',
    accentHex: '#9ac4df',
    summary:
      'Humidity magnifies fragrance molecules and makes heavy sweet scents feel stifling. Lean on airy citrus, marine accords, crisp herbs, and white musk.',
    wearFamilies: ['Citrus & Bergamot', 'Marine & Aquatic', 'Light Green Tea', 'Clean Neroli'],
    avoidFamilies: ['Dense syrup vanilla', 'Heavy smoky oud', 'Over-sprayed leather'],
    sprayTip: '2–3 light sprays on chest and collarbones; skip wrists if sweating.',
    concentrationTip: 'EDC, EDT, or bright modern EDP.',
    recommendedIds: [
      'imp-azzaro-chrome-52',
      'azzaro-wanted',
      'imp-penhaligon-s-luna-195',
    ],
  },
  {
    id: 'dry-heat',
    climate: 'Dry Heat & Sun',
    tempRange: '28°C+ · Low humidity',
    accentHex: '#e0b978',
    summary:
      'Dry heat pulls fragrance off skin rapidly. Anchor zesty top notes on crisp woods, ambroxan, and earthy vetiver so the scent lasts past noon.',
    wearFamilies: ['Woody Citrus', 'Earthy Vetiver', 'Aromatic Lavender', 'Crisp Ambroxan'],
    avoidFamilies: ['Pure ephemeral cologne alone', 'Cloying gourmand caramel'],
    sprayTip: 'Moisturise unscented first, then apply 3 sprays on shoulders and neck.',
    concentrationTip: 'EDP or long-wearing Citrus-Woody EDT.',
    recommendedIds: [
      'imp-yves-saint-laurent-y-eau-de-parfum-gift-set-60ml-10ml-443',
      'imp-yves-saint-laurent-myslf-eau-de-parfum-gift-set-40ml-10ml-441',
      'imp-creed-aventus-82',
    ],
  },
  {
    id: 'cool-rainy',
    climate: 'Cool & Rainy Evenings',
    tempRange: '14–21°C · Overcast / breeze',
    accentHex: '#8fb4e2',
    summary:
      'Cooler damp air slows evaporation and softens bold notes. This is prime territory for spiced cardamom, amber resins, velvety iris, and smooth suede.',
    wearFamilies: ['Cardamom & Spice', 'Amber & Cedar', 'Powdery Iris', 'Roasted Tonka'],
    avoidFamilies: ['Ultra-thin aquatic sprays that disappear quickly'],
    sprayTip: '3–4 sprays including one light mist onto your coat collar or scarf.',
    concentrationTip: 'EDP or Intense flanker.',
    recommendedIds: [
      'imp-yves-saint-laurent-la-nuit-de-l-homme-eau-de-toilette-gift-set-280',
      'imp-azzaro-the-most-wanted-intense-65',
      'imp-yves-saint-laurent-l-homme-eau-de-parfum-277',
    ],
  },
  {
    id: 'night-formal',
    climate: 'Night & Black-Tie',
    tempRange: 'Evening · Indoor & open air',
    accentHex: '#df8ea8',
    summary:
      'Formal evenings reward depth and trail. Rich rose, saffron, smoked vanilla, leather, and oud evolve beautifully over four to ten hours.',
    wearFamilies: ['Rose & Oud', 'Smoked Amber', 'Spiced Vanilla', 'Leather & Incense'],
    avoidFamilies: ['Sharp gym-fresh sporty sprays'],
    sprayTip: 'Apply 20–30 minutes before arrival so the opening settles into the heart.',
    concentrationTip: 'EDP, Elixir, or Extrait de Parfum.',
    recommendedIds: [
      'imp-penhaligon-s-halfeti-185',
      'imp-azzaro-wanted-forever-elixir-69',
      'imp-yves-saint-laurent-black-opium-eau-de-parfum-gift-set-30ml-10ml-432',
    ],
  },
];

export const CONCENTRATION_LEVELS: ConcentrationLevel[] = [
  {
    id: 'edc',
    code: 'EDC',
    name: 'Eau de Cologne',
    oilPercent: '2–5% Oil',
    oilFill: 18,
    longevityLabel: '2–3 hrs',
    longevityFill: 22,
    projectionLabel: 'Intimate (close skin)',
    projectionFill: 28,
    sillageLabel: 'Whisper',
    sillageFill: 20,
    bestFor: 'Midday refresh & peak heat',
    summary: 'Light, sparkling, and invigorating. Designed to be enjoyed generously in warm weather or layered.',
  },
  {
    id: 'edt',
    code: 'EDT',
    name: 'Eau de Toilette',
    oilPercent: '5–15% Oil',
    oilFill: 42,
    longevityLabel: '4–6 hrs',
    longevityFill: 48,
    projectionLabel: 'Moderate (arm’s length)',
    projectionFill: 62,
    sillageLabel: 'Breezy trail',
    sillageFill: 52,
    bestFor: 'Daily office, mornings & travel',
    summary: 'Higher alcohol content creates a bright opening lift that projects crisply in the first two hours.',
  },
  {
    id: 'edp',
    code: 'EDP',
    name: 'Eau de Parfum',
    oilPercent: '15–20% Oil',
    oilFill: 68,
    longevityLabel: '6–10 hrs',
    longevityFill: 76,
    projectionLabel: 'Confident (1–2m halo)',
    projectionFill: 78,
    sillageLabel: 'Signature trail',
    sillageFill: 74,
    bestFor: 'All-day wear, dinners & dates',
    summary: 'The luxury sweet spot: richer heart and base oils deliver long-lasting character with balanced reach.',
  },
  {
    id: 'extrait',
    code: 'EXTRAIT',
    name: 'Parfum / Extrait',
    oilPercent: '20–40% Oil',
    oilFill: 94,
    longevityLabel: '10–14+ hrs',
    longevityFill: 96,
    projectionLabel: 'Dense velvet aura',
    projectionFill: 86,
    sillageLabel: 'Lingering room presence',
    sillageFill: 92,
    bestFor: 'Black-tie, weddings & signature nights',
    summary: 'Lowest alcohol, highest oil density. Opens smoother, hugs deeply, and persists on tailored fabric into tomorrow.',
  },
];

export const PERFORMANCE_TERMS: PerformanceTerm[] = [
  {
    id: 'projection',
    term: 'Projection',
    shortRule: 'How far the scent radiates around you right now.',
    explanation:
      'Think of projection as your scent bubble — measured roughly from intimate (skin-close) to arm’s length or across a table during the first 1–3 hours.',
    tip: 'Use 2 sprays for close meetings and 3–4 sprays for open-air evenings.',
  },
  {
    id: 'sillage',
    term: 'Sillage',
    shortRule: 'The trail left behind in the air as you walk past.',
    explanation:
      'Pronounced “see-yazh” (French for a boat’s wake). High-sillage scents weave a lingering ribbon behind you even after you leave a hallway or doorway.',
    tip: 'A spray on the back of the neck creates refined sillage without overwhelming your own nose.',
  },
  {
    id: 'longevity',
    term: 'Longevity',
    shortRule: 'Total hours a fragrance remains detectable on skin.',
    explanation:
      'Citrus and light herbs fade fastest; cedar, amber, musk, oud, and vanilla anchor longevity. Dry skin shortens wear time dramatically.',
    tip: 'Apply unscented lotion before spraying to gain 2–4 extra hours of wear.',
  },
  {
    id: 'drydown',
    term: 'Dry-Down',
    shortRule: 'The true character left after the opening fades.',
    explanation:
      'Top notes dazzle for 15 minutes, then give way to the heart and long-lasting base. Always judge a bottle by its dry-down before committing.',
    tip: 'Never rub your wrists together — friction crushes delicate top notes.',
  },
];

export const SIMILAR_FRAGRANCE_GROUPS: SimilarFragranceGroup[] = [
  {
    id: 'roja-elysium',
    referenceId: 'imp-roja-london-elysium-pour-homme-419',
    referenceLabel: 'ROJA London · Elysium Pour Homme',
    dnaTitle: 'Sparkling Citrus-Woody Aromatic',
    family: 'Citrus · Woody · Fresh',
    profileSummary:
      'Bright grapefruit and lemon lifted over crisp juniper, vetiver, and clean ambergris — built for effortless daylight confidence.',
    alternatives: [
      {
        productId: 'imp-yves-saint-laurent-y-eau-de-parfum-gift-set-60ml-10ml-443',
        similarity: 84,
        vibeTag: 'Stronger projection',
        sharedNotes: ['Bergamot', 'Ginger', 'Sage', 'Clean Woods'],
        performanceNote: '8–9 hrs · Strong projection',
        whyItWorks:
          'Shares the vibrant crisp-apple and citrus-woody versatility that excels in heat and office settings at a fraction of the price.',
      },
      {
        productId: 'azzaro-wanted',
        similarity: 79,
        vibeTag: 'Best everyday value',
        sharedNotes: ['Lemon', 'Ginger', 'Juniper', 'Vetiver'],
        performanceNote: '6–7 hrs · Lively trail',
        whyItWorks:
          'Delivers bright citrus energy with spicy ginger and vetiver freshness for daily warm-weather rotation.',
      },
      {
        productId: 'imp-azzaro-chrome-52',
        similarity: 72,
        vibeTag: 'Lightest & crisper',
        sharedNotes: ['Citrus', 'Aromatic Herbs', 'White Musk'],
        performanceNote: '4–5 hrs · Clean heat-safe aura',
        whyItWorks:
          'An ultra-accessible, cooling citrus-musk alternative tailored for humid afternoons.',
      },
    ],
  },
  {
    id: 'amouage-interlude',
    referenceId: 'imp-amouage-interlude-man-20',
    referenceLabel: 'Amouage · Interlude Man',
    dnaTitle: 'Smoky Amber, Spice & Resinous Depth',
    family: 'Amber · Spice · Oud',
    profileSummary:
      'Bold incense, oregano, pepper, and amber resins famed for monumental evening projection and commanding presence.',
    alternatives: [
      {
        productId: 'imp-penhaligon-s-halfeti-185',
        similarity: 83,
        vibeTag: 'Refined tailored spice',
        sharedNotes: ['Saffron', 'Amber', 'Cedar', 'Oud'],
        performanceNote: '8–10 hrs · Confident sillage',
        whyItWorks:
          'Captures the luxurious dark-spiced amber warmth in a smoother, easier-to-wear British house interpretation.',
      },
      {
        productId: 'imp-azzaro-wanted-forever-elixir-69',
        similarity: 78,
        vibeTag: 'Evening projection match',
        sharedNotes: ['Rich Amber', 'Warm Woods', 'Spice'],
        performanceNote: '8–10 hrs · Bold trail',
        whyItWorks:
          'Brings thick, glowing evening warmth and heavy longevity built for cool nights and formal lounges.',
      },
      {
        productId: 'imp-azzaro-the-most-wanted-intense-65',
        similarity: 74,
        vibeTag: 'Most approachable value',
        sharedNotes: ['Cardamom', 'Warm Amber', 'Woody Base'],
        performanceNote: '7–9 hrs · Strong projection',
        whyItWorks:
          'Trades heavy smoke for addictive cardamom and smooth ambered depth that garners instant compliments.',
      },
    ],
  },
  {
    id: 'roja-amber-aoud',
    referenceId: 'imp-roja-london-amber-aoud-409',
    referenceLabel: 'ROJA London · Amber Aoud',
    dnaTitle: 'Opulent Rose, Saffron & Amber Oud',
    family: 'Oud · Rose · Amber',
    profileSummary:
      'Silky Middle-Eastern inspired rose drenched in warm saffron, ambergris, and polished agarwood.',
    alternatives: [
      {
        productId: 'imp-penhaligon-s-halfeti-185',
        similarity: 88,
        vibeTag: 'Closest signature DNA',
        sharedNotes: ['Damask Rose', 'Saffron', 'Oud', 'Amber'],
        performanceNote: '8–10 hrs · Memorable trail',
        whyItWorks:
          'Halfeti mirrors the classic rose-saffron-oud pairing with remarkable poise while costing meaningfully less.',
      },
      {
        productId: 'imp-azzaro-forever-wanted-absolu-59',
        similarity: 73,
        vibeTag: 'Modern amber warmth',
        sharedNotes: ['Warm Resin', 'Spicy Heart', 'Deep Woods'],
        performanceNote: '8+ hrs · Strong sillage',
        whyItWorks:
          'Offers glowing ambered richness suited for evening occasions without paying niche-oud pricing.',
      },
      {
        productId: 'imp-penhaligon-s-halfeti-186',
        similarity: 90,
        vibeTag: '10ml travel entry',
        sharedNotes: ['Rose', 'Saffron', 'Oud', 'Leather'],
        performanceNote: '8–10 hrs · Pocket spray',
        whyItWorks:
          'The authentic Halfeti DNA in a compact 10ml spray — ideal for wearing to weddings without a full-bottle spend.',
      },
    ],
  },
  {
    id: 'penhaligon-halfeti',
    referenceId: 'imp-penhaligon-s-halfeti-184',
    referenceLabel: 'Penhaligon’s · Halfeti (100ml)',
    dnaTitle: 'Dark Woody Rose & Cardamom Spice',
    family: 'Woody · Spice · Oud',
    profileSummary:
      'Bergamot and cypress opening into rose, nutmeg, saffron, leather, and dry agarwood.',
    alternatives: [
      {
        productId: 'imp-penhaligon-s-halfeti-185',
        similarity: 99,
        vibeTag: 'Same DNA · Smaller format',
        sharedNotes: ['Rose', 'Saffron', 'Cedar', 'Oud'],
        performanceNote: '8–10 hrs · Identical scent',
        whyItWorks:
          'Halve your spend by choosing the smaller bottle format with the exact same projection and sillage.',
      },
      {
        productId: 'imp-azzaro-the-most-wanted-61',
        similarity: 77,
        vibeTag: 'Warm spiced alternative',
        sharedNotes: ['Cardamom', 'Amberwood', 'Warm Spice'],
        performanceNote: '7–9 hrs · Strong projection',
        whyItWorks:
          'Replicates the warm spicy evening aura and head-turning sweetness at under a third of the cost.',
      },
      {
        productId: 'imp-penhaligon-s-halfeti-186',
        similarity: 99,
        vibeTag: '10ml discovery bottle',
        sharedNotes: ['Rose', 'Saffron', 'Cedar', 'Oud'],
        performanceNote: '8–10 hrs · Travel-ready',
        whyItWorks:
          'Experience the authentic iconic bottle on skin across 10+ occasions before investing in a 100ml flacon.',
      },
    ],
  },
  {
    id: 'amouage-reflection',
    referenceId: 'imp-amouage-reflection-man-46',
    referenceLabel: 'Amouage · Reflection Man',
    dnaTitle: 'Clean White Floral & Polished Woods',
    family: 'Floral · Woody · Clean',
    profileSummary:
      'Crisp rosemary and neroli layered over powdery jasmine, iris, and creamy sandalwood — effortless tailored luxury.',
    alternatives: [
      {
        productId: 'imp-yves-saint-laurent-myslf-eau-de-parfum-gift-set-40ml-10ml-441',
        similarity: 84,
        vibeTag: 'Closest clean floral-wood',
        sharedNotes: ['Orange Blossom', 'Bergamot', 'Clean Woods'],
        performanceNote: '7–8 hrs · Crisp polished aura',
        whyItWorks:
          'Echoes that immaculate white-shirt, luminous floral-wood elegance at roughly one-third the cost.',
      },
      {
        productId: 'imp-yves-saint-laurent-l-homme-eau-de-parfum-277',
        similarity: 76,
        vibeTag: 'Warm woody refinement',
        sharedNotes: ['Citrus', 'Aromatic Herbs', 'Cedar'],
        performanceNote: '6–7 hrs · Office-ready',
        whyItWorks:
          'Smooth, well-mannered designer polish built for daily tailoring and close conversations.',
      },
      {
        productId: 'imp-azzaro-azzaro-pour-homme-49',
        similarity: 70,
        vibeTag: 'Classic aromatic value',
        sharedNotes: ['Lavender', 'Aromatic Herbs', 'Sandalwood'],
        performanceNote: '5–6 hrs · Crisp barbershop trail',
        whyItWorks:
          'A timeless aromatic-woody signature delivering old-school refinement at an everyday price.',
      },
    ],
  },
  {
    id: 'ysl-caban',
    referenceId: 'imp-yves-saint-laurent-caban-le-vestiaire-des-parfums-270',
    referenceLabel: 'YSL · Caban – Le Vestiaire',
    dnaTitle: 'Cozy Tonka, Sandalwood & Warm Spice',
    family: 'Amber · Spice · Woody',
    profileSummary:
      'Plush wool-coat warmth pairing roasted tonka, pink pepper, and creamy sandalwood.',
    alternatives: [
      {
        productId: 'imp-yves-saint-laurent-la-nuit-de-l-homme-eau-de-toilette-gift-set-280',
        similarity: 85,
        vibeTag: 'Same house · Intimate warmth',
        sharedNotes: ['Cardamom', 'Lavender', 'Cedar', 'Tonka vibe'],
        performanceNote: '5–7 hrs · Intimate magnetic trail',
        whyItWorks:
          'Same YSL signature tailoring with smooth spiced warmth, ideal for evenings at roughly a third of boutique couture cost.',
      },
      {
        productId: 'imp-yves-saint-laurent-l-homme-eau-de-parfum-277',
        similarity: 80,
        vibeTag: 'Longer woody dry-down',
        sharedNotes: ['Warm Woods', 'Amber', 'Spice'],
        performanceNote: '6–8 hrs · Refined halo',
        whyItWorks:
          'Bridges office elegance and night-time warmth with rich cedar-amber polish.',
      },
      {
        productId: 'imp-azzaro-the-most-wanted-intense-65',
        similarity: 76,
        vibeTag: 'Best bold value',
        sharedNotes: ['Cardamom', 'Amberwood', 'Sweet Resin'],
        performanceNote: '8+ hrs · Strong projection',
        whyItWorks:
          'Delivers that enveloping wool-coat sweetness and heavy evening performance for a fraction of the spend.',
      },
    ],
  },
  {
    id: 'roja-enigma-femme',
    referenceId: 'imp-roja-london-enigma-pour-femme-226',
    referenceLabel: 'ROJA London · Enigma Pour Femme',
    dnaTitle: 'Velvet Vanilla, Peach & Radiant Florals',
    family: 'Floral · Amber · Vanilla',
    profileSummary:
      'Luminous white florals and juicy peach warming into creamy sandalwood, amber, and soft vanilla.',
    alternatives: [
      {
        productId: 'imp-yves-saint-laurent-mon-paris-eau-de-parfum-gift-set-294',
        similarity: 81,
        vibeTag: 'Radiant fruity-floral trail',
        sharedNotes: ['Bright Fruit', 'White Florals', 'Warm Musk'],
        performanceNote: '7–8 hrs · Noticeable sillage',
        whyItWorks:
          'Captures joyful luminosity and evening polish with an inviting sweet-floral dry-down.',
      },
      {
        productId: 'imp-yves-saint-laurent-black-opium-eau-de-parfum-gift-set-30ml-10ml-432',
        similarity: 79,
        vibeTag: 'Warm vanilla evening vibe',
        sharedNotes: ['White Blossom', 'Vanilla', 'Warm Amber'],
        performanceNote: '7–9 hrs · Strong night projection',
        whyItWorks:
          'A captivating, cozy floral-vanilla evening staple that shines in cool nights at under a quarter of the cost.',
      },
      {
        productId: 'imp-penhaligon-s-the-coveted-duchess-rose-209',
        similarity: 74,
        vibeTag: 'Silky rose travel entry',
        sharedNotes: ['Rose', 'Mandarin', 'Musky Woods'],
        performanceNote: '5–6 hrs · Graceful aura',
        whyItWorks:
          'Delivers aristocratic soft-floral charm in a compact, wallet-friendly 10ml edition.',
      },
    ],
  },
  {
    id: 'creed-aventus',
    referenceId: 'imp-creed-aventus-82',
    referenceLabel: 'Creed · Aventus',
    dnaTitle: 'Fruity Birch, Citrus & Woody Confidence',
    family: 'Citrus · Woody · Aromatic',
    profileSummary:
      'The modern benchmark pairing vibrant pineapple-bergamot freshness with dry woods, moss, and musky ambergris.',
    alternatives: [
      {
        productId: 'imp-yves-saint-laurent-y-eau-de-parfum-gift-set-60ml-10ml-443',
        similarity: 82,
        vibeTag: 'All-occasion compliment king',
        sharedNotes: ['Crisp Fruit', 'Bergamot', 'Amberwood'],
        performanceNote: '8–9 hrs · Strong projection',
        whyItWorks:
          'Shares the crisp bright-fruity opening transitioning into confident, long-lasting clean woods.',
      },
      {
        productId: 'azzaro-wanted',
        similarity: 78,
        vibeTag: 'Smart everyday value',
        sharedNotes: ['Lemon', 'Ginger', 'Vetiver', 'Warm Woods'],
        performanceNote: '6–7 hrs · Lively trail',
        whyItWorks:
          'Crisp citrus vitality grounded by masculine woods — ideal for daily wear without sparing a collector’s flacon.',
      },
      {
        productId: 'imp-azzaro-the-most-wanted-61',
        similarity: 71,
        vibeTag: 'Richer night alternative',
        sharedNotes: ['Warm Spice', 'Amberwood', 'Charismatic base'],
        performanceNote: '7–9 hrs · Evening reach',
        whyItWorks:
          'Pivots Aventus’s bold confidence toward cooler nights and evening events.',
      },
    ],
  },
  {
    id: 'mfk-br540',
    referenceId: 'imp-maison-francis-kurkdjian-baccarat-rouge-540-eau-de-parfum-141',
    referenceLabel: 'MFK · Baccarat Rouge 540 EDP',
    dnaTitle: 'Airy Saffron, Mineral Amber & Sugar Glow',
    family: 'Amber · Sweet · Mineral',
    profileSummary:
      'Weightless ambergris and warm saffron creating an unmistakable, luminous crystalline trail that lingers for days.',
    alternatives: [
      {
        productId: 'imp-yves-saint-laurent-libre-eau-de-parfum-gift-set-30ml-10ml-287',
        similarity: 78,
        vibeTag: 'Luminous amber-floral presence',
        sharedNotes: ['Ambergris vibe', 'White Florals', 'Warm Vanilla'],
        performanceNote: '7–9 hrs · Radiant sillage',
        whyItWorks:
          'Projects a similarly polished, glowing ambered trail across both warm days and evening receptions.',
      },
      {
        productId: 'imp-azzaro-forever-wanted-absolu-59',
        similarity: 74,
        vibeTag: 'High-sillage sweet warmth',
        sharedNotes: ['Warm Amber', 'Resinous Sweetness', 'Woods'],
        performanceNote: '8+ hrs · Room-filling aura',
        whyItWorks:
          'Delivers rich ambered sweetness with commanding trail at an accessible price point.',
      },
      {
        productId: 'imp-penhaligon-s-empressa-178',
        similarity: 76,
        vibeTag: '10ml luminous entry',
        sharedNotes: ['Blood Orange', 'Rose', 'Warm Amber', 'Patchouli'],
        performanceNote: '7–8 hrs · Silk-like trail',
        whyItWorks:
          'Offers an effortless glowing fruit-amber-patchouli aura in a portable 10ml bottle.',
      },
    ],
  },
];
