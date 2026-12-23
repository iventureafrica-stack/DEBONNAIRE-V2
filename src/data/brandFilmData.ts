export const ASSETS = {
  couplePortrait: '/assets/aistudio/Elegant_newlywed_portrait_in_warm_gray_7d253af2.png',
  reserveCard: '/assets/aistudio/9a6b03b4-07c5-4ca4-b6c9-125f10b892ee_293589fe.png',
  bootSide: '/assets/aistudio/imgi_11_product_14491876_chander_black_001-001-043_alt3_sq_gy_6838a5f8.jpg',
  bootTopPair: '/assets/aistudio/imgi_154_product_14491876_chander_black_001-001-043_alt5_sq_gy_6b667c30.jpg',
  bootMacroToe: '/assets/aistudio/imgi_12_product_14491876_chander_black_001-001-043_alt4_sq_gy_bb179116.jpg',
  oxfordSide: '/assets/aistudio/imgi_135_11676_corey_midbrown_side_v2_597073fa.jpg',
  oxfordStride: '/assets/aistudio/imgi_136_11676_men_corey_mid-brown_0001_ecomm_v3_5d209c06.jpg',
  residencePatio: '/assets/aistudio/1100xxs__6__d8c46b62.webp',
  residenceCanopy: '/assets/aistudio/imgi_29_1100xxs_cabd836d.jpg',
  residenceShutters: '/assets/aistudio/imgi_27_1100xxs_82360cf7.jpg',
  residenceStudy: '/assets/aistudio/imgi_18_1100xxs_838bbb50.jpg',
  residenceSalon: '/assets/aistudio/imgi_2_1100xxs_7902510b.jpg',
  perfumeHermes: '/assets/aistudio/imgi_7_47118040_P__1__52af7528.jpg',
  perfumeAzzaroSilver: '/assets/aistudio/imgi_11_06718J40_P_788ff525.jpg',
  perfumeAzzaroGold: '/assets/aistudio/imgi_23_06717J8R_P__1__3dbcfe63.jpg',
  luggageDuffle: '/assets/aistudio/imgi_147_6949090_CJM_main_946086eb.webp',
  luggageBackpack: '/assets/aistudio/imgi_144_AW19433_DW6_main_dba66f1a.webp',
  luggageCarryBurgundy: '/assets/aistudio/imgi_193_TG000002_600_main_4e32fd21.webp',
  luggageCarryNavy: '/assets/aistudio/imgi_197_TG000002_410_main_2d12a8a4.webp',
} as const;

export type ChapterLayout =
  | 'couple-hero'
  | 'sartorial-duet'
  | 'fragrance-trio'
  | 'footwear-macro'
  | 'heritage-duet'
  | 'residence-panorama'
  | 'logistics-showcase'
  | 'reserve-card'
  | 'finale-manifesto';

export interface FilmChapter {
  id: string;
  number: string;
  chapterLabel: string;
  title: string;
  subtitle?: string;
  voiceOver: string;
  caption: string;
  durationMs: number;
  layout: ChapterLayout;
  ambientGlow: string;
  kenBurns: 'in' | 'out' | 'drift';
}

