import { CURRENCY_RATES, type CurrencyCode, type StoreProduct } from '../data/storeData';
import type {
  DeliveryZoneOption,
  GiftBuilderInput,
  GiftHamper,
  GiftOccasion,
  GiftPackagingOption,
  GiftProposal,
  GiftRecommendationResult,
  GiftReminderDelivery,
  GiftReminderRecord,
  GiftSeasonTheme,
  HamperCostBreakdown,
  HamperLineItem,
  ProductGiftMetadata,
  PublicShareRecord,
  RecipientPreference,
  RecommendationWeights,
  RevalidationIssue,
} from './giftingTypes';
import { getDaysInMonth } from './giftReminders';

/**
 * Pure integer arithmetic for authoritative UGX calculations.
 * Never uses floating-point sums for product/packaging/delivery/tax totals.
 */
export function toIntUgx(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.round(value));
}

export function convertCurrencyToUgx(
  amount: number,
  currency: CurrencyCode,
  rates: Record<CurrencyCode, { rate: number }> = CURRENCY_RATES
): number {
  const cfg = rates[currency];
  if (!cfg || cfg.rate <= 0 || !Number.isFinite(amount)) return 0;
  return toIntUgx(amount / cfg.rate);
}

export function convertUgxToCurrencyInteger(
  amountUgx: number,
  currency: CurrencyCode,
  rates: Record<CurrencyCode, { rate: number }> = CURRENCY_RATES
): number {
  const cfg = rates[currency];
  if (!cfg || cfg.rate <= 0 || !Number.isFinite(amountUgx)) return 0;
  return Math.round(toIntUgx(amountUgx) * cfg.rate);
}

/**
 * Deterministic metadata enrichment from existing catalogue items without mutating source data.
 * Administrators can override tags via inventoryOverrides in production/admin config.
 */
