import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { CurrencyCode, StoreProduct } from '../data/storeData';
import { AssetImage } from './AssetImage';
import { ProductCard } from './ProductCard';

interface CarouselSlide {
  image: string;
  label: string;
  objectPosition?: string;
}

interface DepartmentModuleProps {
  id: string;
  title: string;
  description: string;
  linkLabel: string;
  onLinkClick: () => void;
  secondaryLinkLabel?: string;
  onSecondaryLinkClick?: () => void;
  heroImage: string;
  heroImageFit?: 'cover' | 'multiply-contain';
  heroObjectPosition?: string;
  carouselSlides?: CarouselSlide[];
  extraRowKicker?: string;
  extraRowTitle?: string;
  extraRowDescription?: string;
  products: StoreProduct[];
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
}

export function DepartmentModule({
  id,
  title,
  description,
  linkLabel,
  onLinkClick,
  secondaryLinkLabel,
  onSecondaryLinkClick,
  heroImage,
  heroImageFit = 'cover',
  heroObjectPosition = 'center center',
  carouselSlides,
  extraRowKicker,
  extraRowTitle,
  extraRowDescription,
  products,
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onEnquire,
}: DepartmentModuleProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!carouselSlides || paused) return;
    const t = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % carouselSlides.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [carouselSlides, paused]);

  const activeSlide = carouselSlides ? carouselSlides[slideIdx] : undefined;
  const activeHeroImage = activeSlide ? activeSlide.image : heroImage;
  const activeHeroLabel = activeSlide ? activeSlide.label : title;
  const activeHeroObjectPosition = activeSlide?.objectPosition || heroObjectPosition;
  const useMultiplyContain = heroImageFit === 'multiply-contain';
  const extraProducts = products.slice(4);

  return (
    <section
      id={id}
      className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
        {/* Left Tall Editorial Department Card */}
        <div className="lg:col-span-5 flex flex-col">
          <div
            className={`relative flex-1 min-h-[420px] lg:min-h-[540px] overflow-hidden ${
              useMultiplyContain ? 'bg-[#efeae0]' : 'bg-[#2a2221]'
            }`}
          >
            {useMultiplyContain ? (
              <div
                className={`w-full h-full flex items-center justify-center px-3 sm:px-4 ${
                  carouselSlides ? 'pt-14 pb-14' : 'pt-14 pb-4'
                }`}
              >
                <AssetImage
                  key={activeHeroImage}
                  src={activeHeroImage}
                  alt={activeHeroLabel}
                  fit="contain"
                  loading="lazy"
                  className="w-full h-full mix-blend-multiply animate-caption"
                />
              </div>
            ) : (
              <AssetImage
                key={activeHeroImage}
                src={activeHeroImage}
                alt={activeHeroLabel}
                objectPosition={activeHeroObjectPosition}
                loading="lazy"
                className="w-full h-full animate-caption"
              />
            )}

            {/* Soft top gradient for crisp serif overlay title */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#1a1214]/55 via-[#1a1214]/20 to-transparent" />
            <h2 className="absolute top-6 left-7 font-serif text-[clamp(2rem,3vw,2.6rem)] font-medium text-[#fbf9f5] tracking-[0.01em] drop-shadow-sm">
              {title}
            </h2>

            {/* Optional interactive carousel strip mirroring screenshot's Accessories module */}
            {carouselSlides && (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 bg-[#fbf9f5]/92 border border-[#e2d9c9] px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous item"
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
                    aria-label="Next item"
                    onClick={() => setSlideIdx((p) => (p + 1) % carouselSlides.length)}
                    className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="text-[10.5px] font-medium text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
                >
                  {paused ? 'Play' : 'Pause'}
                </button>
              </div>
            )}
          </div>

          <div className="pt-4">
            <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764]">
              Department Module
            </p>
            <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">{description}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                onClick={onLinkClick}
                className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
              >
                {linkLabel}
              </button>
              {secondaryLinkLabel && onSecondaryLinkClick && (
                <button
                  type="button"
                  onClick={onSecondaryLinkClick}
                  className="text-[11.5px] font-normal text-[#4f4143] underline underline-offset-4 hover:text-[#4d1128] transition-colors cursor-pointer"
                >
                  {secondaryLinkLabel}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right 2×2 Product Grid */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-6">
          {products.slice(0, 4).map((product) => (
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

      {/* Aligned continuation row for departments with more than 4 curated pieces */}
      {extraProducts.length > 0 && (
        <div className="mt-10 pt-8 border-t border-[#ece5d9] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          <div className="lg:col-span-5 lg:pr-8">
            <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764]">
              {extraRowKicker || 'More From This Collection'}
            </p>
            <h3 className="mt-1.5 font-serif text-[clamp(1.35rem,2vw,1.7rem)] font-medium text-[#231117] leading-snug">
              {extraRowTitle || `${title} Editions`}
            </h3>
            {extraRowDescription && (
              <p className="mt-2 text-[12.5px] font-light leading-relaxed text-[#4f4143]">
                {extraRowDescription}
              </p>
            )}
          </div>
          <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-6">
            {extraProducts.map((product) => (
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
      )}
    </section>
  );
}