export const FILM_CHAPTERS: FilmChapter[] = [
  {
    id: 'welcome',
    number: '01',
    chapterLabel: 'Opening',
    title: 'DÉBONNAIRE',
    subtitle: 'Luxury, Closer Than Ever',
    voiceOver:
      "Welcome to DÉBONNAIRE. Where the world's finest expressions of luxury are brought closer to you.",
    caption:
      "Welcome to DÉBONNAIRE. Where the world's finest expressions of luxury are brought closer to you.",
    durationMs: 8000,
    layout: 'couple-hero',
    ambientGlow: 'rgba(200, 174, 125, 0.20)',
    kenBurns: 'in',
  },
  {
    id: 'tailoring',
    number: '02',
    chapterLabel: 'Tailoring & Apparel',
    title: 'Refined Tailoring',
    subtitle: 'Italian Craft & British Form',
    voiceOver:
      'From the exquisite Italian craftsmanship of Stefano Ricci and the refined British tailoring of Hawes and Curtis.',
    caption:
      'From the exquisite Italian craftsmanship of Stefano Ricci and the refined British tailoring of Hawes & Curtis,',
    durationMs: 8500,
    layout: 'sartorial-duet',
    ambientGlow: 'rgba(200, 174, 125, 0.18)',
    kenBurns: 'drift',
  },
  {
    id: 'fragrance',
    number: '03',
    chapterLabel: 'Haute Parfumerie',
    title: 'Rare Fragrances',
    subtitle: 'Amouage · MFK · Dior · Hermès',
    voiceOver:
      'To the exceptional fragrances of Amouage, Maison Francis Kurkdjian, and Dior.',
    caption:
      'to the exceptional fragrances of Amouage, Maison Francis Kurkdjian and Dior.',
    durationMs: 8500,
    layout: 'fragrance-trio',
    ambientGlow: 'rgba(218, 175, 102, 0.28)',
    kenBurns: 'out',
  },
  {
    id: 'footwear',
    number: '04',
    chapterLabel: 'Leather & Footwear',
    title: 'Enduring Form',
    subtitle: 'Hand-Burnished Calfskin',
    voiceOver:
      'From finely crafted leather goods and distinguished accessories to timeless footwear defined by poise.',
    caption:
      'From finely crafted leather goods and distinguished accessories',
    durationMs: 8000,
    layout: 'footwear-macro',
    ambientGlow: 'rgba(186, 148, 92, 0.20)',
    kenBurns: 'in',
  },
  {
    id: 'heritage',
    number: '05',
    chapterLabel: 'Cultural Couture',
    title: 'African Heritage',
    subtitle: 'Bespoke Craft & Modern Poise',
    voiceOver:
      'To bespoke African couture that celebrates the richness of our heritage.',
    caption:
      'to bespoke African couture that celebrates the richness of our heritage.',
    durationMs: 8000,
    layout: 'heritage-duet',
    ambientGlow: 'rgba(195, 162, 108, 0.22)',
    kenBurns: 'drift',
  },
  {
    id: 'residences',
    number: '06',
    chapterLabel: 'Luxury Accommodation',
    title: 'Global Reach',
    subtitle: 'Without the Distance',
    voiceOver:
      "You no longer have to travel to London, Paris, Milan, or Dubai to experience the world's most distinguished luxury houses.",
    caption:
      "You no longer have to travel to London, Paris, Milan or Dubai to experience the world's most distinguished luxury houses.",
    durationMs: 9500,
    layout: 'residence-panorama',
    ambientGlow: 'rgba(200, 174, 125, 0.16)',
    kenBurns: 'out',
  },
  {
    id: 'logistics',
    number: '07',
    chapterLabel: 'Travel & Logistics',
    title: 'To Your Doorstep',
    subtitle: 'Uganda · East & Southern Africa',
    voiceOver:
      'We bring the world of luxury to your doorstep. Right here. Right now. From Uganda to East and Southern Africa.',
    caption:
      'We bring the world of luxury to your doorstep. Right here. Right now. From Uganda to East and Southern Africa.',
    durationMs: 9000,
    layout: 'logistics-showcase',
    ambientGlow: 'rgba(130, 152, 175, 0.20)',
    kenBurns: 'in',
  },
  {
    id: 'reserve',
    number: '08',
    chapterLabel: 'Private Membership',
    title: 'Lifestyle Reserve',
    subtitle: 'Curated For Distinction',
    voiceOver:
      'Discover authentic craftsmanship, exceptional service, and a thoughtfully curated selection for those who appreciate the finer things in life.',
    caption:
      'Discover authentic craftsmanship, exceptional service and a thoughtfully curated selection for those who appreciate the finer things in life.',
    durationMs: 9500,
    layout: 'reserve-card',
    ambientGlow: 'rgba(130, 28, 62, 0.34)',
    kenBurns: 'out',
  },
  {
    id: 'finale',
    number: '09',
    chapterLabel: 'The Signature',
    title: 'DÉBONNAIRE',
    subtitle: 'Dress with distinction. Wear a legacy.',
    voiceOver:
      'Because luxury should know no geographical boundaries. DÉBONNAIRE. Dress with distinction. Wear a legacy.',
    caption:
      'Because luxury should know no geographical boundaries. DÉBONNAIRE. Dress with distinction. Wear a legacy.',
    durationMs: 9000,
    layout: 'finale-manifesto',
    ambientGlow: 'rgba(200, 174, 125, 0.24)',
    kenBurns: 'in',
  },
];

export interface PillarStep {
  number: string;
  title: string;
  shortLabel: string;
  eyebrow: string;
  description: string;
  detailNote: string;
  image: string;
  imageMode: 'cover' | 'pedestal';
  objectPosition?: string;
}

