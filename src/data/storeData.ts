import { ASSETS } from './brandFilmData';

export type CurrencyCode = 'UGX' | 'USD' | 'GBP' | 'KES';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rate: number; decimals: number }> = {
  UGX: { symbol: 'UGX', rate: 1, decimals: 0 },
  USD: { symbol: 'USD', rate: 1 / 3700, decimals: 0 },
  GBP: { symbol: 'GBP', rate: 1 / 4700, decimals: 0 },
  KES: { symbol: 'KES', rate: 129 / 3700, decimals: 0 },
};

export function formatPrice(priceUgx: number, currency: CurrencyCode): string {
  const cfg = CURRENCY_RATES[currency];
  const converted = priceUgx * cfg.rate;
  return `${cfg.symbol} ${Math.round(converted).toLocaleString('en-US')}`;
}

export type AudienceFilter = 'All' | 'Men' | 'Women';
export type GiftFilter = 'All' | 'Him' | 'Her';
export type ProductDepartment =
  | 'Apparel'
  | 'Fragrance'
  | 'Footwear'
  | 'Travel'
  | 'Leather'
  | 'African Apparel'
  | 'Residences'
  | 'Couture';

export type AccessoryGroup = 'All' | 'Shoes' | 'Bags' | 'Leather';

export interface StoreProduct {
  id: string;
  brand: string;
  name: string;
  subtitle: string;
  department: ProductDepartment;
  accessoryGroup?: Exclude<AccessoryGroup, 'All'>;
  audience: 'Men' | 'Women' | 'Unisex';
  priceUgx: number | null; // null => Enquire only (e.g. Bespoke Couture / Residences / Reserve)
  multibuyPriceUgx?: number;
  pricePrefix?: string;
  image: string;
  imageFit: 'multiply-contain' | 'cover' | 'card' | 'monogram';
  gallery?: string[];
  galleryFits?: Array<'multiply-contain' | 'cover'>;
  objectPosition?: string;
  description: string;
  details: string[];
  featuredFragrance?: boolean;
  featuredTravel?: boolean;
  featuredGift?: boolean;
  giftTag?: 'Him' | 'Her' | 'Both';
}

