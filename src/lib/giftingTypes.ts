import type { CurrencyCode, ProductDepartment, StoreProduct } from '../data/storeData';

export type RecipientPreference =
  | 'Woman'
  | 'Man'
  | 'No gender preference'
  | 'Prefer to personalise';

export type RelationshipType =
  | 'Partner'
  | 'Spouse'
  | 'Friend'
  | 'Parent'
  | 'Sibling'
  | 'Colleague'
  | 'Client'
  | 'Other';

export type GiftOccasion =
  | 'Birthday'
  | 'Anniversary'
  | 'Wedding'
  | 'Christmas'
  | "Valentine's Day"
  | 'Graduation'
  | "Mother's Day"
  | "Father's Day"
  | 'Appreciation'
  | 'Congratulations'
  | 'Corporate gifting'
  | 'Just because'
  | 'Custom occasion';

export type GiftSeasonTheme =
  | 'Christmas / Festive'
  | "Valentine's"
  | 'Warm-weather gifting'
  | 'Cool-weather gifting'
  | 'Timeless elegance'
  | 'Minimalist luxury'
  | 'Romantic'
  | 'Professional'
  | 'Celebration'
  | 'Self-care';

export type HamperTier = 'ESSENTIAL' | 'BALANCED' | 'SIGNATURE';

export interface ProductGiftMetadata {
  productId: string;
  isPublished: boolean;
  isPurchasable: boolean;
  inventoryAvailable: number;
  occasionTags: GiftOccasion[];
  recipientTags: RecipientPreference[];
  seasonalTags: GiftSeasonTheme[];
  colorFamily: string;
  styleProfile: 'Classic' | 'Modern' | 'Minimalist' | 'Bold' | 'Heritage';
  fragranceFamily?: string;
  compatibilityGroup: 'Hero' | 'Complementary' | 'Accent';
  packagingClass: 'Standard' | 'Fragile Glass' | 'Garment Box' | 'Oversized';
  fragile: boolean;
  giftScoreBoost?: number;
}

export interface GiftPackagingOption {
  id: string;
  name: string;
  description: string;
  costUgx: number;
  personalisationCostUgx: number;
  maxItems: number;
  available: boolean;
  finish: 'Burgundy Reserve' | 'Ivory Linen' | 'Forest Velvet' | 'Obsidian Keepsake';
}

export interface DeliveryZoneOption {
  id: 'kampala' | 'uganda-regional' | 'east-africa' | 'pickup';
  label: string;
  feeUgx: number;
  eta: string;
  climateProfile: 'Warm equatorial' | 'Highland cool' | 'Variable';
}

export interface GiftBuilderInput {
  recipientPreference: RecipientPreference;
  relationship?: RelationshipType;
  occasion: GiftOccasion;
  customOccasion?: string;
  budgetAmount: number;
  currency: CurrencyCode;
  seasonTheme: GiftSeasonTheme;
  favouriteBrands: string[];
  favouriteColours: string[];
  preferredFragranceFamilies: string[];
  preferredCategories: ProductDepartment[];
  excludedProductIds: string[];
  excludedKeywords: string[];
  allergiesNote?: string;
  giftMessage?: string;
  deliveryZoneId: DeliveryZoneOption['id'] | 'unknown';
  giftDate?: string;
  recipientLabel?: string;
  includePersonalisationCard: boolean;
  packagingId: string;
}

export interface RecommendationWeights {
  occasion: number;
  recipient: number;
  compatibility: number;
  budgetFit: number;
  seasonal: number;
  diversity: number;
}

export interface HamperLineItem {
  productId: string;
  variantId?: string;
  brand: string;
  name: string;
  subtitle: string;
  department: ProductDepartment;
  image: string;
  imageFit: StoreProduct['imageFit'];
  quantity: number;
  unitPriceUgx: number;
  priceSnapshotAt: string;
}

export interface HamperCostBreakdown {
  currency: CurrencyCode;
  budgetMaxUgx: number;
  productsSubtotalUgx: number;
  packagingUgx: number;
  personalisationUgx: number;
  deliveryUgx: number | null;
  taxUgx: number;
  totalKnownUgx: number;
  provisional: boolean;
  remainingUgx: number;
  withinBudget: boolean;
  exceededByUgx: number;
}

