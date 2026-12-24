import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  Plus,
  RefreshCw,
  Share2,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type StoreProduct,
} from '../../data/storeData';
import type {
  DeliveryZoneOption,
  GiftHamper,
  HamperLineItem,
  PublicShareRecord,
} from '../../lib/giftingTypes';
import {
  buildPublicShareRecord,
  calculateHamperTotals,
  convertCurrencyToUgx,
  convertUgxToCurrencyInteger,
  getEligibleGiftProducts,
  toIntUgx,
} from '../../lib/giftingEngine';
import {
  encodeSharePayloadInHash,
  generateShareToken,
  loadAdminConfig,
  loadShares,
  revokeShareToken,
  saveHamper,
  saveShareRecord,
  trackGiftEvent,
} from '../../lib/giftingStore';
import { AssetImage } from '../AssetImage';
import { FragranceMonogramPlate } from '../FragranceMonogramPlate';
import type { AppRoute } from '../../lib/router';

interface HamperEditorViewProps {
  hamper: GiftHamper | null;
  catalogue: StoreProduct[];
  currency: CurrencyCode;
  onAddHamperToBag: (hamper: GiftHamper, packagingCostUgx: number, personalisationUgx: number) => void;
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
}

export function HamperEditorView({
  hamper: initialHamper,
  catalogue,
  currency,
  onAddHamperToBag,
  onNavigate,
}: HamperEditorViewProps) {
  const adminConfig = useMemo(() => loadAdminConfig(), []);
  const retailCatalogue = useMemo(
    () => catalogue.filter((p) => p.department !== 'Residences'),
    [catalogue]
  );

  const [draft, setDraft] = useState<GiftHamper | null>(initialHamper);
  const [savedNotice, setSavedNotice] = useState(false);
  const [pickerMode, setPickerMode] = useState<{ open: boolean; replaceIndex: number | null }>({
    open: false,
    replaceIndex: null,
  });
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerDept, setPickerDept] = useState<string>('All');

  // Share modal state
  const [shareOpen, setShareOpen] = useState(false);
  const [showPrices, setShowPrices] = useState(false);
  const [expiryDays, setExpiryDays] = useState<number>(30);
  const [activeShare, setActiveShare] = useState<PublicShareRecord | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [sharesVersion, setSharesVersion] = useState(0);

  const existingShares = useMemo(() => {
    void sharesVersion;
    if (!draft) return [];
    return loadShares().filter((s) => s.hamperId === draft.id);
  }, [draft, sharesVersion]);

  if (!draft) {
    return (
      <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-16 text-center space-y-4">
        <h1 className="text-[24px] font-medium text-[#4d1128]">Hamper not found</h1>
        <p className="text-[13px] font-light text-[#5c4f4c]">
          Start a new hamper in the Smart Gifting Builder or open one from Saved Gifts.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('gifts-build')}
            className="px-6 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            Build a Gift
          </button>
          <button
            type="button"
            onClick={() => onNavigate('account-saved-gifts')}
            className="px-6 py-2.5 border border-[#4d1128] text-[#4d1128] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            Saved Gifts
          </button>
        </div>
      </section>
    );
  }

  const packaging =
    adminConfig.packagingOptions.find((p) => p.id === draft.packagingId) ||
    adminConfig.packagingOptions[0];
  const deliveryZone =
    draft.deliveryZoneId === 'unknown'
      ? null
      : adminConfig.deliveryZones.find((z) => z.id === draft.deliveryZoneId) || null;

  const breakdown = calculateHamperTotals({
    items: draft.items,
    packaging,
    includePersonalisationCard: draft.includePersonalisationCard,
    deliveryZone,
    budgetMaxUgx: draft.budgetUgx,
    currency,
    taxRateBps: adminConfig.taxRateBps,
  });

  const canCheckout = draft.items.length > 0 && breakdown.withinBudget;

  const eligibleProducts = getEligibleGiftProducts(retailCatalogue).filter(({ product }) => {
    if (pickerDept !== 'All' && product.department !== pickerDept) return false;
    if (pickerQuery.trim()) {
      const q = pickerQuery.toLowerCase();
      return `${product.brand} ${product.name} ${product.subtitle}`.toLowerCase().includes(q);
    }
    return true;
  });

  const updateDraft = (patch: Partial<GiftHamper>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch, updatedAt: new Date().toISOString() } : prev));
    trackGiftEvent('gift_hamper_customised', {
      occasion: draft.occasion,
      tier: draft.tier,
      currency,
    });
  };

  const handleRemoveItem = (idx: number) => {
    updateDraft({ items: draft.items.filter((_, i) => i !== idx) });
  };

  const handleSelectProductFromPicker = (product: StoreProduct) => {
    const newItem: HamperLineItem = {
      productId: product.id,
      brand: product.brand,
      name: product.name,
      subtitle: product.subtitle,
      department: product.department,
      image: product.image,
      imageFit: product.imageFit,
      quantity: 1,
      unitPriceUgx: toIntUgx(product.priceUgx || 0),
      priceSnapshotAt: new Date().toISOString(),
    };
    if (pickerMode.replaceIndex !== null) {
      const next = [...draft.items];
      next[pickerMode.replaceIndex] = newItem;
      updateDraft({ items: next });
    } else {
      updateDraft({ items: [...draft.items, newItem] });
    }
    setPickerMode({ open: false, replaceIndex: null });
    setPickerQuery('');
  };

  const handleSave = (status: GiftHamper['status'] = 'Saved') => {
    const updated: GiftHamper = { ...draft, status, updatedAt: new Date().toISOString() };
    saveHamper(updated);
    setDraft(updated);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
    trackGiftEvent('gift_hamper_saved', {
      occasion: draft.occasion,
      tier: draft.tier,
      currency,
      itemCount: draft.items.length,
    });
  };

  const handleCreateShare = () => {
    const saved: GiftHamper = { ...draft, status: 'Saved', updatedAt: new Date().toISOString() };
    saveHamper(saved);
    setDraft(saved);

    const record = buildPublicShareRecord({
      hamper: saved,
      packaging,
      token: generateShareToken(),
      showPrices,
      expiresInDays: expiryDays > 0 ? expiryDays : undefined,
    });
    saveShareRecord(record);
    setActiveShare(record);
    setSharesVersion((v) => v + 1);
    trackGiftEvent('gift_hamper_shared', {
      occasion: draft.occasion,
      tier: draft.tier,
      itemCount: draft.items.length,
    });
  };

  const handleRevoke = (token: string) => {
    revokeShareToken(token);
    if (activeShare?.token === token) setActiveShare(null);
    setSharesVersion((v) => v + 1);
  };

  const shareUrl = activeShare ? encodeSharePayloadInHash(activeShare) : '';

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl || typeof navigator === 'undefined' || !navigator.share) return;
    try {
      await navigator.share({
        title: draft.title,
        text: `Explore this curated DÉBONNAIRE gift hamper: ${draft.title}`,
        url: shareUrl,
      });
    } catch {
      // Cancelled
    }
  };

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-14 pb-28">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#e5ddd0]">
        <div className="flex-1 max-w-2xl">
          <button
            type="button"
            onClick={() => onNavigate('gifts-build')}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#756764] hover:text-[#4d1128] cursor-pointer mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Back to Builder</span>
          </button>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
            Hamper Editor · {draft.tier || 'CUSTOM'} · {draft.occasion}
          </p>
          <input
            type="text"
            aria-label="Hamper title"
            value={draft.title}
            onChange={(e) => updateDraft({ title: e.target.value })}
            className="mt-1 w-full bg-transparent text-[clamp(1.5rem,2.8vw,2.2rem)] font-medium text-[#4d1128] border-b border-transparent focus:border-[#4d1128] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleSave('Saved')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#d6cab7] text-[11px] font-medium tracking-[0.12em] uppercase text-[#3d2c30] hover:border-[#4d1128] cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#13261d]" strokeWidth={2} />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" strokeWidth={1.6} />
                <span>Save Draft</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#4d1128] text-[11px] font-medium tracking-[0.12em] uppercase text-[#4d1128] hover:bg-[#f4efe6] cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Share</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Items & Personalisation */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] font-medium text-[#231117]">
              Hamper Items ({draft.items.length})
            </h2>
            <button
              type="button"
              onClick={() => setPickerMode({ open: true, replaceIndex: null })}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#13261d] hover:bg-[#1e3a2c] text-[#fbf9f5] text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Add Eligible Item</span>
            </button>
          </div>

          {draft.items.length === 0 ? (
            <div className="border border-dashed border-[#c8ae7d] bg-[#f8f4ed] p-10 text-center space-y-3">
              <p className="text-[14px] font-medium text-[#231117]">Your hamper is currently empty.</p>
              <p className="text-[12.5px] font-light text-[#5c4f4c]">
                Add at least one eligible product from live inventory to continue to bag.
              </p>
              <button
                type="button"
                onClick={() => setPickerMode({ open: true, replaceIndex: null })}
                className="px-5 py-2 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.12em] uppercase cursor-pointer"
              >
                Browse Eligible Items
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {draft.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 border border-[#e5ddd0] bg-[#fbf9f5] p-4"
                >
                  <div className="w-20 h-24 bg-[#f2ece2] shrink-0 overflow-hidden flex items-center justify-center">
                    {item.imageFit === 'monogram' || !item.image ? (
                      <FragranceMonogramPlate brand={item.brand} name={item.name} compact />
                    ) : (
                      <AssetImage
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        fit={item.imageFit === 'cover' ? 'cover' : 'contain'}
                        className={`w-full h-full ${
                          item.imageFit === 'multiply-contain' ? 'p-1.5 mix-blend-multiply' : ''
                        }`}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#756764]">
                      {item.brand} · {item.department}
                    </p>
                    <p className="text-[14.5px] font-medium text-[#231117]">{item.name}</p>
                    <p className="text-[12px] font-light text-[#5c4f4c]">{item.subtitle}</p>
                    <p className="mt-1.5 text-[13px] font-semibold text-[#4d1128] tabular-nums">
                      {formatPrice(item.unitPriceUgx, currency)}
                    </p>
                  </div>
                  <div className="flex sm:flex-col gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPickerMode({ open: true, replaceIndex: idx })}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-[#d6cab7] text-[10.5px] font-medium tracking-[0.1em] uppercase text-[#3d2c30] hover:border-[#4d1128] cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" strokeWidth={1.6} />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 border border-[#e5ddd0] text-[10.5px] font-medium tracking-[0.1em] uppercase text-[#756764] hover:text-[#4d1128] hover:border-[#4d1128] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" strokeWidth={1.6} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Packaging & Message */}
          <div className="border border-[#e5ddd0] bg-[#f8f4ed] p-5 space-y-5">
            <div>
              <h3 className="text-[14px] font-medium uppercase tracking-[0.12em] text-[#231117] mb-3">
                Packaging Finish
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {adminConfig.packagingOptions
                  .filter((p) => p.available)
                  .map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => updateDraft({ packagingId: pkg.id })}
                      className={`p-3.5 text-left border transition-colors cursor-pointer ${
                        draft.packagingId === pkg.id
                          ? 'border-[#4d1128] bg-[#fbf9f5]'
                          : 'border-[#dfd6c7] bg-transparent hover:border-[#4d1128]'
                      }`}
                    >
                      <div className="flex justify-between gap-2">
                        <span className="text-[12.5px] font-medium text-[#231117]">{pkg.name}</span>
                        <span className="text-[11.5px] font-semibold text-[#4d1128] tabular-nums">
                          {pkg.costUgx === 0 ? 'Free' : formatPrice(pkg.costUgx, currency)}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-light text-[#5c4f4c]">{pkg.description}</p>
                    </button>
                  ))}
              </div>
              <label className="mt-3 inline-flex items-center gap-2 text-[12px] text-[#3d2c30] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.includePersonalisationCard}
                  onChange={(e) => updateDraft({ includePersonalisationCard: e.target.checked })}
                  className="accent-[#4d1128]"
                />
                <span>
                  Include personalised calligraphy card (
                  {packaging.personalisationCostUgx === 0
                    ? 'Complimentary'
                    : formatPrice(packaging.personalisationCostUgx, currency)}
                  )
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="editor-budget"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Budget Ceiling ({currency})
                </label>
                <input
                  id="editor-budget"
                  type="number"
                  min={0}
                  value={convertUgxToCurrencyInteger(draft.budgetUgx, currency)}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    if (Number.isFinite(num) && num >= 0) {
                      updateDraft({ budgetUgx: convertCurrencyToUgx(num, currency) });
                    }
                  }}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] font-medium tabular-nums text-[#231117] focus:border-[#4d1128] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="editor-delivery"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
                >
                  Delivery Zone
                </label>
                <select
                  id="editor-delivery"
                  value={draft.deliveryZoneId}
                  onChange={(e) =>
                    updateDraft({
                      deliveryZoneId: e.target.value as DeliveryZoneOption['id'] | 'unknown',
                    })
                  }
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
                >
                  {adminConfig.deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.label} ({z.feeUgx === 0 ? 'Free' : formatPrice(z.feeUgx, currency)})
                    </option>
                  ))}
                  <option value="unknown">Decide later (provisional)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="editor-message"
                className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
              >
                Gift Message (Shown on card &amp; optional share link)
              </label>
              <textarea
                id="editor-message"
                rows={3}
                value={draft.message}
                onChange={(e) => updateDraft({ message: e.target.value })}
                placeholder="Add a warm personal note..."
                className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right: Sticky Budget Guardrail Panel */}
        <aside className="lg:sticky lg:top-24 self-start space-y-4">
          <div className="border border-[#dfd6c7] bg-[#fbf9f5] p-5 space-y-4">
            <h2 className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#4d1128]">
              Live Budget Breakdown
            </h2>

            <div className="space-y-2 text-[12.5px] border-b border-[#ece5d9] pb-3">
              <div className="flex justify-between text-[#5c4f4c]">
                <span>Products ({draft.items.length})</span>
                <span className="tabular-nums">
                  {formatPrice(breakdown.productsSubtotalUgx, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#5c4f4c]">
                <span>Packaging</span>
                <span className="tabular-nums">
                  {formatPrice(breakdown.packagingUgx, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#5c4f4c]">
                <span>Personalisation</span>
                <span className="tabular-nums">
                  {formatPrice(breakdown.personalisationUgx, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#5c4f4c]">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {breakdown.deliveryUgx === null
                    ? 'Pending'
                    : formatPrice(breakdown.deliveryUgx, currency)}
                </span>
              </div>
              {breakdown.taxUgx > 0 && (
                <div className="flex justify-between text-[#5c4f4c]">
                  <span>Estimated tax</span>
                  <span className="tabular-nums">{formatPrice(breakdown.taxUgx, currency)}</span>
                </div>
              )}
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-[13px] font-medium text-[#231117]">
                Total{breakdown.provisional ? ' (provisional)' : ''}
              </span>
              <span className="text-[18px] font-semibold text-[#4d1128] tabular-nums">
                {formatPrice(breakdown.totalKnownUgx, currency)}
              </span>
            </div>

            <div
              className={`p-3 text-[12px] border ${
                breakdown.withinBudget
                  ? 'border-[#13261d]/25 bg-[#13261d]/5 text-[#13261d]'
                  : 'border-[#7d1e32]/40 bg-[#4d1128]/5 text-[#4d1128]'
              }`}
            >
              {breakdown.withinBudget ? (
                <p className="font-medium tabular-nums">
                  {formatPrice(breakdown.remainingUgx, currency)} remaining under your ceiling.
                </p>
              ) : (
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.7} />
                  <p className="font-medium tabular-nums">
                    Exceeds budget ceiling by {formatPrice(breakdown.exceededByUgx, currency)}. Remove an item, switch packaging, or raise your ceiling.
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={!canCheckout}
              onClick={() => {
                saveHamper({ ...draft, status: 'Saved', updatedAt: new Date().toISOString() });
                onAddHamperToBag(draft, breakdown.packagingUgx, breakdown.personalisationUgx);
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 bg-[#4d1128] hover:bg-[#631834] disabled:opacity-45 text-[#fbf9f5] text-[11.5px] font-medium tracking-[0.14em] uppercase cursor-pointer disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
              <span>Add Hamper to Bag</span>
            </button>

            <p className="text-[11px] font-light text-[#756764]">
              Items are added to your bag with their individual real SKUs so stock and checkout validation stay item-accurate.
            </p>
          </div>
        </aside>
      </div>

      {/* Product Picker Modal */}
      {pickerMode.open && (
        <div
          className="fixed inset-0 z-50 bg-[#231117]/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Select eligible product"
        >
          <div className="bg-[#fbf9f5] w-full max-w-3xl max-h-[85vh] flex flex-col border border-[#dfd6c7]">
            <div className="px-5 py-4 border-b border-[#e5ddd0] flex items-center justify-between">
              <h3 className="text-[16px] font-medium text-[#4d1128]">
                {pickerMode.replaceIndex !== null ? 'Replace Hamper Item' : 'Add Eligible Item'}
              </h3>
              <button
                type="button"
                onClick={() => setPickerMode({ open: false, replaceIndex: null })}
                aria-label="Close product picker"
                className="w-8 h-8 flex items-center justify-center text-[#3d2c30] hover:text-[#4d1128] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="p-4 border-b border-[#ece5d9] flex flex-col sm:flex-row gap-3">
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => setPickerQuery(e.target.value)}
                placeholder="Search brand or product..."
                className="flex-1 bg-[#f8f4ed] border border-[#d6cab7] px-3.5 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <select
                value={pickerDept}
                onChange={(e) => setPickerDept(e.target.value)}
                aria-label="Filter by department"
                className="bg-[#f8f4ed] border border-[#d6cab7] px-3.5 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
              >
                <option value="All">All Departments</option>
                <option value="Fragrance">Fragrance</option>
                <option value="Apparel">Apparel</option>
                <option value="Footwear">Footwear</option>
                <option value="Travel">Travel</option>
                <option value="Leather">Leather</option>
                <option value="African Apparel">African Apparel</option>
              </select>
            </div>

            <div className="p-4 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
              {eligibleProducts.slice(0, 40).map(({ product }) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => handleSelectProductFromPicker(product)}
                  className="flex items-center gap-3 text-left p-2.5 border border-[#e5ddd0] hover:border-[#4d1128] bg-[#fbf9f5] cursor-pointer"
                >
                  <div className="w-14 h-16 bg-[#f2ece2] shrink-0 overflow-hidden flex items-center justify-center">
                    {product.imageFit === 'monogram' || !product.image ? (
                      <FragranceMonogramPlate brand={product.brand} name={product.name} compact />
                    ) : (
                      <AssetImage
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        fit={product.imageFit === 'cover' ? 'cover' : 'contain'}
                        className={`w-full h-full ${
                          product.imageFit === 'multiply-contain' ? 'p-1 mix-blend-multiply' : ''
                        }`}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#756764] truncate">
                      {product.brand} · {product.department}
                    </p>
                    <p className="text-[12.5px] font-medium text-[#231117] truncate">{product.name}</p>
                    <p className="text-[12px] font-semibold text-[#4d1128] tabular-nums">
                      {product.priceUgx ? formatPrice(product.priceUgx, currency) : 'Enquire'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {shareOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#231117]/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Share gift hamper"
        >
          <div className="bg-[#fbf9f5] w-full max-w-lg border border-[#dfd6c7] p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#ece5d9] pb-3">
              <h3 className="text-[17px] font-medium text-[#4d1128]">Share This Gift Hamper</h3>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Close share dialog"
                className="w-8 h-8 flex items-center justify-center text-[#3d2c30] hover:text-[#4d1128] cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={1.6} />
              </button>
            </div>

            <p className="text-[12px] font-light text-[#5c4f4c]">
              Shared links strip private notes, birthdays, relationships, and account details. Recipients see live catalogue pricing only when prices are enabled.
            </p>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-[12.5px] text-[#231117] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPrices}
                  onChange={(e) => setShowPrices(e.target.checked)}
                  className="accent-[#4d1128]"
                />
                <span>Display product prices on the shared page</span>
              </label>

              <div>
                <label
                  htmlFor="share-expiry"
                  className="block text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1"
                >
                  Link Expiration
                </label>
                <select
                  id="share-expiry"
                  value={expiryDays}
                  onChange={(e) => setExpiryDays(Number(e.target.value))}
                  className="w-full bg-[#f8f4ed] border border-[#d6cab7] px-3 py-2 text-[13px]"
                >
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                  <option value={0}>No expiry until revoked</option>
                </select>
              </div>

              <button
                type="button"
                onClick={handleCreateShare}
                className="w-full py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
              >
                Generate Secure Share Link
              </button>
            </div>

            {activeShare && (
              <div className="border border-[#c8ae7d] bg-[#f8f4ed] p-4 space-y-3">
                <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#13261d]">
                  Link ready ({activeShare.showPrices ? 'prices visible' : 'prices hidden'})
                </p>
                <p className="text-[11.5px] break-all bg-[#fbf9f5] border border-[#e5ddd0] p-2.5 text-[#3d2c30]">
                  {shareUrl}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#13261d] text-[#fbf9f5] text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `I curated a DÉBONNAIRE gift hamper: ${draft.title} — ${shareUrl}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#13261d] text-[#13261d] text-[11px] font-medium tracking-[0.1em] uppercase"
                  >
                    WhatsApp
                  </a>
                  {typeof navigator !== 'undefined' && 'share' in navigator && (
                    <button
                      type="button"
                      onClick={handleNativeShare}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#4d1128] text-[#4d1128] text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                    >
                      Share Sheet
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setShareOpen(false);
                      onNavigate('gifts-shared', { shareToken: activeShare.token });
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#d6cab7] text-[#3d2c30] text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                  >
                    Preview
                  </button>
                </div>
              </div>
            )}

            {existingShares.length > 0 && (
              <div className="pt-2 border-t border-[#ece5d9] space-y-2">
                <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
                  Previously Issued Links
                </p>
                {existingShares.map((s) => (
                  <div
                    key={s.token}
                    className="flex items-center justify-between gap-2 text-[11.5px] py-1.5 border-b border-[#ece5d9] last:border-b-0"
                  >
                    <span className="truncate text-[#4f4143]">
                      {s.token.slice(0, 10)}… · {s.revoked ? 'Revoked' : 'Active'} ·{' '}
                      {s.showPrices ? 'Prices on' : 'Prices hidden'}
                    </span>
                    {!s.revoked && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(s.token)}
                        className="text-[10.5px] uppercase tracking-[0.1em] text-[#4d1128] hover:underline cursor-pointer shrink-0"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