export function deriveGiftMetadata(
  product: StoreProduct,
  overrides?: Partial<ProductGiftMetadata>
): ProductGiftMetadata {
  const text = `${product.brand} ${product.name} ${product.subtitle} ${product.description}`.toLowerCase();
  const isResidence = product.department === 'Residences';
  const hasPositivePrice = typeof product.priceUgx === 'number' && product.priceUgx > 0;

  let fragranceFamily: string | undefined;
  if (product.department === 'Fragrance') {
    if (/(oud|amber|vanilla|tonka|musk|sandal|santal|tobacco)/.test(text)) {
      fragranceFamily = 'Amber & Woody';
    } else if (/(rose|iris|violet|jasmine|floral|neroli|magnolia|lily)/.test(text)) {
      fragranceFamily = 'Floral';
    } else if (/(citrus|bergamot|lemon|lime|grapefruit|marine|water|fresh|eucalyptus)/.test(text)) {
      fragranceFamily = 'Fresh & Citrus';
    } else if (/(spice|pepper|ginger|cardamom|saffron|leather|smoke)/.test(text)) {
      fragranceFamily = 'Spicy & Leather';
    } else {
      fragranceFamily = 'Signature Blend';
    }
  }

  let colorFamily = 'Neutral';
  if (/(black|noir|obsidian|dark)/.test(text)) colorFamily = 'Black';
  else if (/(navy|blue|cobalt|midnight)/.test(text)) colorFamily = 'Navy';
  else if (/(burgundy|crimson|red|rose|pink|blush)/.test(text)) colorFamily = 'Burgundy & Rose';
  else if (/(white|ivory|cream|silver)/.test(text)) colorFamily = 'Ivory & White';
  else if (/(gold|amber|brown|tan|cognac|camel)/.test(text)) colorFamily = 'Gold & Brown';
  else if (/(green|olive|emerald|teal)/.test(text)) colorFamily = 'Green';

  const occasionTags: GiftOccasion[] = ['Birthday', 'Anniversary', 'Appreciation', 'Congratulations', 'Just because'];
  if (product.featuredGift) occasionTags.push('Christmas', "Valentine's Day", 'Wedding');
  if (product.department === 'Fragrance') {
    occasionTags.push("Valentine's Day", 'Christmas', "Mother's Day", "Father's Day", 'Wedding');
  }
  if (product.department === 'Apparel' || product.department === 'Leather' || product.department === 'Travel') {
    occasionTags.push('Corporate gifting', 'Graduation', "Father's Day");
  }
  if (product.department === 'Footwear' || product.department === 'African Apparel') {
    occasionTags.push('Wedding', 'Graduation');
  }

  const recipientTags: RecipientPreference[] = ['No gender preference', 'Prefer to personalise'];
  if (product.audience === 'Women' || product.audience === 'Unisex') recipientTags.push('Woman');
  if (product.audience === 'Men' || product.audience === 'Unisex') recipientTags.push('Man');

  const seasonalTags: GiftSeasonTheme[] = ['Timeless elegance', 'Minimalist luxury', 'Celebration'];
  if (fragranceFamily === 'Fresh & Citrus') seasonalTags.push('Warm-weather gifting', 'Self-care');
  if (fragranceFamily === 'Amber & Woody' || fragranceFamily === 'Spicy & Leather') {
    seasonalTags.push('Cool-weather gifting', 'Romantic', 'Christmas / Festive');
  }
  if (fragranceFamily === 'Floral') seasonalTags.push('Romantic', 'Self-care', "Valentine's");
  if (product.department === 'Apparel' || product.department === 'Leather' || product.department === 'Travel') {
    seasonalTags.push('Professional');
  }
  if (product.featuredGift) seasonalTags.push('Christmas / Festive');

  const priceUgx = product.priceUgx || 0;
  const compatibilityGroup: ProductGiftMetadata['compatibilityGroup'] =
    priceUgx >= 450000
      ? 'Hero'
      : priceUgx >= 180000
      ? 'Complementary'
      : 'Accent';

  return {
    productId: product.id,
    isPublished: !isResidence,
    isPurchasable: !isResidence && hasPositivePrice,
    inventoryAvailable: !isResidence && hasPositivePrice ? 10 : 0, // Local demo boundary; replace with live DB stock count
    occasionTags,
    recipientTags,
    seasonalTags,
    colorFamily,
    styleProfile: product.department === 'African Apparel' ? 'Heritage' : 'Classic',
    fragranceFamily,
    compatibilityGroup,
    packagingClass:
      product.department === 'Fragrance'
        ? 'Fragile Glass'
        : product.department === 'Apparel' || product.department === 'African Apparel'
        ? 'Garment Box'
        : product.department === 'Travel'
        ? 'Oversized'
        : 'Standard',
    fragile: product.department === 'Fragrance',
    ...overrides,
  };
}

export interface EligibleProductEntry {
  product: StoreProduct;
  meta: ProductGiftMetadata;
}

/**
 * Stage A: Inventory Eligibility Engine.
 * Enforces published, positive price, purchasable, stock >= 1, no residences, and user exclusions.
 */
export function getEligibleGiftProducts(
  catalogue: StoreProduct[],
  options: {
    excludedProductIds?: string[];
    excludedKeywords?: string[];
    preferredCategories?: StoreProduct['department'][];
    favouriteBrands?: string[];
    inventoryOverrides?: Record<string, Partial<ProductGiftMetadata>>;
  } = {}
): EligibleProductEntry[] {
  const excludedSet = new Set(options.excludedProductIds || []);
  const excludedWords = (options.excludedKeywords || [])
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);

  return catalogue
    .map((product) => ({
      product,
      meta: deriveGiftMetadata(product, options.inventoryOverrides?.[product.id]),
    }))
    .filter(({ product, meta }) => {
      if (product.department === 'Residences') return false;
      if (!meta.isPublished || !meta.isPurchasable) return false;
      if (product.priceUgx === null || toIntUgx(product.priceUgx) <= 0) return false;
      if (meta.inventoryAvailable < 1) return false;
      if (excludedSet.has(product.id)) return false;

      if (excludedWords.length > 0) {
        const haystack = `${product.brand} ${product.name} ${product.subtitle} ${product.description}`.toLowerCase();
        if (excludedWords.some((word) => haystack.includes(word))) return false;
      }

      return true;
    });
}

