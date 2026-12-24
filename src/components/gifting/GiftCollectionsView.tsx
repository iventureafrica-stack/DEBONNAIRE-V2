import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CalendarHeart,
  Check,
  Gift,
  Sparkles,
} from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type StoreProduct,
} from '../../data/storeData';
import { deriveGiftMetadata } from '../../lib/giftingEngine';
import type {
  CorporateGiftEnquiry,
  GiftOccasion,
  RecipientPreference,
} from '../../lib/giftingTypes';
import { generateGiftId, saveCorporateEnquiry } from '../../lib/giftingStore';
import { AssetImage } from '../AssetImage';
import { FragranceMonogramPlate } from '../FragranceMonogramPlate';
import type { AppRoute } from '../../lib/router';

interface GiftCollectionsViewProps {
  mode: 'hub' | 'collections';
  initialFilter?: string;
  catalogue: StoreProduct[];
  currency: CurrencyCode;
  onSelectProduct: (product: StoreProduct) => void;
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
  onStartBuilder: (preset?: {
    recipient?: RecipientPreference;
    occasion?: GiftOccasion;
    budgetUgx?: number;
  }) => void;
}

const COLLECTION_FILTERS = [
  { id: 'all', label: 'All Gifts' },
  { id: 'her', label: 'Gifts for Her' },
  { id: 'him', label: 'Gifts for Him' },
  { id: 'everyone', label: 'Gifts for Everyone' },
  { id: 'birthday', label: 'Birthday Gifts' },
  { id: 'anniversary', label: 'Anniversary Gifts' },
  { id: 'wedding', label: 'Wedding Gifts' },
  { id: 'corporate', label: 'Corporate Gifting' },
] as const;