export const STORE_PRODUCTS: StoreProduct[] = [
  // Fragrances
  {
    id: 'hermes-terre',
    brand: 'HERMÈS',
    name: "Terre d'Hermès",
    subtitle: 'Eau de Toilette · 100 ml',
    department: 'Fragrance',
    audience: 'Men',
    priceUgx: 540000,
    image: ASSETS.perfumeHermes,
    imageFit: 'multiply-contain',
    description:
      'A mineral-woody classic balancing bright grapefruit and orange zest with flint, pepper, cedar, and dry vetiver. Sourced authentic and presented with complimentary gift wrapping.',
    details: ['Eau de Toilette · 100 ml', 'Woody Mineral Family', 'Authentic House Supply'],
    featuredFragrance: true,
    featuredGift: true,
    giftTag: 'Him',
  },
  {
    id: 'azzaro-wanted',
    brand: 'AZZARO',
    name: 'Wanted',
    subtitle: 'Eau de Toilette · 50 ml / 100 ml',
    department: 'Fragrance',
    audience: 'Men',
    priceUgx: 322461,
    pricePrefix: 'From',
    image: ASSETS.perfumeAzzaroSilver,
    imageFit: 'multiply-contain',
    description:
      'Sculptural brushed-chrome flacon holding bright lemon, ginger, Guatemalan cardamom, and warm tonka bean.',
    details: ['Eau de Toilette · 50 / 100 ml', 'Spicy Woody Citrus', 'Signature Chrome Flacon'],
    featuredFragrance: true,
  },
  {
    id: 'azzaro-wanted-gold',
    brand: 'AZZARO',
    name: 'Wanted Elixir Gold',
    subtitle: 'Eau de Parfum · 100 ml',
    department: 'Fragrance',
    audience: 'Unisex',
    priceUgx: 495000,
    image: ASSETS.perfumeAzzaroGold,
    imageFit: 'multiply-contain',
    description:
      'Burnished gold and smoked amber glass housing a rich nocturnal blend of spiced amber, roasted woods, and smooth vanilla.',
    details: ['Eau de Parfum · 100 ml', 'Warm Amber Woody', 'Evening Edition'],
    featuredFragrance: true,
    featuredGift: true,
    giftTag: 'Both',
  },
  {
    id: 'debonnaire-discovery-hermes',
    brand: 'HERMÈS · PRIVATE EDIT',
    name: "Terre d'Hermès Reserve Gift Box",
    subtitle: 'Presentation Flacon · Gift Wrapped',
    department: 'Fragrance',
    audience: 'Women',
    priceUgx: 615000,
    image: ASSETS.perfumeHermes,
    imageFit: 'multiply-contain',
    description:
      'Curated gift presentation with signature burgundy ribbon wrapping and a personalized note card for Kampala, Kigali, or Nairobi delivery.',
    details: ['Gift Boxed Edition', 'Complimentary Wrapping', 'East Africa Delivery'],
    featuredFragrance: true,
    featuredGift: true,
    giftTag: 'Her',
  },

  // Footwear
  {
    id: 'corey-oxford-stride',
    brand: 'DÉBONNAIRE ATELIER',
    name: 'Corey Cap-Toe Oxford',
    subtitle: 'Mid-brown burnished calf · On-foot',
    department: 'Footwear',
    accessoryGroup: 'Shoes',
    audience: 'Men',
    priceUgx: 1247104,
    image: ASSETS.oxfordStride,
    imageFit: 'multiply-contain',
    description:
      'Refined closed-lacing cap-toe Oxford crafted in hand-burnished mid-brown leather — balanced to anchor tailored charcoal trousers and formal attire.',
    details: ['Hand-Burnished Calfskin', 'Closed Cap-Toe Lacing', 'Leather Outsole'],
    featuredGift: true,
    giftTag: 'Him',
  },
  {
    id: 'corey-oxford-profile',
    brand: 'DÉBONNAIRE ATELIER',
    name: 'Corey Oxford · Side Study',
    subtitle: 'Espresso patina leather',
    department: 'Footwear',
    accessoryGroup: 'Shoes',
    audience: 'Men',
    priceUgx: 1247104,
    image: ASSETS.oxfordSide,
    imageFit: 'multiply-contain',
    description:
      'Architectural profile displaying supple calfskin curves, finely stacked heel, and subtle espresso hand-shading along the toe cap.',
    details: ['Architectural Last', 'Stacked Leather Heel', 'Sizes EU 40–46'],
  },
  {
    id: 'chander-boot-black',
    brand: 'ALDO',
    name: 'Chander Side-Zip Boot',
    subtitle: 'Black smooth leather',
    department: 'Footwear',
    accessoryGroup: 'Shoes',
    audience: 'Men',
    priceUgx: 685000,
    image: ASSETS.bootSide,
    imageFit: 'multiply-contain',
    description:
      'Sleek minimalist ankle boot with refined almond toe, concealed inner zipper, and low block heel for effortless evening tailoring.',
    details: ['Full-Grain Smooth Leather', 'Inner Side Zipper', 'Cushioned Pillow Walk'],
  },
  {
    id: 'chander-boot-detail',
    brand: 'ALDO',
    name: 'Chander Boot · Macro Pair',
    subtitle: 'Overhead finish & stitch study',
    department: 'Footwear',
    accessoryGroup: 'Shoes',
    audience: 'Men',
    priceUgx: 685000,
    image: ASSETS.bootTopPair,
    imageFit: 'multiply-contain',
    description:
      'Top-down studio view capturing symmetric last shaping, fine welt stitching, and brushed metallic zipper pulls.',
    details: ['Symmetrical Last', 'Twin Metallic Zips', 'Complimentary Dust Bag'],
  },

  // Leather Goods
  {
    id: 'creed-leather-wallet-white',
    brand: 'CREED',
    name: 'Leather Sample Wallet · Ivory',
    subtitle: 'Grained leather · Travel organizer',
    department: 'Leather',
    accessoryGroup: 'Leather',
    audience: 'Women',
    priceUgx: 420000,
    image: '/assets/aistudio/creed_wallet_white_closed.webp',
    gallery: [
      '/assets/aistudio/creed_wallet_white_closed.webp',
      '/assets/aistudio/creed_wallet_white_open.webp',
    ],
    galleryFits: ['cover', 'cover'],
    imageFit: 'cover',
    objectPosition: 'center center',
    description:
      'Structured ivory grained-leather pocket wallet engineered to carry sample vials, cards, and travel essentials with quiet House crest detailing.',
    details: ['Grained Leather Exterior', 'Multi-Slot Interior', 'Presentation Boxed'],
    featuredGift: true,
    giftTag: 'Her',
  },
  {
    id: 'creed-leather-wallet-open',
    brand: 'CREED',
    name: 'Leather Card & Vial Folio',
    subtitle: 'Ivory grain · Interior edition',
    department: 'Leather',
    accessoryGroup: 'Leather',
    audience: 'Unisex',
    priceUgx: 445000,
    image: '/assets/aistudio/creed_wallet_white_open.webp',
    gallery: [
      '/assets/aistudio/creed_wallet_white_open.webp',
      '/assets/aistudio/creed_wallet_white_closed.webp',
    ],
    galleryFits: ['cover', 'cover'],
    imageFit: 'cover',
    objectPosition: 'center center',
    description:
      'Flat-folding leather folio pairing tonal stitching with snug elastic compartments suited for weekend departures and evening gifting.',
    details: ['Tonal Edge Stitching', 'Compact Cabin Profile', 'Complimentary Wrapping'],
  },
  {
    id: 'debonnaire-bespoke-belt',
    brand: 'DÉBONNAIRE ATELIER',
    name: 'Full-Grain Dress Belt Commission',
    subtitle: 'Custom length · Brushed buckle',
    department: 'Leather',
    accessoryGroup: 'Leather',
    audience: 'Men',
    priceUgx: null,
    image: ASSETS.bootMacroToe,
    imageFit: 'cover',
    description:
      'Hand-finished calfskin dress belts cut to your waist measurement in espresso, cognac, or smooth black to match your Oxford and boot wardrobe.',
    details: ['Full-Grain Calfskin', 'Custom Length Cut', 'Brushed Palladium or Gold Buckle'],
  },

  // Travel & Accessories
  {
    id: 'th-carry-burgundy',
    brand: 'TOMMY HILFIGER',
    name: 'Burgundy Hard-Shell Carry-On',
    subtitle: 'Cabin spinner · Oxblood gloss',
    department: 'Travel',
    accessoryGroup: 'Bags',
    audience: 'Unisex',
    priceUgx: 1380000,
    image: ASSETS.luggageCarryBurgundy,
    imageFit: 'multiply-contain',
    description:
      'Finished in rich oxblood burgundy echoing the DÉBONNAIRE Reserve palette — engineered with four silent spinner wheels and integrated lock.',
    details: ['Cabin Size 55 cm', '360° Silent Spinners', 'Integrated TSA Lock'],
    featuredTravel: true,
    featuredGift: true,
    giftTag: 'Her',
  },
  {
    id: 'th-carry-navy',
    brand: 'TOMMY HILFIGER',
    name: 'Executive Navy Carry-On',
    subtitle: 'Cabin spinner · Midnight gloss',
    department: 'Travel',
    accessoryGroup: 'Bags',
    audience: 'Men',
    priceUgx: 1380000,
    image: ASSETS.luggageCarryNavy,
    imageFit: 'multiply-contain',
    description:
      'Structured midnight navy hard-shell cabin case featuring ribbed reinforcement and signature stripe detailing for regional business transit.',
    details: ['Cabin Size 55 cm', 'Telescopic Aluminum Handle', 'Structured Divider'],
    featuredTravel: true,
  },
  {
    id: 'th-weekender-duffle',
    brand: 'TOMMY HILFIGER',
    name: 'Signature Weekender Duffle',
    subtitle: 'Navy structured travel bag',
    department: 'Travel',
    accessoryGroup: 'Bags',
    audience: 'Unisex',
    priceUgx: 845000,
    image: ASSETS.luggageDuffle,
    imageFit: 'multiply-contain',
    description:
      'Generous overhead-cabin weekender fitted with signature webbed straps and wide zip aperture for effortless overnight departures.',
    details: ['Cabin Friendly', 'Reinforced Webbed Straps', 'Padded Interior Base'],
    featuredTravel: true,
  },
  {
    id: 'th-leather-backpack',
    brand: 'TOMMY HILFIGER',
    name: 'Monogram Pebbled Backpack',
    subtitle: 'Midnight navy · Gold TH crest',
    department: 'Travel',
    accessoryGroup: 'Leather',
    audience: 'Women',
    priceUgx: 720000,
    image: ASSETS.luggageBackpack,
    imageFit: 'multiply-contain',
    description:
      'Supple pebbled navy exterior paired with brushed gold hardware and a dedicated front organizer crafted for airport lounge to city arrival.',
    details: ['Pebbled Texture Finish', 'Brushed Gold Hardware', 'Zip Front Organizer'],
    featuredTravel: true,
  },

  // African Apparel & Heritage Couture
  {
    id: 'african-courtyard-white-robe',
    brand: 'DÉBONNAIRE HERITAGE',
    name: 'Ivory Ceremonial Drape & Staff',
    subtitle: 'Woven geometric sash · Courtyard edit',
    department: 'African Apparel',
    audience: 'Men',
    priceUgx: null,
    image: '/assets/aistudio/Elegant_Courtyard_Portrait_in_White_Robes-1_a50fa4cb.png',
    imageFit: 'cover',
    objectPosition: 'center 10%',
    description:
      'Tailored ivory ceremonial robe draped with a crisp geometric black-and-white sash, finished with beaded collar accents and a matching patterned walking staff.',
    details: ['Made-to-Measure Drape', 'Hand-Woven Geometric Trim', 'Kampala, Kigali & Nairobi Fittings'],
  },
  {
    id: 'african-courtyard-noir-silver',
    brand: 'DÉBONNAIRE HERITAGE',
    name: 'Noir & Silver Umushanana',
    subtitle: 'Metallic jacquard · Sheer bodice',
    department: 'African Apparel',
    audience: 'Women',
    priceUgx: null,
    image: '/assets/aistudio/Elegant_Courtyard_Gown_Portrait-1_2f2a72f6.png',
    imageFit: 'cover',
    objectPosition: 'center 10%',
    description:
      'Sculpted evening umushanana pairing an architectural sheer-striped bodice with swirling silver-and-noir metallic brocade draped gracefully for galas and introductions.',
    details: ['Bespoke Gown Tailoring', 'Metallic Jacquard Drape', 'Allow 2–4 Weeks Finishing'],
  },
  {
    id: 'african-courtyard-rose-drape',
    brand: 'DÉBONNAIRE HERITAGE',
    name: 'Rose Silk & Lace Umushanana',
    subtitle: 'Beaded blush gown · Luminous drape',
    department: 'African Apparel',
    audience: 'Women',
    priceUgx: null,
    image: '/assets/aistudio/Elegant_Courtyard_Portrait_in_Rose_Drapes-2_96e2de3e.png',
    imageFit: 'cover',
    objectPosition: 'center 10%',
    description:
      'Hand-beaded blush floral lace fitted gown swept beneath luminous rose-pink silk draping secured at the shoulder with tonal floral embellishment.',
    details: ['Hand-Beaded Lace Bodice', 'Flowing Rose Silk Wrap', 'Bridal & Ceremonial Commissions'],
  },
  {
    id: 'african-studio-regal-robe',
    brand: 'DÉBONNAIRE HERITAGE',
    name: 'Regal White Robe · Studio Edit',
    subtitle: 'Ceremonial tailoring · Bespoke sash',
    department: 'African Apparel',
    audience: 'Men',
    priceUgx: null,
    image: '/assets/aistudio/Regal_Traditional_Portrait_with_Staff_171fef21.png',
    imageFit: 'cover',
    objectPosition: 'center 10%',
    description:
      'Formal studio study of our signature crisp white draped ceremonial ensemble, uniting structured shirting beneath pleated East African drapery and artisan staff.',
    details: ['Custom Collar & Sleeve Fit', 'Pleated Ceremonial Wrap', 'Monogram & Embroidery Options'],
  },
  {
    id: 'african-royal-cobalt-umushanana',
    brand: 'DÉBONNAIRE HERITAGE',
    name: 'Royal Cobalt & Rose-Gold Umushanana',
    subtitle: 'Hand-sequined tulle · Sheer cobalt drape',
    department: 'African Apparel',
    audience: 'Women',
    priceUgx: null,
    image: '/assets/aistudio/Sharevv_5c8a1bf3.webp',
    imageFit: 'cover',
    objectPosition: 'center 18%',
    gallery: [
      '/assets/aistudio/Sharevv_5c8a1bf3.webp',
      '/assets/aistudio/Share_4f3e8f6f.webp',
    ],
    galleryFits: ['cover', 'cover'],
    description:
      'Midnight-royal cobalt umushanana combining a flowing sheer shoulder drape with an intricately hand-sequined and rose-gold beaded skirt. Staged in our dark atelier studio with a matching folded textile study.',
    details: ['Hand-Sequined & Beaded Skirt', 'Sheer Cobalt Shoulder Drape', 'Made-to-Measure Finishing'],
  },
  {
    id: 'african-crimson-embroidered-umushanana',
    brand: 'DÉBONNAIRE HERITAGE',
    name: 'Crimson Botanical Umushanana',
    subtitle: 'Embroidered fern lace & ruby crystals · Full set',
    department: 'African Apparel',
    audience: 'Women',
    priceUgx: null,
    image: '/assets/aistudio/Embroidered_Umukenyero_Umushanana_Imvutano_full_set_with_Top_and_Jewelry_f548f1d6.webp',
    imageFit: 'cover',
    objectPosition: 'center 18%',
    gallery: [
      '/assets/aistudio/Embroidered_Umukenyero_Umushanana_Imvutano_full_set_with_Top_and_Jewelry_f548f1d6.webp',
      '/assets/aistudio/s-l960_21c3b329.webp',
    ],
    galleryFits: ['cover', 'cover'],
    description:
      'Deep crimson ceremonial umukenyero-umushanana crafted in sheer tonal botanical lace embroidered with fern motifs and accented with faceted ruby crystal beads. Available as a complete ensemble with matching top and jewelry.',
    details: ['Botanical Leaf Embroidery', 'Faceted Ruby Crystal Accents', 'Full Set with Top & Jewelry'],
  },

  // Residences (Luxury Accommodation)
  {
    id: 'residence-salon',
    brand: 'DÉBONNAIRE RESIDENCES',
    name: 'The Grand Living Salon',
    subtitle: 'Open-plan sanctuary & dining',
    department: 'Residences',
    audience: 'Unisex',
    priceUgx: null,
    image: ASSETS.residenceSalon,
    imageFit: 'cover',
    description:
      'Expansive private residence uniting contemporary architectural poise, curated African ceramics, warm oak shelving, and marble surfaces.',
    details: ['Private Concierge Hosting', 'Full Dining & Lounge', 'Kampala & Regional Stays'],
  },
  {
    id: 'residence-canopy',
    brand: 'DÉBONNAIRE RESIDENCES',
    name: 'The Canopy Suite',
    subtitle: 'Primary bedroom sanctuary',
    department: 'Residences',
    audience: 'Unisex',
    priceUgx: null,
    image: ASSETS.residenceCanopy,
    imageFit: 'cover',
    description:
      'Soft ivory four-poster framing, sheer full-height drapery, and warm indirect ceiling lighting tailored for unhurried rest.',
    details: ['King Canopy Suite', 'Private Dressing Desk', 'Evening Turndown Service'],
  },
  {
    id: 'residence-patio',
    brand: 'DÉBONNAIRE RESIDENCES',
    name: 'The Courtyard Pavilion',
    subtitle: 'Indoor-outdoor woven terrace',
    department: 'Residences',
    audience: 'Unisex',
    priceUgx: null,
    image: ASSETS.residencePatio,
    imageFit: 'cover',
    description:
      'Folding glass doors open onto a serene teak lounge framed by hand-woven African wall discs and lush botanical accents.',
    details: ['Private Terrace Lounge', 'Hand-Woven Wall Art', 'Bespoke Hosting Ready'],
  },
  {
    id: 'residence-study',
    brand: 'DÉBONNAIRE RESIDENCES',
    name: 'The Private Study',
    subtitle: 'Executive lounge & library',
    department: 'Residences',
    audience: 'Unisex',
    priceUgx: null,
    image: ASSETS.residenceStudy,
    imageFit: 'cover',
    description:
      'Quiet workspace lined with louvered charcoal shutters, solid timber desk, and curated vessels arranged across full-height oak joinery.',
    details: ['Louvered Privacy Shutters', 'Executive Work Desk', 'Quiet Wing Access'],
  },

  // Couture & Reserve
  {
    id: 'couture-ceremony',
    brand: 'DÉBONNAIRE COUTURE',
    name: 'Black-Tie & Ivory Bow Gown',
    subtitle: 'Bespoke ceremony pair',
    department: 'Couture',
    audience: 'Unisex',
    priceUgx: null,
    image: ASSETS.couplePortrait,
    imageFit: 'cover',
    objectPosition: 'center 14%',
    description:
      'Individually tailored shawl-lapel tuxedo paired with a sculpted champagne-ivory silk bow gown celebrating modern African distinction.',
    details: ['Private Measurements', 'Kampala & Nairobi Fittings', 'Made to Occasion'],
  },
  {
    id: 'reserve-card',
    brand: 'DÉBONNAIRE RESERVE',
    name: 'Lifestyle Reserve Membership',
    subtitle: 'Concept access · Est. 2026',
    department: 'Couture',
    audience: 'Unisex',
    priceUgx: null,
    image: ASSETS.reserveCard,
    imageFit: 'card',
    description:
      'Private client access connecting you directly to international luxury houses, fragrance curation, luxury accommodation, and regional logistics.',
    details: ['Priority Sourcing', 'Concierge Logistics', 'Invitation Inquiries Open'],
  },
];