/**
 * Strict integer Budget Constraint Engine.
 * TOTAL = P + G + C + D + T <= B
 */
export function calculateHamperTotals(args: {
  items: Array<{ unitPriceUgx: number; quantity: number }>;
  packaging: GiftPackagingOption;
  includePersonalisationCard: boolean;
  deliveryZone: DeliveryZoneOption | null;
  budgetMaxUgx: number;
  currency: CurrencyCode;
  taxRateBps?: number;
}): HamperCostBreakdown {
  const productsSubtotalUgx = args.items.reduce(
    (sum, item) => sum + toIntUgx(item.unitPriceUgx) * Math.max(0, Math.floor(item.quantity)),
    0
  );
  const packagingUgx = args.items.length > 0 ? toIntUgx(args.packaging.costUgx) : 0;
  const personalisationUgx =
    args.items.length > 0 && args.includePersonalisationCard
      ? toIntUgx(args.packaging.personalisationCostUgx)
      : 0;
  const provisional = args.deliveryZone === null;
  const deliveryUgx = args.deliveryZone ? toIntUgx(args.deliveryZone.feeUgx) : null;
  const preTax = productsSubtotalUgx + packagingUgx + personalisationUgx + (deliveryUgx ?? 0);
  const taxRateBps = Math.max(0, Math.round(args.taxRateBps || 0));
  const taxUgx = taxRateBps > 0 ? Math.round((preTax * taxRateBps) / 10000) : 0;

  const totalKnownUgx = preTax + taxUgx;
  const budgetMaxUgx = toIntUgx(args.budgetMaxUgx);
  const delta = budgetMaxUgx - totalKnownUgx;

  return {
    currency: args.currency,
    budgetMaxUgx,
    productsSubtotalUgx,
    packagingUgx,
    personalisationUgx,
    deliveryUgx,
    taxUgx,
    totalKnownUgx,
    provisional,
    remainingUgx: delta >= 0 ? delta : 0,
    withinBudget: delta >= 0,
    exceededByUgx: delta < 0 ? Math.abs(delta) : 0,
  };
}

/**
 * Stage B: Configurable Weighted Relevance Scoring (0..100).
 */
export function scoreProductForInput(
  entry: EligibleProductEntry,
  input: GiftBuilderInput,
  weights: RecommendationWeights,
  productBudgetShareUgx: number
): number {
  const { product, meta } = entry;
  const price = toIntUgx(product.priceUgx || 0);

  // 1. Occasion relevance
  const occasionScore = meta.occasionTags.includes(input.occasion) ? 1 : 0.45;

  // 2. Recipient preference (never rigidly blocks products!)
  let recipientScore = 0.7;
  if (input.recipientPreference === 'No gender preference' || input.recipientPreference === 'Prefer to personalise') {
    recipientScore = 0.9;
  } else if (meta.recipientTags.includes(input.recipientPreference)) {
    recipientScore = 1;
  } else {
    recipientScore = 0.4;
  }

  // Personal preference boosts
  const brandMatch = input.favouriteBrands.some(
    (b) => b.toLowerCase() === product.brand.toLowerCase()
  );
  if (brandMatch) recipientScore = Math.min(1, recipientScore + 0.25);

  const catMatch =
    input.preferredCategories.length === 0 || input.preferredCategories.includes(product.department);
  if (input.preferredCategories.length > 0 && catMatch) {
    recipientScore = Math.min(1, recipientScore + 0.15);
  } else if (input.preferredCategories.length > 0 && !catMatch) {
    recipientScore *= 0.65;
  }

  if (
    input.favouriteColours.length > 0 &&
    input.favouriteColours.some((c) => meta.colorFamily.toLowerCase().includes(c.toLowerCase()))
  ) {
    recipientScore = Math.min(1, recipientScore + 0.12);
  }

  if (
    input.preferredFragranceFamilies.length > 0 &&
    meta.fragranceFamily &&
    input.preferredFragranceFamilies.some((f) =>
      meta.fragranceFamily!.toLowerCase().includes(f.toLowerCase())
    )
  ) {
    recipientScore = Math.min(1, recipientScore + 0.18);
  }

  // 3. Compatibility / photo quality confidence
  const hasRealPhoto = product.image && product.imageFit !== 'monogram' ? 1 : 0.65;
  const compatibilityScore = hasRealPhoto;

  // 4. Budget fit
  const budgetRatio = productBudgetShareUgx > 0 ? price / productBudgetShareUgx : 0;
  const budgetFit =
    budgetRatio > 1 ? 0 : Math.max(0.25, 1 - Math.abs(budgetRatio - 0.55));

  // 5. Seasonal suitability (East-Africa-aware via theme tag)
  const seasonalScore = meta.seasonalTags.includes(input.seasonTheme) ? 1 : 0.5;

  // 6. Diversity baseline
  const diversityScore = 0.8;

  const weighted =
    occasionScore * weights.occasion +
    recipientScore * weights.recipient +
    compatibilityScore * weights.compatibility +
    budgetFit * weights.budgetFit +
    seasonalScore * weights.seasonal +
    diversityScore * weights.diversity;

  return Math.round(weighted * 100);
}

