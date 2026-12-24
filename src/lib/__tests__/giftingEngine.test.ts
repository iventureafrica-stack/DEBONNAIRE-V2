import assert from 'node:assert/strict';
import type { StoreProduct } from '../../data/storeData';
import {
  DEFAULT_DELIVERY_ZONES,
  DEFAULT_PACKAGING_OPTIONS,
  DEFAULT_RECOMMENDATION_WEIGHTS,
  type GiftBuilderInput,
  type GiftHamper,
  type GiftReminderRecord,
} from '../giftingTypes';
import {
  buildPublicShareRecord,
  calculateHamperTotals,
  computeNextOccurrence,
  convertCurrencyToUgx,
  evaluateDueReminders,
  generateGiftProposals,
  getEligibleGiftProducts,
  isShareAccessible,
  releaseInventoryReservation,
  reserveInventoryAtomic,
  revalidateHamperItems,
} from '../giftingEngine';
import { buildRouteHash, parseHashRoute } from '../router';

function makeProduct(overrides: Partial<StoreProduct> & { id: string; priceUgx: number | null }): StoreProduct {
  return {
    brand: 'Creed',
    name: `Product ${overrides.id}`,
    subtitle: 'Fine fragrance',
    description: 'Authentic luxury piece',
    department: 'Fragrance',
    audience: 'Unisex',
    image: '',
    imageFit: 'card',
    details: [],
    ...overrides,
  };
}

const SAMPLE_CATALOGUE: StoreProduct[] = [
  makeProduct({ id: 'frg-1', name: 'Aventus 50ml', priceUgx: 320000, audience: 'Men', department: 'Fragrance' }),
  makeProduct({ id: 'frg-2', name: 'Rose 31', priceUgx: 240000, audience: 'Women', department: 'Fragrance', description: 'Soft floral rose amber' }),
  makeProduct({ id: 'acc-1', name: 'Calfskin Belt', priceUgx: 150000, audience: 'Unisex', department: 'Leather', brand: 'DÉBONNAIRE' }),
  makeProduct({ id: 'app-1', name: 'White Poplin Shirt', priceUgx: 210000, audience: 'Men', department: 'Apparel', brand: 'Hawes & Curtis' }),
  makeProduct({ id: 'res-1', name: 'Kampala Villa Stay', priceUgx: 1500000, audience: 'Unisex', department: 'Residences', brand: 'DÉBONNAIRE Stays' }),
];

const BASE_INPUT: GiftBuilderInput = {
  recipientPreference: 'No gender preference',
  occasion: 'Birthday',
  budgetAmount: 500000,
  currency: 'UGX',
  seasonTheme: 'Timeless elegance',
  favouriteBrands: [],
  favouriteColours: [],
  preferredFragranceFamilies: [],
  preferredCategories: [],
  excludedProductIds: [],
  excludedKeywords: [],
  deliveryZoneId: 'kampala',
  includePersonalisationCard: true,
  packagingId: 'pkg-ivory-linen',
};

