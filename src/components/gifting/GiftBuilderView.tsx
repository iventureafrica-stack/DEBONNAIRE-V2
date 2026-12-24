import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Package,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type ProductDepartment,
  type StoreProduct,
} from '../../data/storeData';
import {
  GIFT_SEASON_THEMES,
  RECIPIENT_OPTIONS,
  RELATIONSHIP_OPTIONS,
  type DeliveryZoneOption,
  type GiftBuilderInput,
  type GiftHamper,
  type GiftOccasion,
  type GiftProposal,
  type GiftRecommendationResult,
  type GiftSeasonTheme,
  type RecipientPreference,
  type RelationshipType,
} from '../../lib/giftingTypes';
import {
  convertCurrencyToUgx,
  convertUgxToCurrencyInteger,
  generateGiftProposals,
} from '../../lib/giftingEngine';
import {
  generateGiftId,
  loadAdminConfig,
  saveHamper,
  trackGiftEvent,
} from '../../lib/giftingStore';
import { AssetImage } from '../AssetImage';
import { FragranceMonogramPlate } from '../FragranceMonogramPlate';
import type { AppRoute } from '../../lib/router';

interface GiftBuilderViewProps {
  catalogue: StoreProduct[];
  currency: CurrencyCode;
  initialRecipient?: RecipientPreference;
  initialOccasion?: GiftOccasion;
  initialBudgetUgx?: number;
  onCurrencyChange: (c: CurrencyCode) => void;
  onOpenHamper: (hamper: GiftHamper) => void;
  onAddProposalToBag: (proposal: GiftProposal, message: string, occasionLabel: string) => void;
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
}

const FRAGRANCE_FAMILIES = ['Amber & Woody', 'Floral', 'Fresh & Citrus', 'Spicy & Leather'];
const COLOUR_OPTIONS = ['Black', 'Navy', 'Burgundy & Rose', 'Ivory & White', 'Gold & Brown', 'Green'];
const RETAIL_DEPARTMENTS: ProductDepartment[] = [
  'Fragrance',
  'Apparel',
  'Footwear',
  'Travel',
  'Leather',
  'African Apparel',
];

const STEPS = [
  { id: 1, label: 'Recipient' },
  { id: 2, label: 'Occasion' },
  { id: 3, label: 'Budget' },
  { id: 4, label: 'Theme' },
  { id: 5, label: 'Preferences' },
  { id: 6, label: 'Curate' },
] as const;