function toLineItem(product: StoreProduct, nowIso: string): HamperLineItem {
  return {
    productId: product.id,
    brand: product.brand,
    name: product.name,
    subtitle: product.subtitle,
    department: product.department,
    image: product.image,
    imageFit: product.imageFit,
    quantity: 1,
    unitPriceUgx: toIntUgx(product.priceUgx || 0),
    priceSnapshotAt: nowIso,
  };
}

function buildDeterministicExplanation(
  tier: GiftProposal['tier'],
  items: HamperLineItem[],
  input: GiftBuilderInput,
  packaging: GiftPackagingOption
): string {
  const names = items.map((i) => i.name).join(', ');
  const occasionLabel =
    input.occasion === 'Custom occasion' && input.customOccasion?.trim()
      ? input.customOccasion.trim()
      : input.occasion;
  if (tier === 'ESSENTIAL') {
    return `A focused, budget-conscious pairing (${names}) selected for ${occasionLabel} with ${packaging.name} presentation.`;
  }
  if (tier === 'BALANCED') {
    return `A balanced mix (${names}) combining complementary departments to match your ${input.seasonTheme.toLowerCase()} theme.`;
  }
  return `A signature composition anchored by ${items[0]?.name || 'your hero piece'} (${names}), curated to maximise presence within your budget ceiling.`;
}

/**
 * Stages C & D: Bounded Combinatorial Hamper Search returning up to 3 distinct valid tiers:
 * ESSENTIAL, BALANCED, SIGNATURE. Never fabricates invalid or duplicate proposals.
 */