export function GiftCollectionsView({
  mode,
  initialFilter = 'all',
  catalogue,
  currency,
  onSelectProduct,
  onNavigate,
  onStartBuilder,
}: GiftCollectionsViewProps) {
  const [activeFilter, setActiveFilter] = useState<string>(initialFilter || 'all');

  // Corporate gifting form state
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState(15);
  const [budgetPerGiftUgx, setBudgetPerGiftUgx] = useState(350000);
  const [corpOccasion, setCorpOccasion] = useState('Executive Appreciation');
  const [notes, setNotes] = useState('');
  const [corpSubmitted, setCorpSubmitted] = useState<CorporateGiftEnquiry | null>(null);

  const retailProducts = useMemo(
    () =>
      catalogue.filter(
        (p) => p.department !== 'Residences' && typeof p.priceUgx === 'number' && p.priceUgx > 0
      ),
    [catalogue]
  );

  const filteredProducts = useMemo(() => {
    const scored = retailProducts.map((product) => ({
      product,
      meta: deriveGiftMetadata(product),
    }));

    return scored
      .filter(({ product, meta }) => {
        if (activeFilter === 'her') return meta.recipientTags.includes('Woman');
        if (activeFilter === 'him') return meta.recipientTags.includes('Man');
        if (activeFilter === 'everyone') return product.audience === 'Unisex' || meta.recipientTags.includes('No gender preference');
        if (activeFilter === 'birthday') return meta.occasionTags.includes('Birthday');
        if (activeFilter === 'anniversary') return meta.occasionTags.includes('Anniversary');
        if (activeFilter === 'wedding') return meta.occasionTags.includes('Wedding');
        if (activeFilter === 'corporate') return meta.occasionTags.includes('Corporate gifting');
        return true;
      })
      .sort((a, b) => Number(Boolean(b.product.featuredGift)) - Number(Boolean(a.product.featuredGift)))
      .slice(0, 12)
      .map((x) => x.product);
  }, [retailProducts, activeFilter]);

  const handleCorporateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !email.trim()) return;
    const record: CorporateGiftEnquiry = {
      id: generateGiftId('corp'),
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      quantity: Math.max(1, Math.floor(quantity)),
      budgetPerGiftUgx: Math.max(0, Math.round(budgetPerGiftUgx)),
      occasion: corpOccasion.trim() || 'Corporate gifting',
      notes: notes.trim(),
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    saveCorporateEnquiry(record);
    setCorpSubmitted(record);
    setCompanyName('');
    setContactName('');
    setEmail('');
    setPhone('');
    setNotes('');
  };

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-16 space-y-14">
      {/* Hero Banner */}
      <div className="bg-[#13261d] text-[#fbf9f5] p-8 sm:p-12 md:p-14 border border-[#c8ae7d]/30 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="max-w-2xl space-y-4">
          <p className="text-[10.5px] font-medium tracking-[0.24em] uppercase text-[#e8d9bb]">
            {mode === 'hub' ? 'DÉBONNAIRE Smart Gifting' : 'Curated Gift Collections'}
          </p>
          <h1 className="text-[clamp(2rem,3.8vw,3.1rem)] font-medium leading-[1.1] tracking-[-0.015em]">
            {mode === 'hub'
              ? 'Gifts Curated to Their Taste & Your Exact Budget'
              : 'Browse by Recipient, Occasion & Programme'}
          </h1>
          <p className="text-[14px] font-light leading-relaxed text-[#f2eae4]/85 max-w-[56ch]">
            Every hamper is composed strictly from real retail inventory across fine fragrance, Jermyn Street tailoring, leather goods, and heritage couture — never residences.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onStartBuilder()}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#e8d9bb] hover:bg-[#f2e8d4] text-[#231117] text-[11.5px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.6} />
            <span>Build a Gift</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('account-gift-reminders')}
            className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#e8d9bb]/60 text-[#fbf9f5] hover:border-[#e8d9bb] text-[11.5px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            <CalendarHeart className="w-4 h-4" strokeWidth={1.6} />
            <span>Gift Reminders</span>
          </button>
        </div>
      </div>

      {/* Quick Start Cards on Hub */}
      {mode === 'hub' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              eyebrow: 'Guided Builder',
              title: 'Curate in Under 60 Seconds',
              desc: 'Pick recipient, occasion, budget ceiling, and theme to receive up to three validated hamper tiers.',
              cta: 'Start Builder',
              action: () => onStartBuilder(),
              icon: Sparkles,
            },
            {
              eyebrow: 'Occasion Calendar',
              title: 'Never Miss a Date',
              desc: 'Save birthdays and anniversaries (including Feb 29 leap days) with 30/14/7/1-day alerts and .ics exports.',
              cta: 'Open Reminders',
              action: () => onNavigate('account-gift-reminders'),
              icon: CalendarHeart,
            },
            {
              eyebrow: 'Executive Programmes',
              title: 'Corporate Gifting',
              desc: 'Bulk client hampers and branded presentation sleeves curated to your per-recipient budget.',
              cta: 'Enquire Below',
              action: () => {
                setActiveFilter('corporate');
                document.getElementById('corporate-gifting-form')?.scrollIntoView({ behavior: 'smooth' });
              },
              icon: Briefcase,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="border border-[#e2d9c9] bg-[#fbf9f5] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-2.5">
                  <Icon className="w-5 h-5 text-[#4d1128]" strokeWidth={1.5} />
                  <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                    {card.eyebrow}
                  </p>
                  <h2 className="text-[18px] font-medium text-[#231117]">{card.title}</h2>
                  <p className="text-[12.5px] font-light leading-relaxed text-[#5c4f4c]">
                    {card.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={card.action}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4d1128] hover:underline underline-offset-4 cursor-pointer self-start"
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Occasion Quick Launchers */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
              Browse Eligible Inventory
            </p>
            <h2 className="text-[22px] font-medium text-[#4d1128]">Gift Collections</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('account-saved-gifts')}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#4d1128] hover:underline underline-offset-4 cursor-pointer"
          >
            <Gift className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>View Saved Hampers</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {COLLECTION_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFilter(f.id)}
              className={`px-4 py-2 text-[11px] font-medium tracking-[0.1em] uppercase border transition-colors cursor-pointer ${
                activeFilter === f.id
                  ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                  : 'bg-[#fbf9f5] border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {activeFilter !== 'corporate' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
            {filteredProducts.map((p) => (
              <article
                key={p.id}
                className="border border-[#e5ddd0] bg-[#fbf9f5] hover:border-[#4d1128] transition-colors p-3 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(p)}
                  className="aspect-[4/5] w-full bg-[#f2ece2] overflow-hidden flex items-center justify-center cursor-pointer"
                >
                  {p.imageFit === 'monogram' || !p.image ? (
                    <FragranceMonogramPlate brand={p.brand} name={p.name} compact />
                  ) : (
                    <AssetImage
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      fit={p.imageFit === 'cover' ? 'cover' : 'contain'}
                      className={`w-full h-full ${
                        p.imageFit === 'multiply-contain' ? 'p-3 mix-blend-multiply' : ''
                      }`}
                    />
                  )}
                </button>
                <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-[#756764] truncate">
                  {p.brand} · {p.department}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectProduct(p)}
                  className="text-left text-[13.5px] font-medium text-[#231117] hover:text-[#4d1128] truncate cursor-pointer"
                >
                  {p.name}
                </button>
                <p className="mt-1 text-[12.5px] font-semibold text-[#4d1128] tabular-nums">
                  {p.priceUgx ? formatPrice(p.priceUgx, currency) : 'Private Enquiry'}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Corporate Gifting Section */}
      <div
        id="corporate-gifting-form"
        className="border border-[#dfd6c7] bg-[#f8f4ed] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-5 gap-8"
      >
        <div className="lg:col-span-2 space-y-3">
          <p className="text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#756764]">
            Bespoke Volume Orders
          </p>
          <h2 className="text-[24px] font-medium text-[#4d1128]">Corporate Gifting</h2>
          <p className="text-[13px] font-light leading-relaxed text-[#4f4143]">
            Commission executive gift hampers for client milestones, summits, and end-of-year appreciation across Kampala, Kigali, and Nairobi. Enquiries are logged for review in the Gifting Console.
          </p>
        </div>

        <div className="lg:col-span-3">
          {corpSubmitted ? (
            <div className="border border-[#13261d]/30 bg-[#fbf9f5] p-6 space-y-2">
              <div className="inline-flex items-center gap-2 text-[#13261d] text-[13px] font-semibold">
                <Check className="w-4 h-4" strokeWidth={2} />
                <span>Enquiry saved ({corpSubmitted.id})</span>
              </div>
              <p className="text-[12.5px] font-light text-[#4f4143]">
                Thank you, {corpSubmitted.contactName}. Your request for {corpSubmitted.quantity} hampers at{' '}
                {formatPrice(corpSubmitted.budgetPerGiftUgx, currency)} each has been saved locally in this browser. Production deployment connects this form to a backend desk notification workflow.
              </p>
              <button
                type="button"
                onClick={() => setCorpSubmitted(null)}
                className="mt-2 text-[11px] font-medium tracking-[0.12em] uppercase text-[#4d1128] underline underline-offset-4 cursor-pointer"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleCorporateSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company or organisation"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <input
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Contact person"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Work email"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone / WhatsApp (optional)"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#756764] mb-1">
                  Estimated Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] tabular-nums focus:border-[#4d1128] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#756764] mb-1">
                  Budget per Hamper (UGX)
                </label>
                <input
                  type="number"
                  min={50000}
                  step={10000}
                  value={budgetPerGiftUgx}
                  onChange={(e) => setBudgetPerGiftUgx(Number(e.target.value))}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] tabular-nums focus:border-[#4d1128] focus:outline-none"
                />
              </div>
              <input
                type="text"
                value={corpOccasion}
                onChange={(e) => setCorpOccasion(e.target.value)}
                placeholder="Occasion (e.g. Year-end Client Appreciation)"
                className="sm:col-span-2 bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Branding, delivery cities, or product preferences..."
                className="sm:col-span-2 bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
              />
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="px-7 py-3 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
                >
                  Request Corporate Proposal
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