export function GiftBuilderView({
  catalogue,
  currency,
  initialRecipient,
  initialOccasion,
  initialBudgetUgx,
  onCurrencyChange,
  onOpenHamper,
  onAddProposalToBag,
  onNavigate,
}: GiftBuilderViewProps) {
  const adminConfig = useMemo(() => loadAdminConfig(), []);
  const retailCatalogue = useMemo(
    () => catalogue.filter((p) => p.department !== 'Residences'),
    [catalogue]
  );

  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    retailCatalogue.forEach((p) => {
      if (p.priceUgx && p.priceUgx > 0) {
        counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 16)
      .map(([brand]) => brand);
  }, [retailCatalogue]);

  const [step, setStep] = useState<number>(1);
  const [recipientPreference, setRecipientPreference] = useState<RecipientPreference>(
    initialRecipient || 'No gender preference'
  );
  const [relationship, setRelationship] = useState<RelationshipType | ''>('');
  const [recipientLabel, setRecipientLabel] = useState('');
  const [occasion, setOccasion] = useState<GiftOccasion>(initialOccasion || 'Birthday');
  const [customOccasion, setCustomOccasion] = useState('');
  const [builderCurrency, setBuilderCurrency] = useState<CurrencyCode>(currency);
  const [budgetAmount, setBudgetAmount] = useState<number>(() => {
    const baseUgx = initialBudgetUgx || 500000;
    return convertUgxToCurrencyInteger(baseUgx, currency);
  });
  const [customBudgetText, setCustomBudgetText] = useState<string>(() => {
    const baseUgx = initialBudgetUgx || 500000;
    return String(convertUgxToCurrencyInteger(baseUgx, currency));
  });
  const [deliveryZoneId, setDeliveryZoneId] = useState<DeliveryZoneOption['id'] | 'unknown'>('kampala');
  const [packagingId, setPackagingId] = useState<string>(
    adminConfig.packagingOptions.find((p) => p.available)?.id || 'pkg-ivory-linen'
  );
  const [includePersonalisationCard, setIncludePersonalisationCard] = useState(true);
  const [seasonTheme, setSeasonTheme] = useState<GiftSeasonTheme>('Timeless elegance');
  const [favouriteBrands, setFavouriteBrands] = useState<string[]>([]);
  const [favouriteColours, setFavouriteColours] = useState<string[]>([]);
  const [preferredFragranceFamilies, setPreferredFragranceFamilies] = useState<string[]>([]);
  const [preferredCategories, setPreferredCategories] = useState<ProductDepartment[]>([]);
  const [excludedKeywordsText, setExcludedKeywordsText] = useState('');
  const [allergiesNote, setAllergiesNote] = useState('');
  const [giftMessage, setGiftMessage] = useState('');
  const [giftDate, setGiftDate] = useState('');

  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<GiftRecommendationResult | null>(null);

  useEffect(() => {
    trackGiftEvent('gift_builder_started');
  }, []);

  const handleBuilderCurrencyChange = (next: CurrencyCode) => {
    const currentUgx = convertCurrencyToUgx(budgetAmount, builderCurrency);
    const converted = convertUgxToCurrencyInteger(currentUgx, next);
    setBuilderCurrency(next);
    onCurrencyChange(next);
    setBudgetAmount(converted);
    setCustomBudgetText(String(converted));
  };

  const selectPresetUgx = (ugx: number) => {
    const converted = convertUgxToCurrencyInteger(ugx, builderCurrency);
    setBudgetAmount(converted);
    setCustomBudgetText(String(converted));
  };

  const toggleItem = <T extends string>(list: T[], item: T, setter: (next: T[]) => void) => {
    setter(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleGenerate = () => {
    const budgetUgx = convertCurrencyToUgx(budgetAmount, builderCurrency);
    setGenerating(true);
    setStep(6);

    const input: GiftBuilderInput = {
      recipientPreference,
      relationship: relationship || undefined,
      occasion,
      customOccasion: occasion === 'Custom occasion' ? customOccasion.trim() : undefined,
      budgetAmount,
      currency: builderCurrency,
      seasonTheme,
      favouriteBrands,
      favouriteColours,
      preferredFragranceFamilies,
      preferredCategories,
      excludedProductIds: [],
      excludedKeywords: excludedKeywordsText
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      allergiesNote: allergiesNote.trim() || undefined,
      giftMessage: giftMessage.trim() || undefined,
      deliveryZoneId,
      giftDate: giftDate || undefined,
      recipientLabel: recipientLabel.trim() || undefined,
      includePersonalisationCard,
      packagingId,
    };

    window.setTimeout(() => {
      const output = generateGiftProposals({
        catalogue: retailCatalogue,
        input,
        packagingOptions: adminConfig.packagingOptions,
        deliveryZones: adminConfig.deliveryZones,
        weights: adminConfig.weights,
        taxRateBps: adminConfig.taxRateBps,
      });
      setResult(output);
      setGenerating(false);

      trackGiftEvent('gift_builder_completed', {
        occasion,
        currency: builderCurrency,
        budgetBandUgx: budgetUgx,
      });
      trackGiftEvent('gift_recommendations_generated', {
        occasion,
        currency: builderCurrency,
        budgetBandUgx: budgetUgx,
        itemCount: output.proposals.length,
      });
    }, 240);
  };

  const createHamperFromProposal = (proposal: GiftProposal): GiftHamper => {
    const now = new Date().toISOString();
    const occasionTitle =
      occasion === 'Custom occasion' && customOccasion.trim()
        ? customOccasion.trim()
        : occasion;
    const title = recipientLabel.trim()
      ? `${proposal.label} ${occasionTitle} Gift for ${recipientLabel.trim()}`
      : `${proposal.label} ${occasionTitle} Hamper`;

    return {
      id: generateGiftId('hmp'),
      ownerId: 'local-client',
      title,
      tier: proposal.tier,
      recipientPreference,
      relationship: relationship || undefined,
      occasion,
      customOccasion: occasion === 'Custom occasion' ? customOccasion.trim() : undefined,
      seasonTheme,
      budgetUgx: proposal.breakdown.budgetMaxUgx,
      displayCurrency: builderCurrency,
      packagingId: proposal.packaging.id,
      includePersonalisationCard,
      deliveryZoneId,
      message: giftMessage.trim(),
      privateNotes: allergiesNote.trim() || undefined,
      items: proposal.items,
      explanation: proposal.explanation,
      status: 'Draft',
      createdAt: now,
      updatedAt: now,
    };
  };

  const handleCustomizeProposal = (proposal: GiftProposal) => {
    const hamper = createHamperFromProposal(proposal);
    saveHamper(hamper);
    onOpenHamper(hamper);
  };

  const occasionLabel =
    occasion === 'Custom occasion' && customOccasion.trim() ? customOccasion.trim() : occasion;
  const budgetUgxPreview = convertCurrencyToUgx(budgetAmount, builderCurrency);

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-14">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#e5ddd0]">
        <div className="max-w-2xl">
          <button
            type="button"
            onClick={() => onNavigate('gifts')}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#756764] hover:text-[#4d1128] cursor-pointer mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Smart Gifting Hub</span>
          </button>
          <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
            Live-Inventory Hamper Builder
          </p>
          <h1 className="mt-1.5 text-[clamp(1.8rem,3.4vw,2.65rem)] font-medium tracking-[-0.015em] text-[#4d1128]">
            Build a Thoughtful Gift Hamper
          </h1>
          <p className="mt-1.5 text-[13px] font-light leading-relaxed text-[#4f4143]">
            Every proposal uses verified retail catalogue items and stays strictly within your total budget including packaging, card, and delivery.
          </p>
        </div>

        <div className="border border-[#e2d9c9] bg-[#f6f2ea] px-4 py-3 text-right shrink-0">
          <p className="text-[10px] tracking-[0.16em] uppercase text-[#756764]">Target Ceiling</p>
          <p className="text-[16px] font-semibold text-[#4d1128] tabular-nums">
            {formatPrice(budgetUgxPreview, builderCurrency)}
          </p>
          <p className="text-[10.5px] font-light text-[#5c4f4c]">
            {deliveryZoneId === 'unknown'
              ? 'Provisional (delivery excluded)'
              : adminConfig.deliveryZones.find((z) => z.id === deliveryZoneId)?.label}
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <nav aria-label="Gift builder steps" className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        {STEPS.map((s) => {
          const active = step === s.id;
          const completed = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-[11px] font-medium tracking-[0.1em] uppercase whitespace-nowrap border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                  : completed
                  ? 'bg-[#f4efe6] border-[#c8ae7d] text-[#231117]'
                  : 'bg-[#fbf9f5] border-[#e2d9c9] text-[#756764] hover:border-[#4d1128]'
              }`}
            >
              <span className="tabular-nums text-[10px]">
                {completed ? <Check className="w-3 h-3" strokeWidth={2} /> : `0${s.id}`}
              </span>
              <span>{s.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Wizard Body */}
      <div className="mt-8 bg-[#fbf9f5] border border-[#e5ddd0] p-5 sm:p-8">
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-[20px] font-medium text-[#231117]">Who are you gifting?</h2>
              <p className="mt-1 text-[12.5px] font-light text-[#5c4f4c]">
                Recipient selection guides relevance lightly without locking out timeless unisex pieces.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {RECIPIENT_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setRecipientPreference(opt)}
                  className={`p-4 text-left border transition-colors cursor-pointer ${
                    recipientPreference === opt
                      ? 'border-[#4d1128] bg-[#4d1128] text-[#fbf9f5]'
                      : 'border-[#dfd6c7] bg-[#f8f4ed] text-[#231117] hover:border-[#4d1128]'
                  }`}
                >
                  <p className="text-[13px] font-medium">{opt}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2">
                  Relationship (Optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {RELATIONSHIP_OPTIONS.map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setRelationship(relationship === rel ? '' : rel)}
                      className={`px-3 py-1.5 text-[11.5px] border transition-colors cursor-pointer ${
                        relationship === rel
                          ? 'bg-[#13261d] border-[#13261d] text-[#fbf9f5]'
                          : 'bg-[#fbf9f5] border-[#d9cebc] text-[#4f4143] hover:border-[#13261d]'
                      }`}
                    >
                      {rel}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="recipient-label"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2"
                >
                  Recipient First Name or Label (Optional, kept private)
                </label>
                <input
                  id="recipient-label"
                  type="text"
                  value={recipientLabel}
                  onChange={(e) => setRecipientLabel(e.target.value)}
                  placeholder="e.g. Amara, Dad, Project Lead"
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] placeholder:text-[#928580] focus:border-[#4d1128] focus:outline-none"
                />
                <p className="mt-1.5 text-[11px] font-light text-[#756764]">
                  Never exposed in public share links.
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-[20px] font-medium text-[#231117]">What is the occasion?</h2>
              <p className="mt-1 text-[12.5px] font-light text-[#5c4f4c]">
                Choose from our active gifting occasions or specify your own moment.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {adminConfig.activeOccasions.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => setOccasion(occ)}
                  className={`px-4 py-3 text-left border text-[12.5px] font-medium transition-colors cursor-pointer ${
                    occasion === occ
                      ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                      : 'bg-[#f8f4ed] border-[#dfd6c7] text-[#231117] hover:border-[#4d1128]'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>

            {occasion === 'Custom occasion' && (
              <div className="max-w-md">
                <label
                  htmlFor="custom-occasion"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Describe the Occasion
                </label>
                <input
                  id="custom-occasion"
                  type="text"
                  value={customOccasion}
                  onChange={(e) => setCustomOccasion(e.target.value)}
                  placeholder="e.g. Housewarming, Retirement, Promotion"
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-[20px] font-medium text-[#231117]">Set your strict total budget</h2>
              <p className="mt-1 text-[12.5px] font-light text-[#5c4f4c]">
                All calculations use integer UGX. Proposals never exceed Products + Packaging + Personalisation + Delivery.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
                Currency
              </label>
              {(['UGX', 'USD', 'GBP', 'KES'] as CurrencyCode[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleBuilderCurrencyChange(c)}
                  className={`px-3 py-1.5 text-[11px] font-medium border cursor-pointer ${
                    builderCurrency === c
                      ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                      : 'border-[#d6cab7] text-[#4f4143] hover:border-[#4d1128]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div>
              <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2">
                Budget Presets
              </p>
              <div className="flex flex-wrap gap-2.5">
                {adminConfig.budgetPresetsUgx.map((presetUgx) => {
                  const presetValue = convertUgxToCurrencyInteger(presetUgx, builderCurrency);
                  const active = Math.abs(budgetUgxPreview - presetUgx) < 1000;
                  return (
                    <button
                      key={presetUgx}
                      type="button"
                      onClick={() => selectPresetUgx(presetUgx)}
                      className={`px-4 py-2 text-[12px] font-medium border tabular-nums cursor-pointer ${
                        active
                          ? 'bg-[#13261d] border-[#13261d] text-[#fbf9f5]'
                          : 'bg-[#f8f4ed] border-[#d9cebc] text-[#231117] hover:border-[#13261d]'
                      }`}
                    >
                      {formatPrice(presetUgx, builderCurrency)}
                      <span className="sr-only">{presetValue}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="custom-budget"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Custom Budget ({builderCurrency})
                </label>
                <input
                  id="custom-budget"
                  type="number"
                  min={0}
                  value={customBudgetText}
                  onChange={(e) => {
                    setCustomBudgetText(e.target.value);
                    const parsed = Number(e.target.value);
                    if (Number.isFinite(parsed) && parsed >= 0) {
                      setBudgetAmount(Math.round(parsed));
                    }
                  }}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[14px] font-medium tabular-nums text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="delivery-zone"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Delivery Zone
                </label>
                <select
                  id="delivery-zone"
                  value={deliveryZoneId}
                  onChange={(e) =>
                    setDeliveryZoneId(e.target.value as DeliveryZoneOption['id'] | 'unknown')
                  }
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                >
                  {adminConfig.deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.label} — {z.feeUgx === 0 ? 'Complimentary' : formatPrice(z.feeUgx, builderCurrency)} ({z.eta})
                    </option>
                  ))}
                  <option value="unknown">Decide later (provisional total)</option>
                </select>
              </div>
            </div>

            <div className="pt-2 space-y-3">
              <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
                Presentation Packaging
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {adminConfig.packagingOptions
                  .filter((p) => p.available)
                  .map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => setPackagingId(pkg.id)}
                      className={`p-3.5 text-left border transition-colors cursor-pointer ${
                        packagingId === pkg.id
                          ? 'border-[#4d1128] bg-[#f4efe6]'
                          : 'border-[#dfd6c7] bg-[#fbf9f5] hover:border-[#4d1128]'
                      }`}
                    >
                      <p className="text-[12.5px] font-medium text-[#231117]">{pkg.name}</p>
                      <p className="mt-0.5 text-[11px] font-light text-[#5c4f4c] line-clamp-2">
                        {pkg.description}
                      </p>
                      <p className="mt-2 text-[11.5px] font-semibold text-[#4d1128] tabular-nums">
                        {pkg.costUgx === 0 ? 'Complimentary' : formatPrice(pkg.costUgx, builderCurrency)}
                      </p>
                    </button>
                  ))}
              </div>
              <label className="inline-flex items-center gap-2 text-[12px] text-[#3d2c30] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePersonalisationCard}
                  onChange={(e) => setIncludePersonalisationCard(e.target.checked)}
                  className="accent-[#4d1128]"
                />
                <span>Include calligraphy gift card personalisation</span>
              </label>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-[20px] font-medium text-[#231117]">Choose a season or aesthetic theme</h2>
              <p className="mt-1 text-[12.5px] font-light text-[#5c4f4c]">
                East-Africa-aware seasonal curation tuned for equatorial warmth, highland evenings, and festive celebrations.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {GIFT_SEASON_THEMES.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => setSeasonTheme(theme)}
                  className={`px-3.5 py-3 text-left border text-[12px] font-medium transition-colors cursor-pointer ${
                    seasonTheme === theme
                      ? 'bg-[#13261d] border-[#13261d] text-[#fbf9f5]'
                      : 'bg-[#f8f4ed] border-[#dfd6c7] text-[#231117] hover:border-[#13261d]'
                  }`}
                >
                  {theme}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-6">
            <div className="flex items-start gap-2.5">
              <SlidersHorizontal className="w-4 h-4 text-[#4d1128] mt-1 shrink-0" strokeWidth={1.6} />
              <div>
                <h2 className="text-[20px] font-medium text-[#231117]">Optional preferences</h2>
                <p className="mt-1 text-[12.5px] font-light text-[#5c4f4c]">
                  Skip anything you are unsure about. Exclusions filter products before ranking.
                </p>
              </div>
            </div>

            <div>
              <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2">
                Preferred Categories
              </p>
              <div className="flex flex-wrap gap-2">
                {RETAIL_DEPARTMENTS.map((dept) => (
                  <button
                    key={dept}
                    type="button"
                    onClick={() => toggleItem(preferredCategories, dept, setPreferredCategories)}
                    className={`px-3 py-1.5 text-[11.5px] border cursor-pointer ${
                      preferredCategories.includes(dept)
                        ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                        : 'bg-[#fbf9f5] border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
                    }`}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2">
                Favourite Houses / Brands
              </p>
              <div className="flex flex-wrap gap-2">
                {availableBrands.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleItem(favouriteBrands, brand, setFavouriteBrands)}
                    className={`px-3 py-1.5 text-[11.5px] border cursor-pointer ${
                      favouriteBrands.includes(brand)
                        ? 'bg-[#13261d] border-[#13261d] text-[#fbf9f5]'
                        : 'bg-[#fbf9f5] border-[#d9cebc] text-[#4f4143] hover:border-[#13261d]'
                    }`}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2">
                  Fragrance Families
                </p>
                <div className="flex flex-wrap gap-2">
                  {FRAGRANCE_FAMILIES.map((fam) => (
                    <button
                      key={fam}
                      type="button"
                      onClick={() =>
                        toggleItem(preferredFragranceFamilies, fam, setPreferredFragranceFamilies)
                      }
                      className={`px-3 py-1.5 text-[11.5px] border cursor-pointer ${
                        preferredFragranceFamilies.includes(fam)
                          ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                          : 'bg-[#fbf9f5] border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
                      }`}
                    >
                      {fam}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2">
                  Colour Tones
                </p>
                <div className="flex flex-wrap gap-2">
                  {COLOUR_OPTIONS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => toggleItem(favouriteColours, col, setFavouriteColours)}
                      className={`px-3 py-1.5 text-[11.5px] border cursor-pointer ${
                        favouriteColours.includes(col)
                          ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                          : 'bg-[#fbf9f5] border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
                      }`}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="excluded-keywords"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Keywords to Avoid (comma separated)
                </label>
                <input
                  id="excluded-keywords"
                  type="text"
                  value={excludedKeywordsText}
                  onChange={(e) => setExcludedKeywordsText(e.target.value)}
                  placeholder="e.g. oud, rose, leather"
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="gift-date"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Target Gift Date (Optional)
                </label>
                <input
                  id="gift-date"
                  type="date"
                  value={giftDate}
                  onChange={(e) => setGiftDate(e.target.value)}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="gift-message"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Gift Card Message (Optional)
                </label>
                <textarea
                  id="gift-message"
                  rows={3}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  placeholder="Write a note to accompany your hamper..."
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="allergies-note"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Sensitivities or Private Notes (Never shared publicly)
                </label>
                <textarea
                  id="allergies-note"
                  rows={3}
                  value={allergiesNote}
                  onChange={(e) => setAllergiesNote(e.target.value)}
                  placeholder="e.g. Prefers subtle scents over heavy sillage"
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6">
            {!result && !generating ? (
              <div className="max-w-xl mx-auto text-center py-8 space-y-4">
                <Sparkles className="w-7 h-7 text-[#4d1128] mx-auto" strokeWidth={1.4} />
                <h2 className="text-[22px] font-medium text-[#231117]">Ready to curate your gift</h2>
                <p className="text-[13px] font-light text-[#5c4f4c]">
                  {recipientPreference} · {occasionLabel} · {seasonTheme} · Budget ceiling{' '}
                  <strong className="font-semibold text-[#4d1128] tabular-nums">
                    {formatPrice(budgetUgxPreview, builderCurrency)}
                  </strong>
                </p>
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex items-center gap-2 px-8 py-3 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11.5px] font-medium tracking-[0.16em] uppercase cursor-pointer"
                >
                  <span>Curate My Gift</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>
            ) : generating ? (
              <div className="py-12 text-center space-y-4" aria-busy="true">
                <RefreshCw className="w-6 h-6 text-[#4d1128] animate-spin mx-auto" strokeWidth={1.6} />
                <p className="text-[13px] font-medium tracking-[0.12em] uppercase text-[#4d1128]">
                  Scoring eligible catalogue items…
                </p>
                <p className="text-[12px] font-light text-[#5c4f4c]">
                  Enforcing live budget ceiling including packaging, personalisation, and delivery.
                </p>
              </div>
            ) : result && result.proposals.length === 0 ? (
              <div className="border border-[#c8ae7d] bg-[#f8f4ed] p-6 sm:p-8 space-y-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-[#4d1128] shrink-0 mt-0.5" strokeWidth={1.6} />
                  <div>
                    <h2 className="text-[18px] font-medium text-[#231117]">
                      No valid hamper fit this exact ceiling
                    </h2>
                    <p className="mt-1 text-[13px] font-light text-[#4f4143]">{result.emptyReason}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  {result.cheapestPossibleUgx && (
                    <button
                      type="button"
                      onClick={() => {
                        selectPresetUgx(result.cheapestPossibleUgx!);
                        setStep(3);
                      }}
                      className="px-5 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.12em] uppercase cursor-pointer"
                    >
                      Raise budget to {formatPrice(result.cheapestPossibleUgx, builderCurrency)}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const freePkg = adminConfig.packagingOptions.find((p) => p.costUgx === 0);
                      if (freePkg) setPackagingId(freePkg.id);
                      setIncludePersonalisationCard(false);
                      setStep(3);
                    }}
                    className="px-5 py-2.5 border border-[#4d1128] text-[#4d1128] text-[11px] font-medium tracking-[0.12em] uppercase cursor-pointer"
                  >
                    Use complimentary wrap
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setExcludedKeywordsText('');
                      setStep(5);
                    }}
                    className="px-5 py-2.5 border border-[#d6cab7] text-[#3d2c30] text-[11px] font-medium tracking-[0.12em] uppercase cursor-pointer"
                  >
                    Relax exclusions
                  </button>
                </div>
              </div>
            ) : (
              result && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#756764]">
                        {result.proposals.length} budget-verified proposal{result.proposals.length === 1 ? '' : 's'} from {result.eligibleCount} eligible SKUs
                      </p>
                      <h2 className="mt-1 text-[21px] font-medium text-[#231117]">
                        Select a Hamper to Personalise or Add to Bag
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={handleGenerate}
                      className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#d6cab7] text-[11px] font-medium tracking-[0.1em] uppercase text-[#3d2c30] hover:border-[#4d1128] cursor-pointer self-start"
                    >
                      <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.6} />
                      <span>Re-curate</span>
                    </button>
                  </div>

                  <p className="text-[11.5px] font-light text-[#5c4f4c] border-l-2 border-[#c8ae7d] pl-3">
                    {result.geminiNote}
                  </p>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {result.proposals.map((proposal) => (
                      <article
                        key={proposal.tier}
                        className="flex flex-col border border-[#dfd6c7] bg-[#fbf9f5] hover:border-[#4d1128] transition-colors"
                      >
                        <div className="bg-[#13261d] text-[#fbf9f5] px-5 py-3.5 flex items-center justify-between">
                          <div>
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[#e8d9bb]">
                              {proposal.tier}
                            </p>
                            <h3 className="text-[16px] font-medium">{proposal.label}</h3>
                          </div>
                          <span className="text-[11px] font-medium text-[#e8d9bb] tabular-nums">
                            Match {proposal.score}/100
                          </span>
                        </div>

                        <div className="p-5 flex-1 flex flex-col gap-4">
                          <p className="text-[12px] font-light text-[#4f4143] leading-relaxed">
                            {proposal.explanation}
                          </p>

                          <div className="space-y-3 divide-y divide-[#ece5d9]">
                            {proposal.items.map((item) => (
                              <div key={item.productId} className="pt-3 first:pt-0 flex items-center gap-3">
                                <div className="w-14 h-16 bg-[#f2ece2] shrink-0 overflow-hidden flex items-center justify-center">
                                  {item.imageFit === 'monogram' || !item.image ? (
                                    <FragranceMonogramPlate brand={item.brand} name={item.name} compact />
                                  ) : (
                                    <AssetImage
                                      src={item.image}
                                      alt={item.name}
                                      loading="lazy"
                                      fit={item.imageFit === 'cover' ? 'cover' : 'contain'}
                                      className={`w-full h-full ${
                                        item.imageFit === 'multiply-contain' ? 'p-1 mix-blend-multiply' : ''
                                      }`}
                                    />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#756764] truncate">
                                    {item.brand} · {item.department}
                                  </p>
                                  <p className="text-[12.5px] font-medium text-[#231117] truncate">
                                    {item.name}
                                  </p>
                                  <p className="text-[12px] font-semibold text-[#4d1128] tabular-nums">
                                    {formatPrice(item.unitPriceUgx, builderCurrency)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="mt-auto pt-4 border-t border-[#e5ddd0] space-y-1.5 text-[11.5px]">
                            <div className="flex justify-between text-[#5c4f4c]">
                              <span>Products</span>
                              <span className="tabular-nums">
                                {formatPrice(proposal.breakdown.productsSubtotalUgx, builderCurrency)}
                              </span>
                            </div>
                            <div className="flex justify-between text-[#5c4f4c]">
                              <span className="truncate pr-2">{proposal.packaging.name}</span>
                              <span className="tabular-nums">
                                {proposal.breakdown.packagingUgx === 0
                                  ? 'Free'
                                  : formatPrice(proposal.breakdown.packagingUgx, builderCurrency)}
                              </span>
                            </div>
                            {proposal.breakdown.personalisationUgx > 0 && (
                              <div className="flex justify-between text-[#5c4f4c]">
                                <span>Personalised card</span>
                                <span className="tabular-nums">
                                  {formatPrice(proposal.breakdown.personalisationUgx, builderCurrency)}
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between text-[#5c4f4c]">
                              <span>Delivery</span>
                              <span className="tabular-nums">
                                {proposal.breakdown.deliveryUgx === null
                                  ? 'Pending'
                                  : proposal.breakdown.deliveryUgx === 0
                                  ? 'Free'
                                  : formatPrice(proposal.breakdown.deliveryUgx, builderCurrency)}
                              </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-[#ece5d9] text-[13.5px] font-semibold text-[#231117]">
                              <span>
                                Total{proposal.breakdown.provisional ? ' (provisional)' : ''}
                              </span>
                              <span className="text-[#4d1128] tabular-nums">
                                {formatPrice(proposal.breakdown.totalKnownUgx, builderCurrency)}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-[#13261d] tabular-nums">
                              {formatPrice(proposal.breakdown.remainingUgx, builderCurrency)} under ceiling
                            </p>
                          </div>

                          <div className="pt-2 grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleCustomizeProposal(proposal)}
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#4d1128] text-[#4d1128] hover:bg-[#f4efe6] text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                            >
                              <Package className="w-3.5 h-3.5" strokeWidth={1.6} />
                              <span>Customise</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onAddProposalToBag(proposal, giftMessage.trim(), occasionLabel)
                              }
                              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                              <span>Add to Bag</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* Wizard Controls */}
        <div className="mt-8 pt-5 border-t border-[#e5ddd0] flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#d6cab7] text-[11px] font-medium tracking-[0.12em] uppercase text-[#3d2c30] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[#4d1128]"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back</span>
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(6, s + 1))}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
            </button>
          ) : step === 5 ? (
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-1.5 px-7 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>Curate My Gift</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep(3)}
              className="px-4 py-2.5 border border-[#d6cab7] text-[11px] font-medium tracking-[0.12em] uppercase text-[#3d2c30] hover:border-[#4d1128] cursor-pointer"
            >
              Edit Budget
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