export function generateGiftProposals(args: {
  catalogue: StoreProduct[];
  input: GiftBuilderInput;
  packagingOptions: GiftPackagingOption[];
  deliveryZones: DeliveryZoneOption[];
  weights: RecommendationWeights;
  taxRateBps?: number;
  inventoryOverrides?: Record<string, Partial<ProductGiftMetadata>>;
  nowIso?: string;
}): GiftRecommendationResult {
  const nowIso = args.nowIso || new Date().toISOString();
  const budgetMaxUgx = convertCurrencyToUgx(args.input.budgetAmount, args.input.currency);
  const packaging =
    args.packagingOptions.find((p) => p.id === args.input.packagingId && p.available) ||
    args.packagingOptions.find((p) => p.available) ||
    args.packagingOptions[0];
  const deliveryZone =
    args.input.deliveryZoneId === 'unknown'
      ? null
      : args.deliveryZones.find((z) => z.id === args.input.deliveryZoneId) || null;

  const eligible = getEligibleGiftProducts(args.catalogue, {
    excludedProductIds: args.input.excludedProductIds,
    excludedKeywords: args.input.excludedKeywords,
    preferredCategories: args.input.preferredCategories,
    favouriteBrands: args.input.favouriteBrands,
    inventoryOverrides: args.inventoryOverrides,
  });

  if (eligible.length === 0) {
    return {
      proposals: [],
      eligibleCount: 0,
      cheapestPossibleUgx: null,
      emptyReason: 'No eligible in-stock products matched your current exclusions.',
      weightsUsed: args.weights,
      geminiNote: 'Deterministic engine active (configure a server-side Gemini endpoint to enable optional editorial explanations).',
    };
  }

  const fixedFeesUgx = calculateHamperTotals({
    items: [{ unitPriceUgx: 0, quantity: 1 }],
    packaging,
    includePersonalisationCard: args.input.includePersonalisationCard,
    deliveryZone,
    budgetMaxUgx,
    currency: args.input.currency,
    taxRateBps: args.taxRateBps,
  }).totalKnownUgx;

  const cheapestItem = eligible.reduce((min, cur) =>
    (cur.product.priceUgx || Infinity) < (min.product.priceUgx || Infinity) ? cur : min
  );
  const cheapestPossibleTotal = calculateHamperTotals({
    items: [{ unitPriceUgx: cheapestItem.product.priceUgx || 0, quantity: 1 }],
    packaging,
    includePersonalisationCard: args.input.includePersonalisationCard,
    deliveryZone,
    budgetMaxUgx,
    currency: args.input.currency,
    taxRateBps: args.taxRateBps,
  }).totalKnownUgx;

  const availableForProductsUgx = budgetMaxUgx - fixedFeesUgx;

  if (availableForProductsUgx < toIntUgx(cheapestItem.product.priceUgx || 0)) {
    return {
      proposals: [],
      eligibleCount: eligible.length,
      cheapestPossibleUgx: cheapestPossibleTotal,
      emptyReason: `Your budget ceiling is below the lowest eligible hamper total (${cheapestPossibleTotal.toLocaleString('en-US')} UGX including selected packaging and delivery). Try increasing your budget or choosing complimentary gift wrap.`,
      weightsUsed: args.weights,
      geminiNote: 'Deterministic engine active (no AI calls made).',
    };
  }

  // Score and bound candidate pool to top 60 fitting items for fast O(N) performance (<200ms INP)
  const scoredPool = eligible
    .filter((e) => toIntUgx(e.product.priceUgx || 0) <= availableForProductsUgx)
    .map((entry) => ({
      ...entry,
      score: scoreProductForInput(entry, args.input, args.weights, availableForProductsUgx),
      priceUgx: toIntUgx(entry.product.priceUgx || 0),
    }))
    .sort((a, b) => b.score - a.score || b.priceUgx - a.priceUgx)
    .slice(0, 60);

  if (scoredPool.length === 0) {
    return {
      proposals: [],
      eligibleCount: eligible.length,
      cheapestPossibleUgx: cheapestPossibleTotal,
      emptyReason: 'No products fit within your remaining budget after packaging and delivery.',
      weightsUsed: args.weights,
      geminiNote: 'Deterministic engine active.',
    };
  }

  const pickProposal = (
    tier: GiftProposal['tier'],
    usedSignatures: Set<string>
  ): GiftProposal | null => {
    const selected: typeof scoredPool = [];
    let runningProductUgx = 0;
    const seenDepts = new Set<string>();
    const maxItems = Math.min(packaging.maxItems || 4, tier === 'ESSENTIAL' ? 2 : tier === 'BALANCED' ? 3 : 3);

    const candidates =
      tier === 'ESSENTIAL'
        ? [...scoredPool].sort((a, b) => a.priceUgx - b.priceUgx || b.score - a.score)
        : tier === 'SIGNATURE'
        ? [...scoredPool].sort((a, b) => b.priceUgx - a.priceUgx || b.score - a.score)
        : scoredPool;

    // Seed with first distinct combination signature
    for (let i = 0; i < candidates.length; i++) {
      const seed = candidates[i];
      if (seed.priceUgx > availableForProductsUgx) continue;

      const trial = [seed];
      let trialSum = seed.priceUgx;
      const trialDepts = new Set<string>([seed.product.department]);

      for (const next of candidates) {
        if (trial.length >= maxItems) break;
        if (trial.some((t) => t.product.id === next.product.id)) continue;
        if (trialSum + next.priceUgx > availableForProductsUgx) continue;

        // Encourage category diversity for Balanced & Signature
        if (tier !== 'ESSENTIAL' && trialDepts.has(next.product.department) && trial.length === 1) {
          const hasOtherDept = candidates.some(
            (alt) =>
              !trial.some((t) => t.product.id === alt.product.id) &&
              alt.product.department !== seed.product.department &&
              trialSum + alt.priceUgx <= availableForProductsUgx
          );
          if (hasOtherDept) continue;
        }

        // For Essential tier, intentionally stay well below ceiling if one thoughtful item already works
        if (tier === 'ESSENTIAL' && trial.length >= 1 && trialSum >= availableForProductsUgx * 0.55) {
          break;
        }

        trial.push(next);
        trialSum += next.priceUgx;
        trialDepts.add(next.product.department);
      }

      const sig = trial
        .map((t) => t.product.id)
        .sort()
        .join('|');
      if (!usedSignatures.has(sig)) {
        const items = trial.map((t) => toLineItem(t.product, nowIso));
        const breakdown = calculateHamperTotals({
          items,
          packaging,
          includePersonalisationCard: args.input.includePersonalisationCard,
          deliveryZone,
          budgetMaxUgx,
          currency: args.input.currency,
          taxRateBps: args.taxRateBps,
        });
        if (breakdown.withinBudget) {
          usedSignatures.add(sig);
          selected.push(...trial);
          runningProductUgx = trialSum;
          trialDepts.forEach((d) => seenDepts.add(d));
          break;
        }
      }
    }

    if (selected.length === 0) return null;

    const items = selected.map((s) => toLineItem(s.product, nowIso));
    const breakdown = calculateHamperTotals({
      items,
      packaging,
      includePersonalisationCard: args.input.includePersonalisationCard,
      deliveryZone,
      budgetMaxUgx,
      currency: args.input.currency,
      taxRateBps: args.taxRateBps,
    });
    const avgScore = Math.round(
      selected.reduce((sum, s) => sum + s.score, 0) / selected.length +
        Math.min(8, seenDepts.size * 3) +
        (runningProductUgx / Math.max(1, availableForProductsUgx)) * 5
    );

    const label =
      tier === 'ESSENTIAL' ? 'Essential' : tier === 'BALANCED' ? 'Balanced' : 'Signature';
    const summary =
      tier === 'ESSENTIAL'
        ? 'Cost-efficient thoughtful selection'
        : tier === 'BALANCED'
        ? 'Complementary variety across categories'
        : 'Hero-led statement composition';

    return {
      tier,
      label,
      summary,
      explanation: buildDeterministicExplanation(tier, items, args.input, packaging),
      validatedProductIds: items.map((i) => i.productId),
      score: Math.min(100, avgScore),
      items,
      packaging,
      breakdown,
    };
  };

  const used = new Set<string>();
  const proposals: GiftProposal[] = [];
  for (const tier of ['ESSENTIAL', 'BALANCED', 'SIGNATURE'] as const) {
    const p = pickProposal(tier, used);
    if (p) proposals.push(p);
  }

  return {
    proposals,
    eligibleCount: eligible.length,
    cheapestPossibleUgx: cheapestPossibleTotal,
    weightsUsed: args.weights,
    geminiNote:
      'Deterministic curation active using live catalogue pricing. Optional Gemini editorial explanations require a configured server-side API route.',
  };
}