export const PILLAR_STEPS: PillarStep[] = [
  {
    number: '01',
    title: 'Global Houses',
    shortLabel: 'Curated',
    eyebrow: 'Sartorial & Fragrance Curation',
    description:
      'Direct access to iconic Italian tailoring, refined British shirting, and distinguished fragrance houses — authenticated, preserved, and presented without compromise.',
    detailNote: 'Stefano Ricci · Hawes & Curtis · Amouage · Maison Francis Kurkdjian · Dior · Hermès',
    image: ASSETS.perfumeHermes,
    imageMode: 'pedestal',
  },
  {
    number: '02',
    title: 'Private Couture',
    shortLabel: 'Heritage',
    eyebrow: 'Apparel & Footwear Craft',
    description:
      'From bespoke African couture and ceremonial evening wear to hand-burnished leather oxfords and minimalist side-zip boots sculpted for lasting presence.',
    detailNote: 'Tailored Ceremony · Formal Footwear · Private Fittings',
    image: ASSETS.couplePortrait,
    imageMode: 'cover',
    objectPosition: 'center 15%',
  },
  {
    number: '03',
    title: 'Luxury Suites',
    shortLabel: 'Sanctuary',
    eyebrow: 'Luxury Accommodation',
    description:
      'Calm, architect-designed private residences blending warm ivory linen, dark timber shutters, and hand-woven African craft for discerning regional stays.',
    detailNote: 'Kampala · Nairobi · Kigali · Cape Town',
    image: ASSETS.residenceCanopy,
    imageMode: 'cover',
    objectPosition: 'center center',
  },
  {
    number: '04',
    title: 'Logistics',
    shortLabel: 'Doorstep',
    eyebrow: 'Travel & White-Glove Delivery',
    description:
      'Hard-shell cabin cases, pebbled leather travel pieces, and discreet concierge courier dispatch moving your wardrobe seamlessly across East and Southern Africa.',
    detailNote: 'Regional Air Dispatch · Travel Luggage · Doorstep Handover',
    image: ASSETS.luggageCarryBurgundy,
    imageMode: 'pedestal',
  },
];

export type GalleryCategory =
  | 'All'
  | 'Fragrance'
  | 'Footwear'
  | 'Travel & Logistics'
  | 'Residences'
  | 'Couture & Reserve';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Fragrance',
  'Footwear',
  'Travel & Logistics',
  'Residences',
  'Couture & Reserve',
];

export interface CatalogPiece {
  id: string;
  title: string;
  house: string;
  category: Exclude<GalleryCategory, 'All'>;
  subtitle: string;
  origin: string;
  image: string;
  presentation: 'pedestal' | 'full' | 'card';
  objectPosition?: string;
  notes: string[];
  description: string;
}

