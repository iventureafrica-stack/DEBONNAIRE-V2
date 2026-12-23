import { useMemo, useState } from 'react';
import { Check, Heart, Plus, ShoppingBag, Sparkles, X } from 'lucide-react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../data/storeData';
import {
  HAWES_CURTIS_SHIRTS,
  SHIRT_BUNDLE_FOUR_UGX,
  SHIRT_CATEGORIES,
  SHIRT_FITS,
  type ShirtCategory,
  type ShirtFit,
  type ShirtProduct,
} from '../data/shirtsData';
import { AssetImage } from './AssetImage';

interface ApparelShirtsSectionProps {
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onAddToBag: (product: StoreProduct) => void;
  onAddItemsToBag: (products: StoreProduct[]) => void;
  onOpenSizingGuide: () => void;
  onEnquire: (subject: string) => void;
}

export function ApparelShirtsSection({
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onAddToBag,
  onAddItemsToBag,
  onOpenSizingGuide,
  onEnquire,
}: ApparelShirtsSectionProps) {
  const [category, setCategory] = useState<ShirtCategory>('All');
  const [fit, setFit] = useState<ShirtFit>('All Fits');
  const [showAll, setShowAll] = useState(false);
  const [bundleIds, setBundleIds] = useState<string[]>([]);

  const filtered = useMemo(() => {
    return HAWES_CURTIS_SHIRTS.filter((s) => {
      const catOk = category === 'All' || s.shirtCategories.includes(category);
      const fitOk = fit === 'All Fits' || s.fit === fit;
      return catOk && fitOk;
    });
  }, [category, fit]);

  const visibleShirts = showAll ? filtered : filtered.slice(0, 8);

  const bundleShirts = useMemo(
    () =>
      bundleIds
        .map((id) => HAWES_CURTIS_SHIRTS.find((s) => s.id === id))
        .filter((x): x is ShirtProduct => Boolean(x)),
    [bundleIds]
  );

  const toggleBundle = (id: string) => {
    setBundleIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const handleAddBundle = () => {
    if (!bundleShirts.length) return;
    const adjusted = bundleShirts.map((shirt) => ({
      ...shirt,
      priceUgx: bundleShirts.length === 4 ? shirt.multibuyPriceUgx : shirt.priceUgx,
    }));
    onAddItemsToBag(adjusted);
    setBundleIds([]);
  };

  return (
    <section
      id="shirts-catalog"
      className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
    >
      {/* Breadcrumb */}
      <nav
        aria-label="Apparel breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[10.5px] tracking-[0.14em] uppercase text-[#756764] mb-6"
      >
        <a href="#top" className="hover:text-[#4d1128] transition-colors">
          Home
        </a>
        <span aria-hidden="true">/</span>
        <span>Menswear</span>
        <span aria-hidden="true">/</span>
        <span>Shirts</span>
        <span aria-hidden="true">/</span>
        <span className="text-[#231117] font-medium">Business Casual Shirts</span>
      </nav>

      {/* Section Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-8">
        <div className="lg:col-span-7">
          <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#756764]">
            Department 01 · Apparel &amp; Jermyn Street Shirting
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] text-[#4d1128]">
            Men&rsquo;s Business Casual Shirts
          </h2>
          <p className="mt-3 text-[13px] font-light leading-relaxed text-[#4f4143] max-w-[64ch]">
            Versatile, adaptable, and sharp — our Business Casual collection pairs British Jermyn
            Street tailoring and 2-ply 80s non-iron cotton with contemporary silhouettes suited to
            boardroom, travel, and smart-casual schedules.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start xl:items-end justify-end gap-3">
          <button
            type="button"
            onClick={onOpenSizingGuide}
            className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] cursor-pointer"
          >
            Collar &amp; fit size guide
          </button>
          <button
            type="button"
            onClick={() => onEnquire('Apparel & Bespoke Shirting Order')}
            className="px-4 py-2 border border-[#4d1128] text-[#4d1128] hover:bg-[#4d1128] hover:text-[#fbf9f5] text-[10.5px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            Book Private Fitting
          </button>
        </div>
      </div>

      {/* Multibuy Privilege Banner */}
      <div className="bg-[#4d1128] text-[#fbf9f5] px-5 sm:px-7 py-4 mb-7 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <Sparkles className="w-4 h-4 text-[#dac59b] shrink-0 mt-0.5 sm:mt-0" strokeWidth={1.6} />
          <div>
            <p className="text-[11.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb]">
              Any 4 Shirts for {formatPrice(SHIRT_BUNDLE_FOUR_UGX, currency)}
            </p>
            <p className="text-[11.5px] font-light text-[#f0e6e0]/85 mt-0.5">
              Select any four Hawes &amp; Curtis shirts below to unlock multibuy pricing
              ({formatPrice(215000, currency)} each vs {formatPrice(398200, currency)} single).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#e8d9bb] tabular-nums">
            {bundleShirts.length} / 4 Selected
          </span>
          {bundleShirts.length > 0 && (
            <button
              type="button"
              onClick={() => setBundleIds([])}
              className="text-[10.5px] underline underline-offset-4 text-[#f0e6e0]/80 hover:text-[#fbf9f5] cursor-pointer"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            disabled={bundleShirts.length === 0}
            onClick={handleAddBundle}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#fbf9f5] text-[#231117] hover:bg-[#efe9de] disabled:opacity-45 disabled:cursor-not-allowed text-[10.5px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>
              {bundleShirts.length === 4 ? 'Add 4-Pack' : `Add (${bundleShirts.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* Category & Fit Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-5 border-b border-[#ece5d9]">
        <div className="flex flex-wrap items-center gap-2">
          {SHIRT_CATEGORIES.map((tab) => {
            const active = category === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setCategory(tab);
                  setShowAll(false);
                }}
                className={`px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4d1128] text-[#fbf9f5]'
                    : 'bg-transparent border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="shirt-fit-filter" className="text-[10.5px] tracking-[0.12em] uppercase text-[#756764]">
            Fit:
          </label>
          <select
            id="shirt-fit-filter"
            value={fit}
            onChange={(e) => setFit(e.target.value as ShirtFit)}
            className="bg-[#fbf9f5] border border-[#d9cebc] px-3 py-1.5 text-[11.5px] text-[#231117] focus:border-[#4d1128] focus:outline-none cursor-pointer"
          >
            {SHIRT_FITS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Shirts Grid */}
      {visibleShirts.length === 0 ? (
        <div className="py-12 text-center border border-[#e5ddd0] bg-[#f6f2ea]">
          <p className="font-serif text-[20px] text-[#4d1128]">No shirts match this combination</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setFit('All Fits');
            }}
            className="mt-3 text-[11.5px] font-medium underline underline-offset-4 text-[#231117] cursor-pointer"
          >
            Reset shirt filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {visibleShirts.map((shirt) => {
            const isWishlisted = wishlistIds.includes(shirt.id);
            const inBundle = bundleIds.includes(shirt.id);
            const bundleFull = bundleIds.length >= 4 && !inBundle;

            return (
              <article key={shirt.id} className="group flex flex-col h-full">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProduct(shirt)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProduct(shirt);
                    }
                  }}
                  className="relative aspect-[3/3.6] w-full bg-[#f2ece2] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d1128]"
                >
                  <AssetImage
                    src={shirt.image}
                    alt={shirt.name}
                    objectPosition={shirt.objectPosition || 'center center'}
                    loading="lazy"
                    className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />

                  {/* Subtle top-right wishlist button */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(shirt.id);
                    }}
                    aria-label={isWishlisted ? `Remove ${shirt.name} from wishlist` : `Save ${shirt.name} to wishlist`}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#fbf9f5]/92 border border-[#e2d9c9] flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer z-10"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#4d1128] text-[#4d1128]' : ''}`}
                      strokeWidth={1.4}
                    />
                  </button>

                  {/* Bottom-left quick bundle select button */}
                  <button
                    type="button"
                    disabled={bundleFull}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBundle(shirt.id);
                    }}
                    className={`absolute bottom-3 left-3 right-3 py-2 px-3 text-[10px] font-medium tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      inBundle
                        ? 'bg-[#4d1128] text-[#fbf9f5]'
                        : 'bg-[#fbf9f5]/94 text-[#231117] hover:bg-[#4d1128] hover:text-[#fbf9f5] opacity-95 md:opacity-0 md:group-hover:opacity-100'
                    } ${bundleFull ? 'opacity-40 cursor-not-allowed' : ''}`}
                  >
                    {inBundle ? (
                      <>
                        <Check className="w-3 h-3" strokeWidth={2} />
                        <span>In 4-Shirt Pack</span>
                        <X className="w-3 h-3 ml-1 opacity-75" strokeWidth={1.8} />
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" strokeWidth={1.8} />
                        <span>Add to 4-Pack</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Metadata */}
                <div className="pt-3.5 flex flex-col flex-1">
                  <p className="text-[9.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
                    {shirt.brand} · {shirt.fit}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(shirt)}
                    className="mt-1 text-left font-serif text-[16px] font-medium leading-snug text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer"
                  >
                    {shirt.name}
                  </button>
                  <p className="mt-0.5 text-[11px] font-light text-[#756764]">
                    {shirt.collar} · {shirt.cuff}
                  </p>

                  <div className="mt-auto pt-2.5 flex items-center justify-between gap-2">
                    <div className="text-[11px] tabular-nums leading-tight">
                      <span className="font-semibold text-[#231117]">
                        {formatPrice(shirt.priceUgx || 0, currency)}
                      </span>
                      <span className="mx-1.5 text-[#c7bba8]">|</span>
                      <span className="font-medium text-[#4d1128]">
                        {formatPrice(shirt.multibuyPriceUgx, currency)}
                      </span>
                      <span className="block text-[9.5px] text-[#756764] uppercase tracking-[0.06em]">
                        Single | Multibuy each
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToBag(shirt)}
                      aria-label={`Quick buy ${shirt.name}`}
                      className="text-[10px] font-medium tracking-[0.1em] uppercase text-[#4d1128] underline underline-offset-4 hover:text-[#231117] shrink-0 cursor-pointer"
                    >
                      Quick Buy
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Expand / Collapse all shirts */}
      {filtered.length > 8 && (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="px-7 py-2.5 border border-[#4d1128] text-[#4d1128] hover:bg-[#4d1128] hover:text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            {showAll ? 'Show featured 8 shirts' : `View all ${filtered.length} shirts`}
          </button>
        </div>
      )}
    </section>
  );
}