/**
 * Revalidates hamper or shared-link items against current authoritative catalogue prices & availability.
 */
export function revalidateHamperItems(
  items: Array<{
    productId: string;
    name: string;
    quantity: number;
    priceSnapshotUgx: number;
  }>,
  catalogue: StoreProduct[],
  inventoryOverrides?: Record<string, Partial<ProductGiftMetadata>>
): {
  issues: RevalidationIssue[];
  refreshedItems: HamperLineItem[];
  hasUnavailable: boolean;
  hasPriceChange: boolean;
} {
  const nowIso = new Date().toISOString();
  const issues: RevalidationIssue[] = [];
  const refreshedItems: HamperLineItem[] = [];

  for (const item of items) {
    const found = catalogue.find((p) => p.id === item.productId);
    if (!found || found.department === 'Residences') {
      issues.push({
        productId: item.productId,
        name: item.name,
        type: 'discontinued',
        detail: `${item.name} is no longer available in the catalogue.`,
      });
      continue;
    }

    const meta = deriveGiftMetadata(found, inventoryOverrides?.[found.id]);
    if (!meta.isPublished || !meta.isPurchasable || meta.inventoryAvailable < item.quantity) {
      issues.push({
        productId: found.id,
        name: found.name,
        type: 'unavailable',
        detail: `${found.name} is currently out of stock or unavailable for direct checkout.`,
      });
      continue;
    }

    const currentPrice = toIntUgx(found.priceUgx || 0);
    if (currentPrice !== toIntUgx(item.priceSnapshotUgx)) {
      issues.push({
        productId: found.id,
        name: found.name,
        type: 'price_changed',
        previousPriceUgx: toIntUgx(item.priceSnapshotUgx),
        currentPriceUgx: currentPrice,
        detail: `${found.name} updated from UGX ${toIntUgx(item.priceSnapshotUgx).toLocaleString('en-US')} to UGX ${currentPrice.toLocaleString('en-US')}.`,
      });
    }

    refreshedItems.push({
      productId: found.id,
      brand: found.brand,
      name: found.name,
      subtitle: found.subtitle,
      department: found.department,
      image: found.image,
      imageFit: found.imageFit,
      quantity: item.quantity,
      unitPriceUgx: currentPrice,
      priceSnapshotAt: nowIso,
    });
  }

  return {
    issues,
    refreshedItems,
    hasUnavailable: issues.some((i) => i.type === 'discontinued' || i.type === 'unavailable'),
    hasPriceChange: issues.some((i) => i.type === 'price_changed'),
  };
}