export const CATALOG_PIECES: CatalogPiece[] = [
  {
    id: 'terre-hermes',
    title: "Terre d'Hermès",
    house: 'Hermès · Paris',
    category: 'Fragrance',
    subtitle: 'Eau de Toilette · 100 ml',
    origin: 'France',
    image: ASSETS.perfumeHermes,
    presentation: 'pedestal',
    notes: ['Grapefruit & Orange', 'Flint & Pepper', 'Cedar & Vetiver'],
    description:
      'A mineral-woody signature uniting bright citrus zest with warm cedar and flint. Curated within our international haute parfumerie selection alongside Amouage, Maison Francis Kurkdjian, and Dior.',
  },
  {
    id: 'azzaro-wanted',
    title: 'Wanted',
    house: 'Azzaro · Paris',
    category: 'Fragrance',
    subtitle: 'Eau de Toilette · Chrome Flacon',
    origin: 'France',
    image: ASSETS.perfumeAzzaroSilver,
    presentation: 'pedestal',
    notes: ['Lemon & Ginger', 'Guatemalan Cardamom', 'Tonka & Vetiver'],
    description:
      'Sculptural brushed-chrome craftsmanship housing a crisp, spicy amber composition designed for commanding daytime and evening presence.',
  },
  {
    id: 'azzaro-gold',
    title: 'Wanted Elixir Gold',
    house: 'Azzaro · Paris',
    category: 'Fragrance',
    subtitle: 'Eau de Parfum · Amber Reserve',
    origin: 'France',
    image: ASSETS.perfumeAzzaroGold,
    presentation: 'pedestal',
    notes: ['Warm Amber', 'Toffee & Woods', 'Smoked Vanilla'],
    description:
      'Rich burnished-gold glass encasing a deep nocturnal amber trail — selected for private gala evenings and unhurried gatherings.',
  },
  {
    id: 'corey-oxford-stride',
    title: 'Corey Cap-Toe Oxford',
    house: 'Tailored Footwear',
    category: 'Footwear',
    subtitle: 'Mid-Brown Hand-Burnished Calf',
    origin: 'Atelier Craft',
    image: ASSETS.oxfordStride,
    presentation: 'pedestal',
    notes: ['Goodyear-Inspired Silhouette', 'Patina Finish', 'Leather Sole'],
    description:
      'Shown in motion beneath finely creased charcoal wool trousers, this mid-brown cap-toe Oxford anchors both business diplomacy and ceremonial tailoring.',
  },
  {
    id: 'corey-oxford-profile',
    title: 'Oxford Profile Study',
    house: 'Tailored Footwear',
    category: 'Footwear',
    subtitle: 'Architectural Side Last',
    origin: 'Atelier Craft',
    image: ASSETS.oxfordSide,
    presentation: 'pedestal',
    notes: ['Closed Lacing', 'Stacked Heel', 'Hand-Shaded Toe'],
    description:
      'Clean closed-lacing lines and deep espresso burnishing across supple calfskin — balanced elegance designed to endure decades of wear.',
  },
  {
    id: 'chander-boot-side',
    title: 'Chander Side-Zip Boot',
    house: 'ALDO · Evening Edit',
    category: 'Footwear',
    subtitle: 'Black Smooth Leather',
    origin: 'Curated Selection',
    image: ASSETS.bootSide,
    presentation: 'pedestal',
    notes: ['Sculpted Ankle Profile', 'Clean Almond Toe', 'Stacked Block Heel'],
    description:
      'Sleek full-grain black calfskin boot featuring a low architectural heel and refined side-zip closure for tailored evening ensembles.',
  },
  {
    id: 'chander-boot-macro',
    title: 'Welt & Leather Grain',
    house: 'ALDO · Craft Detail',
    category: 'Footwear',
    subtitle: 'Macro Finish Study',
    origin: 'Curated Selection',
    image: ASSETS.bootMacroToe,
    presentation: 'pedestal',
    notes: ['Fine Stitchwork', 'Supple Calfskin', 'High-Buff Finish'],
    description:
      'An intimate macro view revealing natural grain depth, tight perimeter stitching, and mirror-buffed finish across the sculpted vamp.',
  },
  {
    id: 'couple-ceremony',
    title: 'Evening & Bridal Couture',
    house: 'DÉBONNAIRE Atelier',
    category: 'Couture & Reserve',
    subtitle: 'Bespoke Tuxedo & Silk Bow Gown',
    origin: 'Kampala Atelier',
    image: ASSETS.couplePortrait,
    presentation: 'full',
    objectPosition: 'center 14%',
    notes: ['Peak-Lapel Black Tie', 'Ivory Satin Sculpted Bow', 'Bespoke Fit'],
    description:
      'A celebration of timeless union and modern African distinction — pairing a razor-cut shawl-lapel tuxedo with an luminous champagne-ivory silk gown tailored to the silhouette.',
  },
  {
    id: 'reserve-membership',
    title: 'Lifestyle Reserve',
    house: 'DÉBONNAIRE Membership',
    category: 'Couture & Reserve',
    subtitle: 'Private Client Access · Est. 2026',
    origin: 'East & Southern Africa',
    image: ASSETS.reserveCard,
    presentation: 'card',
    notes: ['Private Styling', 'Priority Sourcing', 'Concierge Logistics'],
    description:
      'A conceptual brushed-burgundy membership emblem granting priority sourcing across global fashion houses, fragrance archives, private residences, and regional dispatch.',
  },
  {
    id: 'residence-salon',
    title: 'The Grand Living Salon',
    house: 'DÉBONNAIRE Residences',
    category: 'Residences',
    subtitle: 'Open-Plan Sanctuary & Dining',
    origin: 'Private Collection',
    image: ASSETS.residenceSalon,
    presentation: 'full',
    objectPosition: 'center center',
    notes: ['Hand-Woven Baskets', 'Warm Oak Joinery', 'Marble Centerpiece'],
    description:
      'An expansive private salon uniting contemporary architectural lines with warm timber cabinetry, sculptural African ceramics, and serene recessed lighting.',
  },
  {
    id: 'residence-canopy',
    title: 'The Canopy Suite',
    house: 'DÉBONNAIRE Residences',
    category: 'Residences',
    subtitle: 'Primary Bedroom Sanctuary',
    origin: 'Private Collection',
    image: ASSETS.residenceCanopy,
    presentation: 'full',
    objectPosition: 'center center',
    notes: ['Four-Poster Frame', 'Sheer Floor Drapes', 'Warm Camel Rug'],
    description:
      'Soft indirect ceiling glow and alabaster linen establish unhurried rest — tailored for diplomatic stays, bridal retreats, and executive travel.',
  },
  {
    id: 'residence-patio',
    title: 'The Courtyard Pavilion',
    house: 'DÉBONNAIRE Residences',
    category: 'Residences',
    subtitle: 'Indoor-Outdoor Terrace',
    origin: 'Private Collection',
    image: ASSETS.residencePatio,
    presentation: 'full',
    objectPosition: 'center center',
    notes: ['Folding Glass Doors', 'Artisan Wall Discs', 'Solid Teak Lounge'],
    description:
      'Seamless indoor-outdoor living framed by woven wall discs, lush greenery, and deep natural-timber lounge seating made for evening conversation.',
  },
  {
    id: 'residence-study',
    title: 'The Private Study',
    house: 'DÉBONNAIRE Residences',
    category: 'Residences',
    subtitle: 'Executive Lounge & Library',
    origin: 'Private Collection',
    image: ASSETS.residenceStudy,
    presentation: 'full',
    objectPosition: 'center center',
    notes: ['Charcoal Shutters', 'Timber Desk', 'Heritage Shelving'],
    description:
      'Quiet focus framed by louvered charcoal shutters, hand-loomed neutral cushions, and curated vessels arranged across full-height oak shelving.',
  },
  {
    id: 'residence-shutters',
    title: 'The Guest Suite',
    house: 'DÉBONNAIRE Residences',
    category: 'Residences',
    subtitle: 'Monochrome Texture Room',
    origin: 'Private Collection',
    image: ASSETS.residenceShutters,
    presentation: 'full',
    objectPosition: 'center center',
    notes: ['Louvered Wardrobes', 'Graphic Wall Weave', 'Oak Flooring'],
    description:
      'Tailored dark-timber shutters and woven monochrome accents bring understated poise to every private guest residence.',
  },
  {
    id: 'carry-burgundy',
    title: 'Reserve Carry-On · Burgundy',
    house: 'Tommy Hilfiger · Travel',
    category: 'Travel & Logistics',
    subtitle: 'Hard-Shell Cabin Spinner',
    origin: 'Global Transit',
    image: ASSETS.luggageCarryBurgundy,
    presentation: 'pedestal',
    notes: ['Gloss Polycarbonate', '360° Silent Wheels', 'Integrated Lock'],
    description:
      'Finished in rich oxblood burgundy echoing our Reserve identity — engineered for effortless departure across regional and international hubs.',
  },
  {
    id: 'carry-navy',
    title: 'Executive Carry-On · Navy',
    house: 'Tommy Hilfiger · Travel',
    category: 'Travel & Logistics',
    subtitle: 'Hard-Shell Cabin Spinner',
    origin: 'Global Transit',
    image: ASSETS.luggageCarryNavy,
    presentation: 'pedestal',
    notes: ['Deep Navy Shell', 'Telescopic Handle', 'Structured Interior'],
    description:
      'Crisp architectural ribbing in midnight navy with signature stripe detailing, prepared for private aviation and weekend diplomacy.',
  },
  {
    id: 'weekender-duffle',
    title: 'Signature Weekender',
    house: 'Tommy Hilfiger · Travel',
    category: 'Travel & Logistics',
    subtitle: 'Structured Navy Duffle',
    origin: 'Global Transit',
    image: ASSETS.luggageDuffle,
    presentation: 'pedestal',
    notes: ['Webbed Handles', 'Wide Cabin Opening', 'Tailored Silhouette'],
    description:
      'Generously proportioned soft-sided weekender crafted for rapid departures, overnight sanctuary stays, and curated wardrobe transport.',
  },
  {
    id: 'leather-backpack',
    title: 'Monogram Travel Pack',
    house: 'Tommy Hilfiger · Travel',
    category: 'Travel & Logistics',
    subtitle: 'Pebbled Grain · Gold Crest',
    origin: 'Global Transit',
    image: ASSETS.luggageBackpack,
    presentation: 'pedestal',
    notes: ['Pebbled Texture', 'Brushed Gold Emblem', 'Front Organizer'],
    description:
      'Refined midnight pebbled silhouette accented with a warm brushed-gold crest — built for seamless carry from executive lounge to city arrival.',
  },
];