export interface GiftHamper {
  id: string;
  ownerId: string;
  title: string;
  tier?: HamperTier;
  recipientPreference: RecipientPreference;
  relationship?: RelationshipType;
  occasion: GiftOccasion;
  customOccasion?: string;
  seasonTheme: GiftSeasonTheme;
  budgetUgx: number;
  displayCurrency: CurrencyCode;
  packagingId: string;
  includePersonalisationCard: boolean;
  deliveryZoneId: DeliveryZoneOption['id'] | 'unknown';
  message: string;
  privateNotes?: string;
  items: HamperLineItem[];
  explanation: string;
  status: 'Draft' | 'Saved' | 'Ordered';
  createdAt: string;
  updatedAt: string;
}

export interface GiftProposal {
  tier: HamperTier;
  label: string;
  summary: string;
  explanation: string;
  validatedProductIds: string[];
  score: number;
  items: HamperLineItem[];
  packaging: GiftPackagingOption;
  breakdown: HamperCostBreakdown;
}

export interface GiftRecommendationResult {
  proposals: GiftProposal[];
  eligibleCount: number;
  cheapestPossibleUgx: number | null;
  emptyReason?: string;
  weightsUsed: RecommendationWeights;
  geminiNote: string;
}

export interface PublicShareRecord {
  token: string;
  hamperId: string;
  title: string;
  occasion: string;
  seasonTheme: string;
  message: string;
  showPrices: boolean;
  displayCurrency: CurrencyCode;
  packagingName: string;
  packagingCostUgx: number;
  personalisationCostUgx: number;
  items: Array<{
    productId: string;
    brand: string;
    name: string;
    subtitle: string;
    department: ProductDepartment;
    image: string;
    imageFit: StoreProduct['imageFit'];
    quantity: number;
    priceSnapshotUgx: number;
  }>;
  createdAt: string;
  expiresAt?: string;
  revoked: boolean;
}