/**
 * Strips all private recipient details, birthdays, addresses, and account IDs before creating a public share record.
 */
export function buildPublicShareRecord(args: {
  hamper: GiftHamper;
  packaging: GiftPackagingOption;
  token: string;
  showPrices: boolean;
  expiresInDays?: number;
}): PublicShareRecord {
  const created = new Date();
  const expiresAt = args.expiresInDays
    ? new Date(created.getTime() + args.expiresInDays * 24 * 60 * 60 * 1000).toISOString()
    : undefined;

  return {
    token: args.token,
    hamperId: args.hamper.id,
    title: args.hamper.title,
    occasion:
      args.hamper.occasion === 'Custom occasion' && args.hamper.customOccasion
        ? args.hamper.customOccasion
        : args.hamper.occasion,
    seasonTheme: args.hamper.seasonTheme,
    message: args.hamper.message,
    showPrices: args.showPrices,
    displayCurrency: args.hamper.displayCurrency,
    packagingName: args.packaging.name,
    packagingCostUgx: toIntUgx(args.packaging.costUgx),
    personalisationCostUgx: args.hamper.includePersonalisationCard
      ? toIntUgx(args.packaging.personalisationCostUgx)
      : 0,
    items: args.hamper.items.map((item) => ({
      productId: item.productId,
      brand: item.brand,
      name: item.name,
      subtitle: item.subtitle,
      department: item.department,
      image: item.image,
      imageFit: item.imageFit,
      quantity: item.quantity,
      priceSnapshotUgx: toIntUgx(item.unitPriceUgx),
    })),
    createdAt: created.toISOString(),
    expiresAt,
    revoked: false,
  };
}

