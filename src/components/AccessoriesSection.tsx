import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ACCESSORY_CAROUSEL,
  type AccessoryGroup,
  type CurrencyCode,
  type StoreProduct,
} from '../data/storeData';
import { AssetImage } from './AssetImage';
import { ProductCard } from './ProductCard';

interface AccessoriesSectionProps {
  products: StoreProduct[];
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onOpenSizingGuide: () => void;
  onEnquire: (subject: string) => void;
}

const ACCESSORY_TABS: Array<{ key: AccessoryGroup; label: string }> = [
  { key: 'All', label: 'All Accessories' },
  { key: 'Shoes', label: 'Shoes' },
  { key: 'Bags', label: 'Bags & Luggage' },
  { key: 'Leather', label: 'Leather Goods' },
];

export function AccessoriesSection({
  products,
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onOpenSizingGuide,
  onEnquire,
}: AccessoriesSectionProps) {
  const [group, setGroup] = useState<AccessoryGroup>('All');
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const carouselSlides = useMemo<Array<{ image: string; label: string; fit?: 'cover' | 'multiply-contain' }>>(
    () => [
      ...ACCESSORY_CAROUSEL,
      {
        image: '/assets/aistudio/creed_wallet_white_closed.webp',
        label: 'Creed Leather Sample Wallet · Ivory',
        fit: 'cover',
      },
    ],
    []
  );

  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % carouselSlides.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [carouselSlides.length, paused]);

  const filtered = useMemo(() => {
    if (group === 'All') {
      // Balanced showcase across Shoes, Bags, and Leather Goods
      const preferredOrder = [
        'corey-oxford-stride',
        'chander-boot-black',
        'th-carry-burgundy',
        'creed-leather-wallet-white',
        'th-carry-navy',
        'th-weekender-duffle',
        'th-leather-backpack',
        'debonnaire-bespoke-belt',
      ];
      const byOrder = preferredOrder
        .map((id) => products.find((p) => p.id === id))
        .filter((x): x is StoreProduct => Boolean(x));
      return byOrder.length > 0 ? byOrder : products;
    }
    return products.filter((p) => p.accessoryGroup === group);
  }, [group, products]);

  const activeSlide = carouselSlides[slideIdx];

  return (
    <section
      id="accessories"
      className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
    >
      {/* Header & Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#756764]">
            Department 03 · Accessories
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(2rem,3.2vw,2.8rem)] font-medium leading-tight text-[#4d1128]">
            Accessories
          </h2>
          <p className="mt-1.5 text-[13px] font-light text-[#4f4143] max-w-[56ch]">
            Hand-burnished footwear, structured cabin luggage, weekender bags, belts, and grained
            leather wallets curated for daily poise and regional transit.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ACCESSORY_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setGroup(tab.key)}
              className={`px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                group === tab.key
                  ? 'bg-[#4d1128] text-[#fbf9f5]'
                  : 'bg-transparent border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Asymmetric Showcase: Left Carousel + Right Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch mb-8">
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative flex-1 min-h-[380px] lg:min-h-[480px] overflow-hidden bg-[#efeae0]">
            {activeSlide.fit === 'cover' ? (
              <AssetImage
                key={activeSlide.image}
                src={activeSlide.image}
                alt={activeSlide.label}
                fit="cover"
                objectPosition="center center"
                loading="lazy"
                className="w-full h-full animate-caption"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center px-3 pt-12 pb-14 sm:px-4">
                <AssetImage
                  key={activeSlide.image}
                  src={activeSlide.image}
                  alt={activeSlide.label}
                  fit="contain"
                  objectPosition="center center"
                  loading="lazy"
                  className="w-full h-full mix-blend-multiply animate-caption"
                />
              </div>
            )}

            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#1a1214]/45 via-[#1a1214]/15 to-transparent" />
            <p className="absolute top-5 left-6 font-serif text-[26px] font-medium text-[#fbf9f5] drop-shadow-sm">
              {group === 'All'
                ? 'Accessories'
                : ACCESSORY_TABS.find((t) => t.key === group)?.label}
            </p>

            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 bg-[#fbf9f5]/94 border border-[#e2d9c9] px-3 py-1.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous accessory"
                  onClick={() =>
                    setSlideIdx((p) => (p - 1 + carouselSlides.length) % carouselSlides.length)
                  }
                  className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
                <span className="text-[11px] font-medium tabular-nums text-[#231117]">
                  {slideIdx + 1} / {carouselSlides.length}
                </span>
                <button
                  type="button"
                  aria-label="Next accessory"
                  onClick={() => setSlideIdx((p) => (p + 1) % carouselSlides.length)}
                  className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>
              <span className="hidden sm:inline text-[10.5px] text-[#756764] truncate max-w-[180px]">
                {activeSlide.label}
              </span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="text-[10.5px] font-medium text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
              >
                {paused ? 'Play' : 'Pause'}
              </button>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                onClick={() => onEnquire('Accessories Inquiry')}
                className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] cursor-pointer"
              >
                Inquire on belts &amp; leather
              </button>
              <button
                type="button"
                onClick={onOpenSizingGuide}
                className="text-[11.5px] font-normal text-[#4f4143] underline underline-offset-4 hover:text-[#4d1128] cursor-pointer"
              >
                Footwear size guide
              </button>
            </div>
          </div>
        </div>

        {/* First 4 Products in 2x2 grid */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-6">
          {filtered.slice(0, 4).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onSelect={onSelectProduct}
              onEnquire={onEnquire}
            />
          ))}
        </div>
      </div>

      {/* Additional Accessories Row when All is selected */}
      {filtered.length > 4 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 pt-6 border-t border-[#ece5d9]">
          {filtered.slice(4, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onSelect={onSelectProduct}
              onEnquire={onEnquire}
            />
          ))}
        </div>
      )}
    </section>
  );
}