export interface HeroSlide {
  id: string;
  eyebrow: string;
  headline: string;
  description: string;
  image: string;
  objectPosition?: string;
  layout?: 'full' | 'membership';
  ctaPrimary: string;
  ctaSecondary: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'gifts',
    eyebrow: 'THE CURATED EDIT',
    headline: 'Gifts of Distinction',
    description:
      'Discover considered expressions in fragrance, Jermyn Street shirting, tailored footwear, African couture, and private residences across East Africa.',
    image: ASSETS.couplePortrait,
    objectPosition: 'center 16%',
    layout: 'full',
    ctaPrimary: 'Shop Collection',
    ctaSecondary: 'Watch Brand Film',
  },
  {
    id: 'membership',
    eyebrow: 'THE QUALITY OF LIFESTYLE CARD',
    headline: 'Lifestyle Reserve',
    description:
      'One private membership card uniting tiered privileges, regional tourism & health partner access, reloadable gift cards, and year-round member savings.',
    image: ASSETS.reserveCard,
    objectPosition: 'center center',
    layout: 'membership',
    ctaPrimary: 'Explore Card Tiers',
    ctaSecondary: 'Watch Brand Film',
  },
  {
    id: 'sanctuary',
    eyebrow: 'LUXURY ACCOMMODATION',
    headline: 'Quiet Sanctuaries',
    description:
      'Architect-designed private suites and salons uniting warm ivory calm, dark timber craft, and contemporary African heritage.',
    image: ASSETS.residenceSalon,
    objectPosition: 'center center',
    layout: 'full',
    ctaPrimary: 'Explore Residences',
    ctaSecondary: 'Watch Brand Film',
  },
  {
    id: 'logistics',
    eyebrow: 'EAST & SOUTHERN AFRICA',
    headline: 'Closer Than Ever',
    description:
      'You no longer have to travel to London, Paris, Milan, or Dubai to experience the world’s most distinguished luxury houses.',
    image: ASSETS.residencePatio,
    objectPosition: 'center center',
    layout: 'full',
    ctaPrimary: 'Shop Accessories',
    ctaSecondary: 'Watch Brand Film',
  },
];