export function isShareAccessible(
  share: PublicShareRecord | null | undefined,
  now = new Date()
): { valid: boolean; reason?: string } {
  if (!share) return { valid: false, reason: 'This shared hamper link was not found.' };
  if (share.revoked) return { valid: false, reason: 'The owner has revoked this shared hamper link.' };
  if (share.expiresAt && new Date(share.expiresAt).getTime() < now.getTime()) {
    return { valid: false, reason: 'This shared hamper link has expired.' };
  }
  return { valid: true };
}

/**
 * Calculates next annual occurrence handling Feb 29 leap-day birthdays cleanly:
 * On non-leap years, Feb 29 resolves to Feb 28 so reminders never silently disappear.
 */
export function computeNextOccurrence(
  month: number,
  day: number,
  now = new Date()
): { date: Date; isoDate: string; daysUntil: number } {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const build = (year: number) => {
    const safeDay = Math.min(Math.max(1, day), getDaysInMonth(month, year));
    return new Date(year, month - 1, safeDay);
  };
  let next = build(today.getFullYear());
  if (next < today) {
    next = build(today.getFullYear() + 1);
  }
  const isoDate = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(
    next.getDate()
  ).padStart(2, '0')}`;
  const daysUntil = Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return { date: next, isoDate, daysUntil };
}

/**
 * Idempotent reminder delivery evaluator.
 * Deduplicates by `reminderId:occurrenceDate:intervalDays` so retries never send duplicates.
 */
export function evaluateDueReminders(
  reminders: GiftReminderRecord[],
  existingDeliveries: GiftReminderDelivery[],
  now = new Date()
): GiftReminderDelivery[] {
  const seen = new Set(existingDeliveries.map((d) => d.idempotencyKey));
  const created: GiftReminderDelivery[] = [];

  for (const rem of reminders) {
    if (!rem.inAppEnabled && !rem.emailConsent) continue;
    const { isoDate, daysUntil } = computeNextOccurrence(rem.month, rem.day, now);

    for (const interval of rem.intervalsDays) {
      if (daysUntil > interval) continue;
      const key = `${rem.id}:${isoDate}:${interval}`;
      if (seen.has(key)) continue;

      const budgetText = `UGX ${toIntUgx(rem.preferredBudgetUgx).toLocaleString('en-US')}`;
      const message = `${rem.recipientName}'s ${rem.occasion.toLowerCase()} is in ${daysUntil} day${
        daysUntil === 1 ? '' : 's'
      }. Would you like to recreate a past hamper or discover something new within your ${budgetText} budget?`;

      created.push({
        idempotencyKey: key,
        reminderId: rem.id,
        occurrenceDate: isoDate,
        intervalDays: interval,
        channel: rem.inAppEnabled ? 'in_app' : 'email_queued',
        message,
        deliveredAt: now.toISOString(),
        read: false,
      });
      seen.add(key);
    }
  }

  return created;
}

/**
 * Atomic stock reservation helper for checkout boundary simulation/testing.
 * Prevents overselling the final available unit under concurrent attempts.
 */
export function reserveInventoryAtomic(
  stockMap: Record<string, number>,
  requested: Array<{ productId: string; quantity: number }>
): { ok: boolean; updatedStock: Record<string, number>; failedProductId?: string } {
  const next = { ...stockMap };
  for (const req of requested) {
    const avail = next[req.productId] ?? 0;
    if (req.quantity <= 0 || avail < req.quantity) {
      return { ok: false, updatedStock: stockMap, failedProductId: req.productId };
    }
  }
  for (const req of requested) {
    next[req.productId] = (next[req.productId] ?? 0) - req.quantity;
  }
  return { ok: true, updatedStock: next };
}

export function releaseInventoryReservation(
  stockMap: Record<string, number>,
  reserved: Array<{ productId: string; quantity: number }>
): Record<string, number> {
  const next = { ...stockMap };
  for (const r of reserved) {
    next[r.productId] = (next[r.productId] ?? 0) + Math.max(0, r.quantity);
  }
  return next;
}