const ivoryPkg = DEFAULT_PACKAGING_OPTIONS.find((p) => p.id === 'pkg-ivory-linen')!;
const kampalaZone = DEFAULT_DELIVERY_ZONES.find((z) => z.id === 'kampala')!;

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS ${String(passed).padStart(2, '0')}: ${name}`);
}

// 1. Budget below cheapest eligible hamper
test('Budget below cheapest eligible hamper returns 0 proposals with helpful reason', () => {
  const res = generateGiftProposals({
    catalogue: SAMPLE_CATALOGUE,
    input: { ...BASE_INPUT, budgetAmount: 50000 },
    packagingOptions: DEFAULT_PACKAGING_OPTIONS,
    deliveryZones: DEFAULT_DELIVERY_ZONES,
    weights: DEFAULT_RECOMMENDATION_WEIGHTS,
  });
  assert.equal(res.proposals.length, 0);
  assert.ok(res.cheapestPossibleUgx && res.cheapestPossibleUgx > 50000);
  assert.ok(res.emptyReason && res.emptyReason.length > 0);
});

// 2. Empty eligible product list
test('Empty eligible product list returns empty result gracefully', () => {
  const res = generateGiftProposals({
    catalogue: [makeProduct({ id: 'res-only', priceUgx: 500000, department: 'Residences' })],
    input: BASE_INPUT,
    packagingOptions: DEFAULT_PACKAGING_OPTIONS,
    deliveryZones: DEFAULT_DELIVERY_ZONES,
    weights: DEFAULT_RECOMMENDATION_WEIGHTS,
  });
  assert.equal(res.eligibleCount, 0);
  assert.equal(res.proposals.length, 0);
});

// 3. Out-of-stock product excluded
test('Out-of-stock products are strictly excluded from eligibility', () => {
  const eligible = getEligibleGiftProducts(SAMPLE_CATALOGUE, {
    inventoryOverrides: { 'frg-1': { inventoryAvailable: 0 } },
  });
  assert.equal(eligible.some((e) => e.product.id === 'frg-1'), false);
  assert.equal(eligible.some((e) => e.product.id === 'res-1'), false);
});

// 4. Product price change after sharing detected
test('Revalidation detects product price change after sharing', () => {
  const updatedCat = SAMPLE_CATALOGUE.map((p) =>
    p.id === 'frg-1' ? { ...p, priceUgx: 380000 } : p
  );
  const check = revalidateHamperItems(
    [{ productId: 'frg-1', name: 'Aventus 50ml', quantity: 1, priceSnapshotUgx: 320000 }],
    updatedCat
  );
  assert.equal(check.hasPriceChange, true);
  assert.equal(check.issues[0]?.type, 'price_changed');
  assert.equal(check.refreshedItems[0]?.unitPriceUgx, 380000);
});

// 5. Currency exchange rate change updates converted UGX budget
test('Currency exchange rate change alters converted UGX integer budget', () => {
  const a = convertCurrencyToUgx(100, 'USD', { USD: { rate: 1 / 3700 }, UGX: { rate: 1 }, GBP: { rate: 1 / 4700 }, KES: { rate: 1 / 28 } });
  const b = convertCurrencyToUgx(100, 'USD', { USD: { rate: 1 / 4000 }, UGX: { rate: 1 }, GBP: { rate: 1 / 4700 }, KES: { rate: 1 / 28 } });
  assert.equal(a, 370000);
  assert.equal(b, 400000);
});

// 6. Packaging cost pushes total above budget
test('Packaging cost pushing total over budget marks withinBudget false', () => {
  const breakdown = calculateHamperTotals({
    items: [{ unitPriceUgx: 190000, quantity: 1 }],
    packaging: ivoryPkg, // 20,000 + 10,000 card
    includePersonalisationCard: true,
    deliveryZone: null,
    budgetMaxUgx: 200000,
    currency: 'UGX',
  });
  assert.equal(breakdown.withinBudget, false);
  assert.equal(breakdown.exceededByUgx, 20000);
});

// 7. Delivery fee pushes total above budget
test('Delivery fee pushing total over budget marks withinBudget false', () => {
  const breakdown = calculateHamperTotals({
    items: [{ unitPriceUgx: 190000, quantity: 1 }],
    packaging: DEFAULT_PACKAGING_OPTIONS.find((p) => p.costUgx === 0)!,
    includePersonalisationCard: false,
    deliveryZone: kampalaZone, // 15,000
    budgetMaxUgx: 200000,
    currency: 'UGX',
  });
  assert.equal(breakdown.withinBudget, false);
  assert.equal(breakdown.exceededByUgx, 5000);
});

// 8. Recipient selects No gender preference
test('No gender preference includes eligible products across men, women, and unisex', () => {
  const res = generateGiftProposals({
    catalogue: SAMPLE_CATALOGUE,
    input: { ...BASE_INPUT, recipientPreference: 'No gender preference', budgetAmount: 800000 },
    packagingOptions: DEFAULT_PACKAGING_OPTIONS,
    deliveryZones: DEFAULT_DELIVERY_ZONES,
    weights: DEFAULT_RECOMMENDATION_WEIGHTS,
  });
  assert.ok(res.proposals.length >= 1);
  assert.ok(res.proposals.every((p) => p.breakdown.withinBudget));
});

// 9. Empty hamper handled safely
test('Empty hamper produces zero subtotal and zero packaging fee', () => {
  const breakdown = calculateHamperTotals({
    items: [],
    packaging: ivoryPkg,
    includePersonalisationCard: true,
    deliveryZone: kampalaZone,
    budgetMaxUgx: 300000,
    currency: 'UGX',
  });
  assert.equal(breakdown.productsSubtotalUgx, 0);
  assert.equal(breakdown.packagingUgx, 0);
  assert.equal(breakdown.personalisationUgx, 0);
  assert.equal(breakdown.withinBudget, true);
});

// 10. Share link structure & portable round-trip
test('Share link encodes and parses cleanly through router', () => {
  const hash = buildRouteHash('gifts-shared', { shareToken: 'abc123token' });
  assert.equal(hash, '#/gifts/shared/abc123token');
  const parsed = parseHashRoute(hash);
  assert.equal(parsed.route, 'gifts-shared');
  assert.equal(parsed.params.shareToken, 'abc123token');
});

const SAMPLE_HAMPER: GiftHamper = {
  id: 'hmp-1',
  ownerId: 'secret-owner-42',
  title: 'Birthday Edit',
  tier: 'BALANCED',
  recipientPreference: 'Woman',
  relationship: 'Spouse',
  occasion: 'Birthday',
  seasonTheme: 'Romantic',
  budgetUgx: 600000,
  displayCurrency: 'UGX',
  packagingId: ivoryPkg.id,
  includePersonalisationCard: true,
  deliveryZoneId: 'kampala',
  message: 'Happy birthday!',
  privateNotes: 'Secret home address and allergy details',
  items: [
    {
      productId: 'frg-2',
      brand: 'Creed',
      name: 'Rose 31',
      subtitle: 'Floral',
      department: 'Fragrance',
      image: '',
      imageFit: 'card',
      quantity: 1,
      unitPriceUgx: 240000,
      priceSnapshotAt: '2026-01-01T00:00:00.000Z',
    },
  ],
  explanation: 'Curated romantic gift',
  status: 'Saved',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

// 11. Expired and revoked share tokens rejected
test('Expired and revoked share tokens are rejected by isShareAccessible', () => {
  const share = buildPublicShareRecord({
    hamper: SAMPLE_HAMPER,
    packaging: ivoryPkg,
    token: 'tok-exp',
    showPrices: false,
    expiresInDays: 1,
  });
  assert.equal(isShareAccessible({ ...share, revoked: true }).valid, false);
  const future = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
  assert.equal(isShareAccessible(share, future).valid, false);
});

// 12. Anonymous public share accessible without owner/account ID
test('Anonymous public share is valid without owner/account ID', () => {
  const share = buildPublicShareRecord({
    hamper: SAMPLE_HAMPER,
    packaging: ivoryPkg,
    token: 'tok-ok',
    showPrices: false,
    expiresInDays: 30,
  });
  assert.equal(isShareAccessible(share).valid, true);
  assert.equal('ownerId' in share, false);
});

// 13. Private recipient info stripped from public share record
test('PublicShareRecord strips privateNotes, ownerId, relationship, and budget ceiling', () => {
  const share = buildPublicShareRecord({
    hamper: SAMPLE_HAMPER,
    packaging: ivoryPkg,
    token: 'tok-clean',
    showPrices: false,
  }) as unknown as Record<string, unknown>;
  assert.equal(share.privateNotes, undefined);
  assert.equal(share.ownerId, undefined);
  assert.equal(share.relationship, undefined);
  assert.equal(share.budgetUgx, undefined);
  assert.equal(JSON.stringify(share).includes('Secret home address'), false);
});

// 14. Birthday reminder crossing Dec -> Jan year boundary
test('Reminder crossing Dec -> Jan year boundary resolves to next year cleanly', () => {
  const occ = computeNextOccurrence(1, 5, new Date(2026, 11, 20)); // Dec 20, 2026
  assert.equal(occ.isoDate, '2027-01-05');
  assert.equal(occ.daysUntil, 16);
});

// 15. Leap-day birthday (Feb 29 on non-leap year -> Feb 28)
test('Leap-day birthday resolves to Feb 28 on non-leap years', () => {
  const occ = computeNextOccurrence(2, 29, new Date(2027, 0, 10)); // 2027 is not a leap year
  assert.equal(occ.isoDate, '2027-02-28');
  const occLeap = computeNextOccurrence(2, 29, new Date(2028, 0, 10)); // 2028 is leap year
  assert.equal(occLeap.isoDate, '2028-02-29');
});

// 16. Idempotent reminder delivery retries create 0 duplicates
test('Idempotent reminder delivery retries create zero duplicates', () => {
  const rem: GiftReminderRecord = {
    id: 'rem-1',
    ownerId: 'u1',
    recipientName: 'Nadia',
    relationship: 'Partner',
    occasion: 'Birthday',
    month: 1,
    day: 5,
    preferredBudgetUgx: 500000,
    intervalsDays: [30, 14, 7, 1],
    timezone: 'Africa/Kampala',
    inAppEnabled: true,
    emailConsent: false,
    whatsappOptIn: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
  const now = new Date(2026, 11, 25); // 11 days away -> triggers 30 and 14
  const firstRun = evaluateDueReminders([rem], [], now);
  assert.equal(firstRun.length, 2);
  const secondRun = evaluateDueReminders([rem], firstRun, now);
  assert.equal(secondRun.length, 0);
});

// 17. Payment failure releases reserved stock
test('Payment failure releases reserved stock accurately', () => {
  const initial = { 'frg-1': 2 };
  const reserved = reserveInventoryAtomic(initial, [{ productId: 'frg-1', quantity: 1 }]);
  assert.equal(reserved.ok, true);
  assert.equal(reserved.updatedStock['frg-1'], 1);
  const released = releaseInventoryReservation(reserved.updatedStock, [{ productId: 'frg-1', quantity: 1 }]);
  assert.equal(released['frg-1'], 2);
});

// 18. Two concurrent attempts for final stock unit allow only one
test('Two sequential/competing reservations for final stock unit allow only one', () => {
  const initial = { 'frg-1': 1 };
  const first = reserveInventoryAtomic(initial, [{ productId: 'frg-1', quantity: 1 }]);
  const second = reserveInventoryAtomic(first.updatedStock, [{ productId: 'frg-1', quantity: 1 }]);
  assert.equal(first.ok, true);
  assert.equal(second.ok, false);
  assert.equal(second.failedProductId, 'frg-1');
  assert.equal(first.updatedStock['frg-1'], 0);
});

// 19. Editing a saved hamper recalculates totals cleanly
test('Editing saved hamper items recalculates totals and remaining budget', () => {
  const before = calculateHamperTotals({
    items: [{ unitPriceUgx: 240000, quantity: 1 }],
    packaging: ivoryPkg,
    includePersonalisationCard: true,
    deliveryZone: kampalaZone,
    budgetMaxUgx: 500000,
    currency: 'UGX',
  });
  const after = calculateHamperTotals({
    items: [
      { unitPriceUgx: 240000, quantity: 1 },
      { unitPriceUgx: 150000, quantity: 1 },
    ],
    packaging: ivoryPkg,
    includePersonalisationCard: true,
    deliveryZone: kampalaZone,
    budgetMaxUgx: 500000,
    currency: 'UGX',
  });
  assert.equal(after.productsSubtotalUgx - before.productsSubtotalUgx, 150000);
  assert.equal(after.withinBudget, true);
  assert.equal(after.remainingUgx, 65000);
});

// 20. Reordering a hamper with discontinued products flags unavailable and preserves valid SKUs
test('Reordering hamper flags discontinued items and keeps valid SKUs', () => {
  const check = revalidateHamperItems(
    [
      { productId: 'discontinued-999', name: 'Old Edition', quantity: 1, priceSnapshotUgx: 100000 },
      { productId: 'acc-1', name: 'Calfskin Belt', quantity: 1, priceSnapshotUgx: 150000 },
    ],
    SAMPLE_CATALOGUE
  );
  assert.equal(check.hasUnavailable, true);
  assert.equal(check.issues.some((i) => i.type === 'discontinued'), true);
  assert.equal(check.refreshedItems.length, 1);
  assert.equal(check.refreshedItems[0]?.productId, 'acc-1');
});

console.log(`\nALL ${passed} SMART GIFTING ENGINE TESTS PASSED.`);