export interface JournalSection {
  heading: string;
  paragraphs?: string[];
  subsections?: { heading: string; paragraphs: string[] }[];
  list?: { label: string; text: string }[];
  items?: { title: string; text: string }[];
}

export interface JournalArticle {
  id: string;
  date: string;
  edition: string;
  location: string;
  byline: string;
  readTime: string;
  category: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  pullQuote?: string;
  plateCaption?: string;
  image: string;
  objectPosition?: string;
  paragraphs: string[];
  sections?: JournalSection[];
  closingLine?: string;
  closingTagline?: string;
  editorialNote?: string;
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'art-of-rwandan-dress-royal-heritage',
    date: '22 DECEMBER 2026',
    edition: 'Vol. IV · No. 13 · Cover Feature',
    location: 'RWANDA & GREAT LAKES',
    byline: 'By the Editorial Desk',
    readTime: '9 min read',
    category: 'HERITAGE & COUTURE',
    title: 'The Art of Rwandan Dress: From Royal Heritage to Contemporary Elegance',
    subtitle:
      "An exploration of Rwanda's traditional attire, the stories woven into its fabrics, and the enduring elegance of the umushanana.",
    excerpt:
      "From pre-colonial impuzu barkcloth, treated hides, and Intore regalia to the contemporary umushanana and imigongo-inspired tailoring — tracing Rwanda's living tradition of dress.",
    pullQuote:
      'Some garments make a statement. Others carry a legacy. The finest expressions of African elegance do both.',
    plateCaption:
      'Cover Plate — Traditional Rwandan ceremonial drape and rose silk umushanana overlooking the sunlit hills.',
    image: '/assets/aistudio/Traditional_couple_by_sunlit_hills_f1693752.png',
    objectPosition: '76% 12%',
    paragraphs: [
      'Before the graceful movement of silk, chiffon and flowing shoulder sashes became synonymous with Rwandan weddings and national celebrations, clothing in Rwanda told a different story. It was a language of identity, heritage and social standing, expressed through the materials people wore, the way they draped them and the craftsmanship behind every garment.',
      'Long before fashion became an expression of personal style, what one wore could communicate age, marital status, occupation and position within society. From the earthy textures of barkcloth and animal hides to the fluid silhouettes of contemporary ceremonial garments, Rwandan dress has undergone a remarkable transformation while retaining a powerful connection to its cultural roots.',
      'At the centre of this evolution is a tradition of dressing that values grace, dignity and the art of presentation.',
    ],
    sections: [
      {
        heading: '1. Before Silk and Chiffon: The Foundations of Rwandan Dress',
        paragraphs: [
          'To understand traditional Rwandan fashion, one must first appreciate the relationship between the people, their environment and the materials available to them.',
          'In pre-colonial Rwanda, clothing was largely fashioned from natural resources. Two materials played particularly important roles: barkcloth and treated animal hides.',
        ],
        subsections: [
          {
            heading: 'Impuzu: The Art of Barkcloth',
            paragraphs: [
              'Among the most distinctive traditional textiles was impuzu, made from the inner bark of the indigenous fig tree, commonly known as umuvumu.',
              'The process required patience and considerable craftsmanship. Artisans harvested the bark, softened it through steaming and repeatedly beat it with wooden mallets until it became a pliable material suitable for clothing.',
              'The resulting textile carried an earthy reddish-brown appearance and was used in garments worn by both men and women. Its association with royal and elite settings also gave it particular cultural significance.',
              'Impuzu was more than a practical covering. It represented an indigenous textile tradition in which knowledge, craftsmanship and the natural environment came together to create something distinctly Rwandan.',
            ],
          },
          {
            heading: 'Animal Hides: Clothing Shaped by Cattle Culture',
            paragraphs: [
              'Cattle occupied an important place in Rwandan society, influencing economic life, social relationships and cultural expression. Their importance extended into clothing and leather craftsmanship.',
              "Treated cowhide, calfskin and goatskin were used to produce garments and accessories. Women's traditional dress included leather wraps such as inkanda, while lighter hides were associated with other forms of everyday attire.",
              'Men also wore practical leather garments suited to movement and the demands of agricultural and pastoral life.',
              'The quality of materials, finishing and accompanying accessories could communicate social distinction. Handcrafted leather sandals, belts and other adornments formed part of this broader tradition.',
            ],
          },
          {
            heading: 'The Intore: Dressing for Honour and Performance',
            paragraphs: [
              'Perhaps nowhere was the relationship between clothing, identity and status more visibly expressed than in the regalia associated with the Intore.',
              "The Intore were celebrated royal warriors and performers whose disciplined movements, ceremonial dances and distinctive presentation formed an important part of Rwanda's cultural heritage.",
              'Their attire could include animal-skin elements, decorative chest straps, ankle bells known as amayugi and elaborate fibre headdresses.',
              'Every element contributed to a recognisable ceremonial appearance. Clothing was not simply worn; it was part of a larger performance of discipline, identity and cultural pride.',
            ],
          },
        ],
      },
      {
        heading: '2. A Changing Wardrobe: The Arrival of New Fabrics',
        paragraphs: [
          'Fashion rarely develops in isolation. As trade networks expanded across the Great Lakes region during the nineteenth and twentieth centuries, new textiles and techniques gradually influenced the way Rwandans dressed.',
          'Cotton and other imported fabrics introduced possibilities that traditional materials could not always provide. They offered different textures, colours, weights and finishes.',
          'Rather than abandoning established ways of dressing, Rwandans adapted familiar draping traditions to these new materials.',
          'This transition helped shape the formal silhouettes that have become closely associated with contemporary Rwandan ceremonial attire.',
          'The important change was not simply the introduction of new fabrics. It was the way those fabrics were incorporated into an existing cultural vocabulary of dressing.',
        ],
        subsections: [
          {
            heading: "The Women's Umushanana: An Expression of Grace",
            paragraphs: [
              'Few garments are as recognisable in Rwandan cultural fashion as the umushanana.',
              'Its elegant silhouette is defined by layers of fabric arranged around the body, with a flowing skirt and a long sash draped over the shoulder.',
              'The ensemble creates movement without sacrificing structure. Its beauty lies partly in the relationship between the fabric, the wearer and the manner in which the garment is arranged.',
              "Over time, lighter imported textiles transformed the garment's appearance. Cotton, silk-like materials, chiffon and other flowing fabrics introduced greater possibilities for colour, texture and movement.",
              'Today, the umushanana is particularly prominent at weddings, cultural celebrations and other important occasions.',
              'Modern interpretations range from traditional white and cream ensembles to richly coloured garments featuring embroidery, lace, decorative borders and contemporary tailoring.',
              'Yet the essential appeal remains: an elegant silhouette that celebrates heritage without being confined to the past.',
            ],
          },
          {
            heading: "Men's Ceremonial Attire: The Elegance of the Drape",
            paragraphs: [
              "Traditional Rwandan men's ceremonial dress offers a complementary expression of dignity and restraint.",
              'Formal ensembles may combine long tunics, shirts and carefully arranged wraps, creating a silhouette that emphasises proportion, simplicity and presentation.',
              'The choice of fabric, the arrangement of the garment and the accessories all contribute to the finished appearance.',
              'Contemporary interpretations have introduced new tailoring possibilities while retaining the appeal of traditional draping.',
              "The result is an approach to men's ceremonial fashion that demonstrates how cultural identity can be expressed through understated elegance.",
            ],
          },
        ],
      },
      {
        heading: '3. Beyond Clothing: The Meaning Behind the Garments',
        paragraphs: [
          'Traditional Rwandan dress is inseparable from the occasions on which it is worn.',
          'At gusaba, the traditional marriage introduction ceremony, clothing becomes part of an important cultural experience. The garments, colours and presentation contribute to the dignity of the occasion.',
          'At weddings, church celebrations and national cultural events, traditional attire provides an opportunity for individuals and families to express their connection to Rwandan heritage.',
          'The umushanana, in particular, has become a powerful visual expression of cultural identity.',
          'Its continued popularity across generations demonstrates that traditional clothing does not have to remain confined to museums, historical photographs or ceremonial performances.',
          'It can remain a living part of everyday cultural consciousness, adapted to changing tastes while preserving its significance.',
        ],
      },
      {
        heading: '4. The Contemporary Revival: Where Heritage Meets Design',
        paragraphs: [
          'One of the most exciting developments in Rwandan fashion is the renewed interest in translating traditional cultural expressions into contemporary design.',
          "Today's designers are exploring new fabrics, silhouettes, finishing techniques and combinations of traditional and modern elements.",
          'A garment may draw inspiration from the traditional drape while incorporating contemporary tailoring. A formal tunic may feature carefully considered embroidery. Accessories may reinterpret familiar cultural motifs through modern materials and craftsmanship.',
          'The artistic tradition of imigongo offers another compelling source of inspiration.',
          'Recognised for its distinctive geometric patterns, imigongo is traditionally associated with decorative art created using cow dung, which is shaped and finished into striking raised designs.',
          'Its visual language has influenced contemporary creative expression, including fashion and interior design.',
          'Such reinterpretations demonstrate the possibilities that emerge when designers approach heritage as a source of creative inspiration rather than a fixed historical reference.',
        ],
      },
      {
        heading: '5. The Future of Rwandan Elegance',
        paragraphs: [
          'The story of Rwandan dress is ultimately a story of continuity.',
          'The materials have changed. The techniques have evolved. New designers have introduced fresh interpretations. Yet the desire to express identity, dignity and beauty through clothing remains.',
          'The contemporary umushanana is an excellent example of this relationship between tradition and modernity. It can be made from contemporary fabrics, styled with modern accessories and adapted to individual preferences while retaining a recognisable cultural identity.',
          "For the modern African wardrobe, this represents something particularly valuable: the ability to embrace international fashion influences without losing a connection to one's cultural heritage.",
          'At DÉBONNAIRE, we believe that the most compelling expressions of style are those that carry meaning beyond appearance.',
          'Rwandan traditional attire reminds us that elegance is not simply about the fabric, the silhouette or the occasion. It is also about the stories, craftsmanship and cultural memory that accompany what we wear.',
        ],
      },
    ],
    closingLine:
      'Some garments make a statement. Others carry a legacy. The finest expressions of African elegance do both.',
    closingTagline: 'DÉBONNAIRE — Dress with distinction. Wear a legacy.',
    editorialNote:
      'Editorial note: Historical terminology, garment classifications and specific regional influences should be reviewed with a Rwandan cultural historian or traditional dress specialist before publication. The article is an editorial interpretation, not an academic historical record.',
  },
  {
    id: 'art-of-african-traditional-dress',
    date: '22 DECEMBER 2026',
    edition: 'Vol. IV · No. 13 · Article 01',
    location: 'EAST & SOUTHERN AFRICA',
    byline: 'By the Editorial Desk',
    readTime: '6 min read',
    category: 'HERITAGE & CULTURE',
    title: 'The Art of African Traditional Dress: A Continent Woven in Stories',
    subtitle: 'Every garment has a story. Across Africa, some of those stories have been told for centuries.',
    excerpt:
      'From Rwanda’s Umushanana and Uganda’s Gomesi to Kente, Aso Oke, and Habesha Kemis — how African garments became a living language of identity, craft, and continuity.',
    pullQuote:
      'DÉBONNAIRE — Heritage is not left behind. It is worn forward.',
    plateCaption:
      'Editorial Plate 01 — Ceremonial white draped ensemble with geometric trim and carved staff.',
    image: '/assets/aistudio/Elegant_Courtyard_Portrait_in_White_Robes-1_a50fa4cb.png',
    objectPosition: 'center 10%',
    paragraphs: [
      'Imagine a celebration somewhere in Africa.',
      'The sound of traditional music fills the air. Families gather, generations meet, and the occasion becomes an expression of belonging. Among the guests, garments of extraordinary colour, texture and craftsmanship create a visual language of their own.',
      'A woven cloth, a carefully arranged sash, an embroidered neckline or a string of handmade beads can communicate something that words cannot always capture.',
      'This is the world of African traditional apparel.',
    ],
    sections: [
      {
        heading: 'When Clothing Became a Language',
        paragraphs: [
          'Long before contemporary fashion houses and international runways, African communities had developed sophisticated traditions of dress and personal adornment.',
          'Clothing was shaped by geography, available materials, craftsmanship, trade and cultural practices. Across different societies, people transformed plant fibres, animal skins, bark cloth and handwoven textiles into garments that served practical, social and ceremonial purposes.',
          'In many communities, clothing also communicated identity.',
          'The choice of fabric, the arrangement of a garment, the colours selected and the accessories worn could reflect age, marital status, community affiliation, social position or the significance of an occasion.',
          'These were not simply aesthetic decisions. They were expressions of a society’s values and collective memory.',
        ],
      },
      {
        heading: 'A Continent of Distinctive Traditions',
        paragraphs: [
          'Africa’s fashion heritage cannot be reduced to a single style. It is a collection of distinctive traditions, each with its own history and artistic vocabulary.',
          'In Rwanda, the Umushanana is recognised for its graceful draping and ceremonial significance.',
          'In Uganda, the Gomesi carries a distinctive silhouette, with its structured shoulders, square neckline and sash.',
          'In Ghana, Kente weaving represents generations of textile artistry, particularly within Akan and Asante traditions.',
          'In Nigeria, Yoruba Aso Oke demonstrates the sophistication of handwoven textiles and their place in important social occasions.',
          'In Ethiopia, the Habesha Kemis reflects an elegant tradition of cotton dressmaking and decorative woven borders.',
          'Further south, the beadwork and traditional attire of South Africa’s diverse communities demonstrate the relationship between clothing, identity and artistic expression.',
          'Each garment tells a different story. Together, they reveal the remarkable diversity of African fashion.',
        ],
      },
      {
        heading: 'The Hands Behind the Heritage',
        paragraphs: [
          'Behind every traditional garment is a history of making.',
          'There are the weavers who understand how individual threads become intricate patterns. The artisans who master embroidery and beadwork. The designers who understand how fabric should fall, fold and move. And the families who pass these skills and traditions from one generation to another.',
          'Craftsmanship is central to the cultural value of traditional apparel.',
          'A garment is not merely the finished product. It is also the accumulated knowledge, patience and creativity that made it possible.',
        ],
      },
      {
        heading: 'From Tradition to Contemporary Fashion',
        paragraphs: [
          'The twentieth century brought significant changes to African clothing as imported textiles, Western fashion and new manufacturing methods became increasingly influential.',
          'Many traditional garments moved away from everyday wardrobes and became more closely associated with weddings, cultural celebrations and formal occasions.',
          'Yet the traditions survived.',
          'Today, a new generation of African designers is drawing inspiration from indigenous textiles, traditional silhouettes, historical techniques and cultural forms of adornment.',
          'They are combining these influences with contemporary tailoring, innovative materials and modern design approaches.',
          'The result is an exciting fashion landscape in which heritage is not simply preserved as history. It is continually reinterpreted.',
        ],
      },
      {
        heading: 'The DÉBONNAIRE Perspective',
        paragraphs: [
          'At DÉBONNAIRE, we believe that appreciating a garment begins with understanding its story.',
          'African traditional apparel represents an extraordinary creative legacy. Its value lies not only in appearance, but also in the cultural knowledge, craftsmanship and identity embedded within it.',
          'We celebrate the designers, artisans and communities keeping these traditions alive while creating new expressions of African elegance.',
          'Because fashion is more meaningful when we understand where it comes from.',
        ],
      },
    ],
    closingLine: 'DÉBONNAIRE — Heritage is not left behind. It is worn forward.',
  },
  {
    id: 'umushanana-rwandan-dress',
    date: '22 DECEMBER 2026',
    edition: 'Vol. IV · No. 13 · Article 02',
    location: 'KIGALI, RWANDA',
    byline: 'By the Editorial Desk',
    readTime: '6 min read',
    category: 'CULTURAL ARCHIVE',
    title: "Umushanana: The Timeless Elegance of Rwanda's Traditional Dress",
    subtitle: 'In Rwanda, elegance has a silhouette. Its name is Umushanana.',
    excerpt:
      'From bark cloth and hide garments to contemporary silk and lace interpretations — exploring the history, drape, and enduring legacy of the Umushanana.',
    pullQuote:
      'Some garments follow fashion. Others carry a legacy. The Umushanana does both.',
    image: '/assets/aistudio/Elegant_Courtyard_Portrait_in_Rose_Drapes-2_96e2de3e.png',
    objectPosition: 'center 10%',
    paragraphs: [
      'There are occasions when clothing becomes more than something we wear.',
      'A traditional wedding is one such occasion. Families gather, generations come together, and the celebration becomes a moment in which culture, identity and personal expression meet.',
      'Among the garments that give these occasions their distinctive character is the Umushanana.',
      'With its flowing skirt and graceful shoulder drape, this traditional Rwandan ensemble has become one of the most recognisable expressions of the country’s cultural identity.',
      'Its beauty is understated yet commanding. Its construction is elegant without being unnecessarily complicated. And its continued presence in Rwandan ceremonies demonstrates the enduring relationship between clothing and cultural memory.',
    ],
    sections: [
      {
        heading: 'Before the Umushanana: A History of Rwandan Dress',
        paragraphs: [
          'To appreciate the Umushanana, it helps to understand the longer history of clothing in Rwanda.',
          'Before imported textiles became widely available, Rwandan communities made garments from materials found within their environment.',
          'Ficus bark was pounded and processed into cloth. Plant fibres were woven into garments. Animal skins were carefully prepared and fashioned into clothing and decorative pieces.',
          'Historical clothing traditions included several distinctive forms:',
        ],
        list: [
          {
            label: 'Impuzu',
            text: 'Garments made from the pounded bark of ficus trees.',
          },
          {
            label: 'Uruyonga',
            text: 'Clothing made from woven plant fibres, including garments worn by children.',
          },
          {
            label: 'Ishabure',
            text: 'A sophisticated garment made from the hide of a young calf, sometimes featuring elaborate decorative stitching.',
          },
          {
            label: 'Ikinyita',
            text: 'A garment made from calf or goat skin, worn around the hips or across the shoulder.',
          },
          {
            label: 'Inkindi',
            text: 'A dance cloth associated with Intore warrior-dancer performances and elite groups.',
          },
          {
            label: 'Inkanda',
            text: 'A women’s garment made from cowhide and traditionally associated with married women.',
          },
        ],
      },
      {
        heading: 'Evolution & Trade',
        paragraphs: [
          'These garments reveal a sophisticated tradition of material knowledge, personal adornment and cultural expression.',
          'As trade expanded and imported cotton and other textiles became more accessible, Rwandan clothing evolved. The arrival of European missionaries, explorers and colonial administrators also contributed to changes in dress.',
          'By the twentieth century, Western clothing had become increasingly common in everyday life.',
          'Nevertheless, traditional attire retained its cultural significance.',
        ],
      },
      {
        heading: 'Understanding the Umushanana',
        paragraphs: [
          'The Umushanana is defined by its distinctive arrangement of fabric.',
          'The ensemble typically features a long, flowing skirt and a length of fabric draped over one shoulder, creating an elegant asymmetrical silhouette.',
          'Its appeal lies in the relationship between the body and the fabric.',
          'The lower garment provides a graceful foundation, while the upper drape introduces movement and visual distinction. Depending on the design, additional decorative fabric can create contrasting colours, textures and layers.',
          'The garment is traditionally associated with women, although traditional Rwandan dress also includes ceremonial attire worn by men.',
        ],
      },
      {
        heading: 'The Beauty Is in the Details',
        paragraphs: [
          'The Umushanana has evolved in its materials, colours and contemporary interpretations.',
          'Modern versions may use silk, cotton, silk blends and other flowing fabrics. Some favour understated monochromatic arrangements, while others embrace bold colours, prints and decorative finishes.',
          'The styling is equally important.',
          'Jewellery, particularly carefully selected earrings, necklaces and beadwork, can complement the garment without competing with its distinctive drape.',
          'The objective is harmony: the fabric, silhouette and accessories should work together.',
          'For weddings and other important occasions, designers have introduced lace, embroidery, embellished bodices and contemporary tailoring into Umushanana-inspired ensembles.',
          'These interpretations demonstrate how a traditional silhouette can accommodate changing tastes while retaining its cultural character.',
        ],
      },
      {
        heading: 'A Tradition Rediscovered by a New Generation',
        paragraphs: [
          'Perhaps one of the most interesting developments in Rwanda is the renewed appreciation of traditional dress among younger generations.',
          'The Umushanana is no longer simply a garment associated with the past. It is increasingly visible in cultural celebrations, weddings, performances and contemporary fashion presentations.',
          'For many wearers, choosing traditional attire is an opportunity to express a connection with Rwandan heritage.',
          'Designers are also exploring ways to bring traditional influences into modern wardrobes, creating garments that can appeal to contemporary consumers while retaining their cultural inspiration.',
          'This is how traditions remain alive: not through preservation alone, but through continued use, interpretation and appreciation.',
        ],
      },
      {
        heading: 'The DÉBONNAIRE Perspective',
        paragraphs: [
          'At DÉBONNAIRE, we see the Umushanana as an expression of the relationship between culture and elegance.',
          'Its history reminds us that fashion has always been an important part of how societies express identity. Its contemporary interpretations demonstrate that heritage can remain relevant in an evolving fashion world.',
          'The Umushanana is more than a beautiful ceremonial garment. It is a story of Rwandan identity, craftsmanship and continuity.',
        ],
      },
    ],
    closingLine: 'Some garments follow fashion. Others carry a legacy. The Umushanana does both.',
  },
  {
    id: 'heritage-to-haute-fashion',
    date: '22 DECEMBER 2026',
    edition: 'Vol. IV · No. 13 · Article 03',
    location: 'KAMPALA · KIGALI · ACCRA · LAGOS',
    byline: 'By the Editorial Desk',
    readTime: '7 min read',
    category: 'HAUTE COUTURE',
    title: 'From Heritage to Haute Fashion: The New Expression of African Elegance',
    subtitle: 'The future of African fashion is being designed with an understanding of the past.',
    excerpt:
      'Six iconic African dress traditions, the rise of artisan craftsmanship, and how contemporary designers and digital storytelling are defining African luxury.',
    pullQuote:
      'The future of African elegance is not a departure from heritage. It is its next chapter.',
    image: '/assets/aistudio/Elegant_Courtyard_Gown_Portrait-1_2f2a72f6.png',
    objectPosition: 'center 10%',
    paragraphs: [
      'In a fashion studio, somewhere in Africa, a designer studies a traditional garment.',
      'Perhaps it is the structure of a Gomesi, the geometry of Kente, the draping of an Umushanana or the intricate borders of a Habesha Kemis.',
      'The designer is not necessarily trying to reproduce the original garment.',
      'Instead, the questions are different.',
      'How might its silhouette be interpreted through contemporary tailoring? What happens when traditional textile techniques meet new materials? Can a centuries-old design language inspire something entirely new?',
      'These questions sit at the heart of a growing movement in African fashion.',
      'It is a movement that recognises heritage not as a limitation, but as a source of creative possibility.',
    ],
    sections: [
      {
        heading: 'The Heritage Behind the Design',
        paragraphs: [
          'African traditional apparel developed through generations of experimentation, cultural exchange and craftsmanship.',
          'Across the continent, communities created distinctive approaches to weaving, dyeing, embroidery, beadwork, garment construction and personal adornment.',
          'These traditions were shaped by local resources and cultural practices, but they were never entirely isolated from the wider world.',
          'Trade routes, migration and cultural interaction influenced the movement of textiles, materials, techniques and ideas.',
          'The result is a rich and diverse fashion heritage that continues to inspire contemporary designers.',
        ],
      },
      {
        heading: 'Six Traditions, Six Expressions of Identity',
        items: [
          {
            title: 'Rwanda — The Umushanana',
            text: 'The Umushanana is a ceremonial ensemble recognised for its flowing skirt and shoulder drape. Its graceful construction offers an enduring example of elegance through simplicity.',
          },
          {
            title: 'Uganda — The Gomesi',
            text: 'The Gomesi, particularly associated with Baganda cultural dress, is distinguished by its square neckline, structured shoulders, flowing skirt and sash. It remains an important garment for weddings and cultural occasions.',
          },
          {
            title: 'Ghana — Kente',
            text: 'Kente is among Africa’s most recognised textile traditions. Handwoven from narrow strips of fabric, its intricate patterns and colours reflect generations of artistic knowledge and cultural meaning.',
          },
          {
            title: 'Nigeria — Aso Oke',
            text: 'Aso Oke is a prestigious Yoruba handwoven textile traditionally worn for weddings, festivals and significant social occasions. Its texture and construction make it a distinctive expression of textile craftsmanship.',
          },
          {
            title: 'Ethiopia — Habesha Kemis',
            text: 'The Habesha Kemis is a traditional Ethiopian women’s dress, often made from cotton and distinguished by decorative woven borders known as tibeb.',
          },
          {
            title: 'South Africa — Xhosa Traditional Attire',
            text: 'Xhosa traditional dress incorporates distinctive forms of beadwork, fabric decoration and adornment. These elements have important cultural associations and demonstrate the relationship between clothing and identity.',
          },
        ],
        paragraphs: [
          'Each tradition offers a different design vocabulary. Together, they provide an extraordinary source of inspiration for African fashion.',
        ],
      },
      {
        heading: 'The Transformation of Traditional Fashion',
        paragraphs: [
          'As African societies experienced urbanisation, global trade and changing lifestyles, everyday clothing evolved.',
          'Imported fabrics, Western tailoring and international fashion trends influenced how people dressed.',
          'Traditional garments increasingly became associated with particular ceremonies and occasions.',
          'But a new chapter was beginning.',
          'African designers started exploring how traditional influences could be translated into contemporary collections.',
          'Historical silhouettes were reimagined. Indigenous textiles found new applications. Traditional beadwork and embroidery became elements of modern design.',
          'Rather than choosing between tradition and modernity, designers began demonstrating that the two could coexist.',
        ],
      },
      {
        heading: 'Craftsmanship: The Foundation of Distinction',
        paragraphs: [
          'Luxury fashion is often associated with exclusivity, exceptional materials and meticulous construction.',
          'African traditional apparel has a compelling relationship with these same principles.',
          'Consider the skill required to produce an intricate handwoven textile, the patience involved in decorative embroidery or the precision required to create a carefully draped ceremonial garment.',
          'These are expressions of craftsmanship that deserve recognition.',
          'The opportunity for contemporary African fashion lies in building stronger connections between traditional artisans, emerging designers, fashion houses and international markets.',
          'Such collaborations can help preserve important techniques while creating new commercial opportunities for the people who possess and develop these skills.',
        ],
      },
      {
        heading: 'Technology and the New African Fashion Economy',
        paragraphs: [
          'The transformation of African fashion is not taking place through design alone.',
          'Digital platforms, modern production techniques, e-commerce and global distribution networks are changing how African designers develop and commercialise their work.',
          'A designer working in Kigali, Kampala, Accra or Lagos can now present collections to audiences far beyond their immediate market.',
          'Digital storytelling also creates opportunities to document the cultural origins of garments, introduce artisans to new audiences and provide greater context around traditional design techniques.',
          'The challenge is to ensure that innovation does not come at the expense of cultural understanding.',
          'Traditional designs and techniques should be interpreted with respect for their origins, appropriate attribution and meaningful engagement with the communities that preserve them.',
        ],
      },
      {
        heading: 'A New Definition of African Luxury',
        paragraphs: [
          'African luxury should not be defined merely by the use of African prints or the presence of traditional motifs.',
          'Its possibilities are much broader.',
          'It can be expressed through exceptional tailoring, innovative fabric selection, thoughtful design, attention to detail and an appreciation of the cultural knowledge behind a garment.',
          'It is the confidence to draw from African heritage without being confined by historical interpretations.',
          'It is the ability to create fashion that is distinctly African while participating confidently in international conversations about style, quality and design.',
        ],
      },
      {
        heading: 'The DÉBONNAIRE Vision',
        paragraphs: [
          'DÉBONNAIRE celebrates the relationship between heritage and contemporary elegance.',
          'We believe that African traditional apparel deserves to be discovered, understood and appreciated not simply as cultural clothing, but as an important part of the continent’s wider creative economy.',
          'Our editorial journey explores the garments, designers, artisans, traditions and stories that make African fashion distinctive.',
          'Because the most compelling expressions of style are often those that carry meaning beyond appearance.',
        ],
      },
    ],
    closingLine:
      'The future of African elegance is not a departure from heritage. It is its next chapter. DÉBONNAIRE — The Art of Distinction.',
  },
  {
    id: 'seasonal-review',
    date: '15 DECEMBER 2026',
    edition: 'Vol. IV · No. 12',
    location: 'KAMPALA',
    byline: 'By the Editorial Desk',
    readTime: '5 min read',
    category: 'COLLECTION CARE',
    title: 'A Seasonal Review of Your Fragrance Collection',
    excerpt:
      'Make space for the perfumes you truly enjoy and understand what each flacon brings to your wardrobe across changing climates.',
    pullQuote:
      'A thoughtful fragrance wardrobe mirrors a well-tailored closet: fewer impulse bottles, deeper daily pleasure.',
    image: '/assets/aistudio/imgi_68_07-Blog-Article-Slices-1536x2060px-Penhaligons-No-Nonsense-Guide-to-Applying-Fragrance_0ca94a15.jpg',
    objectPosition: 'center 25%',
    paragraphs: [
      'A thoughtful fragrance wardrobe mirrors a well-tailored closet. Rather than accumulating impulse bottles, begin by separating bright daytime compositions like Terre d’Hermès from deeper nocturnal amber reserves suited to evening gatherings.',
      'Store every flacon away from direct afternoon sunlight and excessive warmth. Keeping bottles upright inside calm, shaded interiors preserves delicate top notes across changing seasons.',
      'Through DÉBONNAIRE private consultations, clients across Kampala, Kigali, and Nairobi can refine their signature rotation with verified house releases and travel-ready formats.',
    ],
  },
  {
    id: 'guide-woody',
    date: '15 NOVEMBER 2026',
    edition: 'Vol. IV · No. 11',
    location: 'LONDON & KIGALI',
    byline: 'By S. Kabananukye',
    readTime: '4 min read',
    category: 'FRAGRANCE FAMILIES',
    title: 'A Guide to Woody & Mineral Perfumes',
    excerpt:
      'From crisp cedar and flint to warm amber woods — how enduring base notes shape presence from boardroom to dinner.',
    pullQuote:
      'Mineral citrus and cedar carry quiet authority without demanding the room.',
    image: '/assets/aistudio/imgi_69_09-Blog-Article-Slices-1536x2060px-An-Olfactive-Introduction-To-Fragrance-Families_9644cbd4.jpg',
    objectPosition: 'center 35%',
    paragraphs: [
      'Woody and mineral compositions carry quiet authority without demanding attention. Cedar, vetiver, and subtle spice anchor morning meetings and transition effortlessly into dinner.',
      'Pair mineral citrus openings with structured tailoring and crisp shirting; reserve richer amber-gold elixirs for eveningwear and cooler nights.',
    ],
  },
  {
    id: 'travel-capsule',
    date: '15 OCTOBER 2026',
    edition: 'Vol. IV · No. 10',
    location: 'NAIROBI',
    byline: 'By Menswear & Travel Desk',
    readTime: '4 min read',
    category: 'BUYING WELL',
    title: 'Packing a Refined Weekend Wardrobe',
    excerpt:
      'Structured carry-ons, non-iron Jermyn Street shirts, versatile leather footwear, and calm residence stays across the region.',
    pullQuote:
      'Two pairs of well-lasted leather shoes and four non-iron twills will carry you from Entebbe to Cape Town.',
    image: ASSETS.residenceCanopy,
    objectPosition: 'center center',
    paragraphs: [
      'Dependable hard-shell cabin spinners and structured navy weekenders remove friction from regional departures. Pair one burnished Oxford with a sleek black side-zip boot to cover every engagement from daylight briefings to black-tie evenings.',
      'Pack two-ply 80s non-iron shirts rolled loosely inside garment folders so crisp cutaway collars emerge press-ready upon arrival.',
    ],
  },
  {
    id: 'jermyn-street-shirting',
    date: '02 OCTOBER 2026',
    edition: 'Vol. IV · No. 09',
    location: 'JERMYN STREET',
    byline: 'By Sartorial Dispatch',
    readTime: '3 min read',
    category: 'MENSWEAR NOTES',
    title: 'Why Two-Ply 80s Cotton Still Defines Smart Shirting',
    excerpt:
      'An introduction to weave, collar roll, contrast linings, and choosing between Extra Slim, Fitted Slim, and Classic silhouettes.',
    pullQuote:
      'The true measure of a business shirt shows at 6 p.m., when the collar still holds its line.',
    image: '/assets/aistudio/IDSRA014-G17-169185-800px-1040px_2160a9dd.jpg',
    objectPosition: 'center 25%',
    paragraphs: [
      'Twisted two-ply cotton resists creasing naturally while breathing cleanly through equatorial afternoons. Combined with a semi-cutaway collar, it frames a suit jacket cleanly with or without a tie.',
      'With the four-shirt multibuy privilege in our Apparel department, clients can assemble a complete Monday-to-Thursday rotation anchored by white twill, sky stripe, and subtle micro-check.',
    ],
  },
];

