import { useEffect, useState } from 'react';
import { Check, Minus, Plus, Ruler, Search, Trash2, X } from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type JournalArticle,
  type StoreProduct,
} from '../data/storeData';
import { AssetImage } from './AssetImage';
import { FragranceMonogramPlate } from './FragranceMonogramPlate';
import { HeroFilmBanner } from './HeroFilmBanner';

export interface BagItem {
  product: StoreProduct;
  quantity: number;
}

export function ProductDetailModal({
  product,
  currency,
  isWishlisted,
  onToggleWishlist,
  onAddToBag,
  onEnquire,
  onOpenSizingGuide,
  onClose,
}: {
  product: StoreProduct | null;
  currency: CurrencyCode;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
  onOpenSizingGuide: (tab: 'tailoring' | 'footwear', productName: string) => void;
  onClose: () => void;
}) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);

  useEffect(() => {
    setActiveMediaIndex(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const mediaSlides: Array<{ src: string; fit: StoreProduct['imageFit'] }> =
    product.image
      ? [
          { src: product.image, fit: product.imageFit },
          ...(product.gallery || [])
            .map((g, idx) => ({
              src: g,
              fit: product.galleryFits?.[idx] || 'cover',
            }))
            .filter((slide) => slide.src !== product.image),
        ]
      : [];
  const activeSlide = mediaSlides[activeMediaIndex] || mediaSlides[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[880px] max-h-[90vh] overflow-y-auto bg-[#fbf9f5] border border-[#e2d9c9] grid grid-cols-1 md:grid-cols-12 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-[#fbf9f5]/90 border border-[#e2d9c9] text-[#231117] hover:text-[#4d1128] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="md:col-span-6 bg-[#f2ece2] flex flex-col justify-between min-h-[340px]">
          <div className="flex-1 flex items-center justify-center min-h-[320px]">
            {activeSlide?.fit === 'multiply-contain' ? (
              <div className="p-8 sm:p-10 w-full h-full flex items-center justify-center overflow-hidden">
                <AssetImage
                  src={activeSlide.src}
                  alt={product.name}
                  fit="contain"
                  className="w-[84%] h-[84%] max-w-full max-h-full mix-blend-multiply"
                />
              </div>
            ) : !activeSlide || activeSlide.fit === 'monogram' ? (
              <div className="w-full h-full min-h-[340px]">
                <FragranceMonogramPlate
                  brand={product.brand}
                  name={product.name}
                  subtitle={product.subtitle}
                />
              </div>
            ) : activeSlide.fit === 'card' ? (
              <div className="p-4 w-full h-full flex items-center justify-center bg-[#231017]">
                <AssetImage
                  src={activeSlide.src}
                  alt={product.name}
                  fit="contain"
                  className="w-full max-w-[420px] h-auto rounded-lg shadow-xl"
                />
              </div>
            ) : (
              <AssetImage
                src={activeSlide.src}
                alt={product.name}
                objectPosition={product.objectPosition || 'center center'}
                className="w-full h-full min-h-[340px]"
              />
            )}
          </div>

          {mediaSlides.length > 1 && (
            <div className="flex items-center gap-2 p-3 bg-[#ebe4d7]/80 border-t border-[#ded5c5] overflow-x-auto">
              {mediaSlides.map((slide, idx) => (
                <button
                  key={`${slide.src}-${idx}`}
                  type="button"
                  onClick={() => setActiveMediaIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${product.name}`}
                  className={`w-14 h-14 shrink-0 overflow-hidden border transition-all cursor-pointer ${
                    idx === activeMediaIndex
                      ? 'border-[#4d1128] ring-1 ring-[#4d1128]'
                      : 'border-[#d6cab7] opacity-75 hover:opacity-100'
                  } ${slide.fit === 'multiply-contain' ? 'bg-[#fbf9f5] p-1.5' : 'bg-[#1c0c12]'}`}
                >
                  <AssetImage
                    src={slide.src}
                    alt={`${product.name} view ${idx + 1}`}
                    fit={slide.fit === 'multiply-contain' ? 'contain' : 'cover'}
                    objectPosition={product.objectPosition || 'center center'}
                    className={`w-full h-full ${slide.fit === 'multiply-contain' ? 'mix-blend-multiply' : ''}`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-6 p-7 sm:p-10 flex flex-col justify-between gap-6">
          <div>
            <p className="text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#756764]">
              {product.brand} · {product.department}
            </p>
            <h2
              id="pdp-title"
              className="mt-2 font-serif text-[30px] font-medium leading-tight text-[#231117]"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-[12.5px] text-[#756764]">{product.subtitle}</p>

            <div className="mt-4 pb-4 border-b border-[#e5ddd0]">
              {product.priceUgx !== null ? (
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <p className="text-[18px] font-semibold text-[#4d1128] tabular-nums">
                    {product.pricePrefix ? `${product.pricePrefix} ` : ''}
                    {formatPrice(product.priceUgx, currency)}
                  </p>
                  {product.multibuyPriceUgx && (
                    <p className="text-[12px] font-medium text-[#756764] tabular-nums">
                      | {formatPrice(product.multibuyPriceUgx, currency)} each in 4-shirt pack
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[14px] font-medium text-[#4d1128]">
                  Available by private enquiry
                </p>
              )}
            </div>

            <p className="mt-5 text-[13.5px] font-light leading-[1.7] text-[#4f4143]">
              {product.description}
            </p>

            <ul className="mt-5 space-y-1.5 text-[12px] text-[#4f4143]">
              {product.details.map((d) => (
                <li key={d} className="flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-[#4d1128]" aria-hidden="true" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>

            {(product.department === 'Footwear' ||
              product.department === 'Couture' ||
              product.department === 'Apparel' ||
              product.department === 'African Apparel') && (
              <button
                type="button"
                onClick={() => {
                  const targetTab = product.department === 'Footwear' ? 'footwear' : 'tailoring';
                  const pName = product.name;
                  onClose();
                  onOpenSizingGuide(targetTab, pName);
                }}
                className="mt-5 inline-flex items-center gap-2 text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                Sizing & measurements guide
              </button>
            )}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#e5ddd0]">
            {product.priceUgx !== null ? (
              <button
                type="button"
                onClick={() => {
                  onAddToBag(product);
                  onClose();
                }}
                className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                Add to Bag
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const subj = `${product.name} (${product.brand})`;
                  onClose();
                  onEnquire(subj);
                }}
                className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                Enquire Privately
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="w-full py-3 border border-[#d6cab7] hover:border-[#4d1128] text-[#231117] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              {isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShoppingBagDrawer({
  open,
  items,
  currency,
  onUpdateQty,
  onRemove,
  onClear,
  onClose,
}: {
  open: boolean;
  items: BagItem[];
  currency: CurrencyCode;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const [orderRef, setOrderRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) setOrderRef(null);
  }, [open]);

  if (!open) return null;

  const subtotalUgx = items.reduce(
    (sum, item) => sum + (item.product.priceUgx || 0) * item.quantity,
    0
  );

  const handleCheckout = () => {
    setOrderRef(`DBN-${Math.floor(1000 + Math.random() * 9000)}`);
    onClear();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-[75] flex justify-end bg-[#1c0c12]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] h-full bg-[#fbf9f5] border-l border-[#e2d9c9] flex flex-col justify-between p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-5 border-b border-[#e5ddd0]">
          <h2 className="font-serif text-[26px] font-medium text-[#231117]">Your Bag</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6">
          {orderRef ? (
            <div className="py-12 text-center">
              <div className="w-12 h-12 rounded-full bg-[#4d1128]/10 text-[#4d1128] flex items-center justify-center mx-auto mb-5">
                <Check className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#231117]">
                Order Request Confirmed
              </h3>
              <p className="mt-3 text-[13px] font-light leading-relaxed text-[#4f4143]">
                Our concierge team is preparing your gift-wrapped selection for dispatch.
              </p>
              <p className="mt-4 text-[11px] font-medium tracking-[0.18em] uppercase text-[#4d1128] tabular-nums">
                Reference · {orderRef}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-8 px-6 py-3 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : items.length === 0 ? (
            <p className="py-16 text-center text-[13.5px] font-light text-[#756764]">
              Your shopping bag is currently empty.
            </p>
          ) : (
            <div className="space-y-5">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex gap-4 pb-5 border-b border-[#ece5d9]"
                >
                  <div className="w-20 h-24 bg-[#f2ece2] shrink-0 flex items-center justify-center overflow-hidden">
                    {product.imageFit === 'monogram' || !product.image ? (
                      <FragranceMonogramPlate
                        brand={product.brand}
                        name={product.name}
                        compact
                      />
                    ) : (
                      <AssetImage
                        src={product.image}
                        alt={product.name}
                        fit={product.imageFit === 'cover' ? 'cover' : 'contain'}
                        objectPosition={product.objectPosition || 'center center'}
                        className={`w-full h-full ${
                          product.imageFit === 'multiply-contain' ? 'p-2 mix-blend-multiply' : ''
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#756764]">
                      {product.brand}
                    </p>
                    <p className="font-serif text-[16px] font-medium text-[#231117] truncate">
                      {product.name}
                    </p>
                    <p className="text-[12px] font-semibold text-[#4d1128] mt-1 tabular-nums">
                      {formatPrice((product.priceUgx || 0) * quantity, currency)}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#d9cebc]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#231117] hover:bg-[#efe9de] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-[12px] tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#231117] hover:bg-[#efe9de] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#756764] hover:text-[#4d1128] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !orderRef && (
          <div className="pt-5 border-t border-[#e5ddd0] space-y-4">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-[#4f4143]">Estimated Subtotal</span>
              <span className="font-semibold text-[#231117] tabular-nums">
                {formatPrice(subtotalUgx, currency)}
              </span>
            </div>
            <p className="text-[11px] font-light text-[#756764]">
              Includes complimentary gift wrapping. Delivery confirmed by our Kampala, Kigali, or
              Nairobi desk.
            </p>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
            >
              Confirm Order Request
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function WishlistDrawer({
  open,
  products,
  currency,
  onSelect,
  onRemove,
  onClose,
}: {
  open: boolean;
  products: StoreProduct[];
  currency: CurrencyCode;
  onSelect: (product: StoreProduct) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
      className="fixed inset-0 z-[75] flex justify-end bg-[#1c0c12]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] h-full bg-[#fbf9f5] border-l border-[#e2d9c9] flex flex-col p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-5 border-b border-[#e5ddd0]">
          <h2 className="font-serif text-[26px] font-medium text-[#231117]">Saved Pieces</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6">
          {products.length === 0 ? (
            <p className="py-16 text-center text-[13.5px] font-light text-[#756764]">
              Save your preferred fragrances, footwear, travel pieces, and suites here.
            </p>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 pb-4 border-b border-[#ece5d9] items-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelect(product);
                    }}
                    className="w-16 h-20 bg-[#f2ece2] shrink-0 flex items-center justify-center overflow-hidden cursor-pointer"
                  >
                    {product.imageFit === 'monogram' || !product.image ? (
                      <FragranceMonogramPlate
                        brand={product.brand}
                        name={product.name}
                        compact
                      />
                    ) : (
                      <AssetImage
                        src={product.image}
                        alt={product.name}
                        fit={product.imageFit === 'cover' ? 'cover' : 'contain'}
                        objectPosition={product.objectPosition || 'center center'}
                        className={`w-full h-full ${
                          product.imageFit === 'multiply-contain' ? 'p-2 mix-blend-multiply' : ''
                        }`}
                      />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#756764] truncate">
                      {product.brand}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelect(product);
                      }}
                      className="font-serif text-[16px] font-medium text-[#231117] hover:text-[#4d1128] truncate block cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="text-[11.5px] text-[#4d1128] mt-0.5 tabular-nums">
                      {product.priceUgx !== null ? formatPrice(product.priceUgx, currency) : 'Enquire'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="text-[#756764] hover:text-[#4d1128] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SearchOverlay({
  open,
  products,
  currency,
  onSelect,
  onClose,
}: {
  open: boolean;
  products: StoreProduct[];
  currency: CurrencyCode;
  onSelect: (p: StoreProduct) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.brand.toLowerCase().includes(trimmed) ||
          p.department.toLowerCase().includes(trimmed)
      )
    : products.slice(0, 6);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search collection"
      className="fixed inset-0 z-[75] flex items-start justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-4 sm:p-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] bg-[#fbf9f5] border border-[#e2d9c9] p-6 sm:p-8 shadow-2xl mt-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#d9cebc] pb-3">
          <Search className="w-4 h-4 text-[#756764]" strokeWidth={1.5} />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fragrance, Oxford, carry-on, residence..."
            className="flex-1 bg-transparent text-[14px] text-[#231117] placeholder:text-[#928580] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
          {matches.length === 0 ? (
            <p className="col-span-2 py-8 text-center text-[13px] text-[#756764]">
              No matches found for “{query}”.
            </p>
          ) : (
            matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelect(p);
                }}
                className="flex items-center gap-3.5 text-left p-2 hover:bg-[#f2ece2] transition-colors cursor-pointer"
              >
                <div className="w-14 h-16 bg-[#f2ece2] shrink-0 flex items-center justify-center overflow-hidden">
                  {p.imageFit === 'monogram' || !p.image ? (
                    <FragranceMonogramPlate brand={p.brand} name={p.name} compact />
                  ) : (
                    <AssetImage
                      src={p.image}
                      alt={p.name}
                      fit={p.imageFit === 'cover' ? 'cover' : 'contain'}
                      objectPosition={p.objectPosition || 'center center'}
                      className={`w-full h-full ${
                        p.imageFit === 'multiply-contain' ? 'p-1.5 mix-blend-multiply' : ''
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#756764] truncate">
                    {p.brand}
                  </p>
                  <p className="font-serif text-[15px] font-medium text-[#231117] truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] font-medium text-[#4d1128] tabular-nums">
                    {p.priceUgx !== null ? formatPrice(p.priceUgx, currency) : 'Enquire'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function JournalModal({
  article,
  onClose,
}: {
  article: JournalArticle | null;
  onClose: () => void;
}) {
  if (!article) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-modal-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[700px] max-h-[88vh] overflow-y-auto bg-[#fbf9f5] border border-[#e2d9c9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-[#fbf9f5]/90 border border-[#e2d9c9] text-[#231117] hover:text-[#4d1128] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="h-[320px] sm:h-[400px] w-full bg-[#e8e1d5] overflow-hidden">
          <AssetImage
            src={article.image}
            alt={article.title}
            objectPosition={article.objectPosition || 'center 12%'}
            className="w-full h-full"
          />
        </div>

        <div className="p-7 sm:p-10 bg-[#f6f1e7]">
          <div className="border-t-2 border-b border-[#231117] py-1.5 mb-5 flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#4f4143]">
            <span>The DÉBONNAIRE Gazette · {article.edition}</span>
            <span>{article.date}</span>
          </div>

          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#4d1128]">
            {article.category} · {article.location}
          </p>
          <h2
            id="journal-modal-title"
            className="mt-1.5 font-serif text-[32px] font-medium leading-[1.08] text-[#231117]"
          >
            {article.title}
          </h2>
          {article.subtitle && (
            <p className="mt-2 font-serif italic text-[17px] leading-snug text-[#4f4143]">
              {article.subtitle}
            </p>
          )}
          <p className="mt-2.5 text-[10.5px] tracking-[0.14em] uppercase text-[#756764]">
            {article.byline} · {article.readTime}
          </p>

          {article.pullQuote && (
            <blockquote className="mt-6 border-t border-b border-[#cfc3ae] py-3.5 font-serif italic text-[18px] leading-snug text-[#4d1128]">
              &ldquo;{article.pullQuote}&rdquo;
            </blockquote>
          )}

          <div className="mt-6 space-y-4 text-[14px] font-light leading-[1.82] text-[#2f2326]">
            {article.paragraphs.map((para, idx) => (
              <p
                key={`intro-${idx}`}
                className={
                  idx === 0
                    ? 'first-letter:float-left first-letter:font-serif first-letter:text-[3.5rem] first-letter:leading-[0.82] first-letter:pr-2.5 first-letter:pt-0.5 first-letter:font-medium first-letter:text-[#4d1128]'
                    : ''
                }
              >
                {para}
              </p>
            ))}
          </div>

          {article.sections && article.sections.length > 0 && (
            <div className="mt-8 space-y-8">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-3.5">
                  <h3 className="font-serif text-[23px] font-medium leading-snug text-[#231117] pt-4 border-t border-[#d8cdba]">
                    {section.heading}
                  </h3>

                  {section.list && (
                    <ul className="space-y-2.5 py-2 pl-4 border-l-2 border-[#4d1128]/60 text-[13.5px] font-light leading-[1.7] text-[#2f2326]">
                      {section.list.map((entry) => (
                        <li key={entry.label}>
                          <strong className="font-semibold text-[#231117]">{entry.label}:</strong>{' '}
                          {entry.text}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.items && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-1">
                      {section.items.map((item) => (
                        <div
                          key={item.title}
                          className="border border-[#d8cdba] bg-[#fbf9f5] p-4"
                        >
                          <p className="font-serif text-[16.5px] font-medium text-[#4d1128]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-[12.5px] font-light leading-[1.68] text-[#3a2c2f]">
                            {item.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.paragraphs &&
                    section.paragraphs.map((para, pIdx) => (
                      <p
                        key={`${section.heading}-${pIdx}`}
                        className="text-[14px] font-light leading-[1.82] text-[#2f2326]"
                      >
                        {para}
                      </p>
                    ))}

                  {section.subsections && section.subsections.length > 0 && (
                    <div className="mt-5 space-y-5 pl-4 sm:pl-5 border-l border-[#cfc3ae]">
                      {section.subsections.map((sub) => (
                        <div key={sub.heading} className="space-y-2.5">
                          <h4 className="font-serif text-[19px] font-medium leading-snug text-[#4d1128]">
                            {sub.heading}
                          </h4>
                          {sub.paragraphs.map((para, spIdx) => (
                            <p
                              key={`${sub.heading}-${spIdx}`}
                              className="text-[14px] font-light leading-[1.82] text-[#2f2326]"
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}

          {article.closingLine && (
            <div className="mt-8 pt-5 border-t-[2px] border-[#231117] text-center space-y-2">
              <p className="font-serif text-[17px] font-medium leading-snug text-[#231117]">
                {article.closingLine}
              </p>
              {article.closingTagline && (
                <p className="font-serif italic text-[14.5px] text-[#4d1128]">
                  {article.closingTagline}
                </p>
              )}
            </div>
          )}

          {article.editorialNote && (
            <p className="mt-6 pt-4 border-t border-[#d8cdba] text-[11.5px] font-serif italic leading-relaxed text-[#6b5d5a]">
              {article.editorialNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function BrandFilmModal({
  open,
  onClose,
  onOpenConcierge,
}: {
  open: boolean;
  onClose: () => void;
  onOpenConcierge: (subject?: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DÉBONNAIRE Brand Film"
      className="fixed inset-0 z-[90] bg-[#08120e] overflow-y-auto"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close brand film"
        className="fixed top-5 right-5 z-[95] px-4 py-2 bg-[#08120e]/85 border border-[#c8ae7d]/45 text-[#f5f0e6] hover:border-[#e8d9bb] text-[11px] tracking-[0.2em] uppercase inline-flex items-center gap-2 cursor-pointer"
      >
        <X className="w-4 h-4" strokeWidth={1.5} />
        Close Film
      </button>
      <HeroFilmBanner
        onOpenConcierge={(subject) => {
          onClose();
          onOpenConcierge(subject);
        }}
      />
    </div>
  );
}