export interface GiftRecipientProfile {
  id: string;
  ownerId: string;
  name: string;
  relationship: RelationshipType;
  preferredBudgetUgx: number;
  favouriteBrands: string[];
  notes?: string;
  lastHamperId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GiftReminderRecord {
  id: string;
  ownerId: string;
  recipientProfileId?: string;
  recipientName: string;
  relationship: RelationshipType;
  occasion: 'Birthday' | 'Anniversary' | 'Wedding' | 'Custom';
  month: number; // 1-12
  day: number; // 1-31
  year?: number;
  preferredBudgetUgx: number;
  intervalsDays: number[]; // e.g. [30, 14, 7, 1]
  timezone: string;
  inAppEnabled: boolean;
  emailConsent: boolean;
  whatsappOptIn: boolean;
  notes?: string;
  lastHamperId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GiftReminderDelivery {
  idempotencyKey: string;
  reminderId: string;
  occurrenceDate: string; // YYYY-MM-DD
  intervalDays: number;
  channel: 'in_app' | 'email_queued' | 'whatsapp_unconfigured';
  message: string;
  deliveredAt: string;
  read: boolean;
}

export interface RevalidationIssue {
  productId: string;
  name: string;
  type: 'price_changed' | 'unavailable' | 'discontinued';
  previousPriceUgx?: number;
  currentPriceUgx?: number;
  detail: string;
}

export interface CorporateGiftEnquiry {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  quantity: number;
  budgetPerGiftUgx: number;
  occasion: string;
  notes: string;
  status: 'New' | 'Reviewed' | 'Quoted';
  createdAt: string;
}

export type GiftAnalyticsEventName =
  | 'gift_builder_started'
  | 'gift_builder_completed'
  | 'gift_recommendations_generated'
  | 'gift_hamper_customised'
  | 'gift_hamper_saved'
  | 'gift_hamper_shared'
  | 'gift_share_opened'
  | 'gift_hamper_added_to_bag'
  | 'gift_checkout_started'
  | 'gift_order_completed'
  | 'gift_reminder_created'
  | 'gift_reminder_opened'
  | 'gift_reorder_completed';

export interface GiftAnalyticsEvent {
  name: GiftAnalyticsEventName;
  timestamp: string;
  meta?: {
    occasion?: string;
    tier?: HamperTier;
    currency?: CurrencyCode;
    budgetBandUgx?: number;
    itemCount?: number;
    department?: string;
  };
}

export interface GiftAdminConfig {
  activeOccasions: GiftOccasion[];
  budgetPresetsUgx: number[];
  weights: RecommendationWeights;
  packagingOptions: GiftPackagingOption[];
  deliveryZones: DeliveryZoneOption[];
  taxRateBps: number; // basis points (e.g. 0 when tax-inclusive pricing)
  reminderTemplates: {
    defaultHeadline: string;
    defaultBody: string;
  };
}

export const GIFT_OCCASIONS: GiftOccasion[] = [
  'Birthday',
  'Anniversary',
  'Wedding',
  'Christmas',
  "Valentine's Day",
  'Graduation',
  "Mother's Day",
  "Father's Day",
  'Appreciation',
  'Congratulations',
  'Corporate gifting',
  'Just because',
  'Custom occasion',
];

export const GIFT_SEASON_THEMES: GiftSeasonTheme[] = [
  'Christmas / Festive',
  "Valentine's",
  'Warm-weather gifting',
  'Cool-weather gifting',
  'Timeless elegance',
  'Minimalist luxury',
  'Romantic',
  'Professional',
  'Celebration',
  'Self-care',
];

export const RECIPIENT_OPTIONS: RecipientPreference[] = [
  'Woman',
  'Man',
  'No gender preference',
  'Prefer to personalise',
];

export const RELATIONSHIP_OPTIONS: RelationshipType[] = [
  'Partner',
  'Spouse',
  'Friend',
  'Parent',
  'Sibling',
  'Colleague',
  'Client',
  'Other',
];

export const DEFAULT_PACKAGING_OPTIONS: GiftPackagingOption[] = [
  {
    id: 'pkg-ivory-linen',
    name: 'Ivory Linen Ribbon Box',
    description: 'Structured ivory linen box finished with burgundy satin ribbon.',
    costUgx: 20000,
    personalisationCostUgx: 10000,
    maxItems: 4,
    available: true,
    finish: 'Ivory Linen',
  },
  {
    id: 'pkg-burgundy-reserve',
    name: 'Burgundy Reserve Keepsake',
    description: 'Signature deep burgundy presentation box with cushioned insert.',
    costUgx: 35000,
    personalisationCostUgx: 15000,
    maxItems: 5,
    available: true,
    finish: 'Burgundy Reserve',
  },
  {
    id: 'pkg-forest-velvet',
    name: 'Forest Velvet Presentation',
    description: 'Deep forest green box with champagne gold embossed card sleeve.',
    costUgx: 45000,
    personalisationCostUgx: 15000,
    maxItems: 6,
    available: true,
    finish: 'Forest Velvet',
  },
  {
    id: 'pkg-minimal-wrap',
    name: 'Complimentary Signature Wrap',
    description: 'Fine tissue paper, outer sleeve, and ribbon bow.',
    costUgx: 0,
    personalisationCostUgx: 0,
    maxItems: 4,
    available: true,
    finish: 'Obsidian Keepsake',
  },
];

export const DEFAULT_DELIVERY_ZONES: DeliveryZoneOption[] = [
  {
    id: 'kampala',
    label: 'Kampala Courier',
    feeUgx: 15000,
    eta: '1–2 business days',
    climateProfile: 'Warm equatorial',
  },
  {
    id: 'uganda-regional',
    label: 'Uganda Regional Dispatch',
    feeUgx: 35000,
    eta: '2–4 business days',
    climateProfile: 'Variable',
  },
  {
    id: 'east-africa',
    label: 'East Africa (Kigali / Nairobi)',
    feeUgx: 95000,
    eta: '3–6 business days',
    climateProfile: 'Highland cool',
  },
  {
    id: 'pickup',
    label: 'Showroom Collection',
    feeUgx: 0,
    eta: 'Ready on confirmation',
    climateProfile: 'Warm equatorial',
  },
];

export const DEFAULT_RECOMMENDATION_WEIGHTS: RecommendationWeights = {
  occasion: 0.25,
  recipient: 0.25,
  compatibility: 0.2,
  budgetFit: 0.15,
  seasonal: 0.1,
  diversity: 0.05,
};

export const DEFAULT_BUDGET_PRESETS_UGX = [
  100000,
  250000,
  500000,
  1000000,
  2000000,
];

export const DEFAULT_ADMIN_CONFIG: GiftAdminConfig = {
  activeOccasions: GIFT_OCCASIONS,
  budgetPresetsUgx: DEFAULT_BUDGET_PRESETS_UGX,
  weights: DEFAULT_RECOMMENDATION_WEIGHTS,
  packagingOptions: DEFAULT_PACKAGING_OPTIONS,
  deliveryZones: DEFAULT_DELIVERY_ZONES,
  taxRateBps: 0,
  reminderTemplates: {
    defaultHeadline: '{name} — {occasion} in {days} days',
    defaultBody:
      "Would you like to recreate last year's hamper or discover something new within your {budget} budget?",
  },
};