export const ACCESSORY_CAROUSEL = [
  { image: ASSETS.oxfordStride, label: 'Corey Cap-Toe Oxford · In Stride' },
  { image: ASSETS.luggageCarryBurgundy, label: 'Burgundy Hard-Shell Carry-On' },
  { image: ASSETS.bootSide, label: 'Chander Side-Zip Boot · Black Leather' },
  { image: ASSETS.luggageBackpack, label: 'Monogram Pebbled Backpack' },
  { image: ASSETS.oxfordSide, label: 'Corey Oxford · Side Last Profile' },
  { image: ASSETS.bootMacroToe, label: 'Chander Boot · Macro Welt Craft' },
];

export const LUXURY_HOUSES = [
  { name: 'CREED', style: 'tracking-[0.26em] font-serif text-[18px]' },
  { name: 'YVES SAINT LAURENT', style: 'tracking-[0.14em] font-medium text-[13px]' },
  { name: 'PENHALIGON’S', style: 'tracking-[0.18em] font-serif text-[17px]' },
  { name: 'DIOR', style: 'tracking-[0.28em] font-serif text-[20px]' },
  { name: 'HERMÈS', style: 'tracking-[0.24em] font-light text-[16px]' },
  { name: 'AMOUAGE', style: 'tracking-[0.22em] font-serif text-[19px]' },
  { name: 'MFK', style: 'tracking-[0.26em] font-medium text-[16px]' },
  { name: 'AZZARO', style: 'tracking-[0.28em] font-medium text-[15px]' },
];
