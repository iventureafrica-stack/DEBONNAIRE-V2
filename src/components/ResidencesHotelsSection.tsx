import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  RESIDENCE_MARKETS,
  TOTAL_RESIDENCE_PROPERTIES,
  type ResidenceMarket,
  type ResidenceMarketId,
} from '../data/residencesDirectory';
import type { CurrencyCode, StoreProduct } from '../data/storeData';
import type { AppRoute } from '../lib/router';
import { AssetImage } from './AssetImage';
import { ProductCard } from './ProductCard';
import { toResidenceStoreProduct } from './ResidencesDirectorySection';

const ROTATION_INTERVAL_MS = 10_000;

type DestinationFilter = 'all' | ResidenceMarketId;

interface IntroSlide {
  image: string;
  title: string;
  label: string;
  mode: 'Country' | 'City';
  marketId: ResidenceMarketId;
}

interface ResidencesHotelsSectionProps {
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
  onEnquire: (subject: string) => void;
}

function AlternatingDestinationCard({
  market,
  showCity,
  onSelect,
  onEnquire,
}: {
  market: ResidenceMarket;
  showCity: boolean;
  onSelect: () => void;
  onEnquire: (subject: string) => void;
}) {
  const modeLabel = showCity ? `${market.cityLabel} · City` : `${market.country} · Country`;

  return (
    <article className="group flex flex-col">
      <button
        type="button"
        onClick={onSelect}
        className="relative w-full aspect-[4/5] overflow-hidden bg-[#efeae0] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d1128]"
      >
        {/* Country layer */}
        <AssetImage
          src={market.countryImage}
          alt={`${market.country} countryside landscape`}
          objectPosition="center center"
          loading="lazy"
          className={`absolute inset-0 w-full h-full transition-[opacity,transform] duration-700 ease-in-out group-hover:scale-[1.03] ${
            showCity ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {/* City layer */}
        <AssetImage
          src={market.cityImage}
          alt={`${market.cityLabel} city skyline`}
          objectPosition="center center"
          loading="lazy"
          className={`absolute inset-0 w-full h-full transition-[opacity,transform] duration-700 ease-in-out group-hover:scale-[1.03] ${
            showCity ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1a1214]/70 via-[#1a1214]/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2 text-[#fbf9f5]">
          <div>
            <p className="text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb]">
              {modeLabel}
            </p>
            <p className="mt-0.5 text-[11px] font-light text-[#f4ede4]/90">
              {market.properties.length} curated properties
            </p>
          </div>
          <ArrowRight
            className="w-3.5 h-3.5 shrink-0 text-[#e8d9bb] transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.6}
          />
        </div>
      </button>

      <div className="pt-3 flex flex-col flex-1">
        <p className="text-[9.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
          {market.country} · {market.cityLabel}
        </p>
        <h3 className="mt-0.5 text-[14.5px] font-medium text-[#231117] group-hover:text-[#4d1128] transition-colors">
          <button
            type="button"
            onClick={onSelect}
            className="text-left cursor-pointer hover:text-[#4d1128]"
          >
            {market.heading}
          </button>
        </h3>
        <p className="mt-0.5 text-[11.5px] font-light text-[#5c4f4c] line-clamp-1">
          {market.marketNote}
        </p>
        <button
          type="button"
          onClick={() => onEnquire(`Residences & Hotels Enquiry — ${market.heading}`)}
          className="mt-2 self-start text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
        >
          Enquire
        </button>
      </div>
    </article>
  );
}

export function ResidencesHotelsSection({
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onNavigate,
  onEnquire,
}: ResidencesHotelsSectionProps) {
  const [filter, setFilter] = useState<DestinationFilter>('all');
  const [slideIdx, setSlideIdx] = useState(0);
  const [rotationStep, setRotationStep] = useState(0);
  const [paused, setPaused] = useState(false);

  const selectedMarket = useMemo(
    () => (filter === 'all' ? undefined : RESIDENCE_MARKETS.find((m) => m.id === filter)),
    [filter]
  );

  // Intro slideshow alternates between Country and City editorial photographs
  const introSlides = useMemo<IntroSlide[]>(() => {
    if (selectedMarket) {
      return [
        {
          image: selectedMarket.countryImage,
          title: selectedMarket.country,
          label: `${selectedMarket.country} · Country`,
          mode: 'Country',
          marketId: selectedMarket.id,
        },
        {
          image: selectedMarket.cityImage,
          title: selectedMarket.cityLabel,
          label: `${selectedMarket.cityLabel} · City`,
          mode: 'City',
          marketId: selectedMarket.id,
        },
      ];
    }

    const slides: IntroSlide[] = [];
    const seenCountries = new Set<string>();
    RESIDENCE_MARKETS.forEach((market) => {
      if (!seenCountries.has(market.country)) {
        seenCountries.add(market.country);
        slides.push({
          image: market.countryImage,
          title: market.country,
          label: `${market.country} · Country`,
          mode: 'Country',
          marketId: market.id,
        });
      }
      slides.push({
        image: market.cityImage,
        title: market.cityLabel,
        label: `${market.cityLabel} · City`,
        mode: 'City',
        marketId: market.id,
      });
    });
    return slides;
  }, [selectedMarket]);

  useEffect(() => {
    setSlideIdx(0);
  }, [filter]);

  // 10-second synchronized interval driving both the intro slideshow and the 4 alternating cards
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % introSlides.length);
      setRotationStep((prev) => prev + 1);
    }, ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [introSlides.length, paused]);

  const activeSlide = introSlides[slideIdx % introSlides.length];

  // Four flagship destination cards for the alternating 2×2 grid
  const fourDestinationMarkets = useMemo(() => RESIDENCE_MARKETS.slice(0, 4), []);

  // Featured individual hotels & residences shown cleanly in the continuation row (All view) or 2×2 grid (filtered view)
  const featuredFlagships = useMemo(() => {
    return RESIDENCE_MARKETS.slice(0, 4).map((market) =>
      toResidenceStoreProduct(market.properties[0], market)
    );
  }, []);

  const filteredProducts = useMemo(() => {
    if (!selectedMarket) return [];
    return selectedMarket.properties
      .slice(0, 4)
      .map((p) => toResidenceStoreProduct(p, selectedMarket));
  }, [selectedMarket]);

  return (
    <section
      id="residences-hotels"
      className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
    >
      {/* Header & Destination Tabs matching Accessories module */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#756764]">
            Department 05 · Hospitality
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(2rem,3.2vw,2.8rem)] font-medium leading-tight text-[#4d1128]">
            Residences &amp; Hotels
          </h2>
          <p className="mt-1.5 text-[13px] font-light text-[#4f4143] max-w-[58ch]">
            {TOTAL_RESIDENCE_PROPERTIES} curated hotels, executive apartments, and private
            residences across Uganda, Kenya, Rwanda, and South Africa. Stay enquiries are handled
            separately from retail orders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[#4d1128] text-[#fbf9f5]'
                : 'bg-transparent border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
            }`}
          >
            All Destinations
          </button>
          {RESIDENCE_MARKETS.map((market) => (
            <button
              key={market.id}
              type="button"
              onClick={() => setFilter(market.id)}
              className={`px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                filter === market.id
                  ? 'bg-[#4d1128] text-[#fbf9f5]'
                  : 'bg-transparent border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
              }`}
            >
              {market.tabLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Asymmetric Showcase: Left Country & City Intro Carousel + Right 2×2 Alternating Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch mb-8">
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative flex-1 min-h-[420px] lg:min-h-[540px] overflow-hidden bg-[#2a2221]">
            {introSlides.map((slide, idx) => {
              const isActive = idx === slideIdx % introSlides.length;
              return (
                <AssetImage
                  key={`${slide.marketId}-${slide.mode}-${idx}`}
                  src={slide.image}
                  alt={`${slide.label} editorial view`}
                  objectPosition="center center"
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                    isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                />
              );
            })}

            <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#1a1214]/65 via-[#1a1214]/25 to-transparent" />
            <div className="absolute top-6 left-7 right-7">
              <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#f2ece2]/90">
                {activeSlide.label}
              </p>
              <h3 className="mt-1 font-serif text-[clamp(2rem,3vw,2.6rem)] font-medium text-[#fbf9f5] tracking-[0.01em] leading-tight drop-shadow-sm">
                {selectedMarket ? selectedMarket.heading : 'Residences & Hotels'}
              </h3>
            </div>

            {/* Carousel Control Bar (10s intervals) */}
            <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 bg-[#fbf9f5]/94 border border-[#e2d9c9] px-3 py-1.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous destination"
                  onClick={() =>
                    setSlideIdx((p) => (p - 1 + introSlides.length) % introSlides.length)
                  }
                  className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
                <span className="text-[11px] font-medium tabular-nums text-[#231117]">
                  {(slideIdx % introSlides.length) + 1} / {introSlides.length}
                </span>
                <button
                  type="button"
                  aria-label="Next destination"
                  onClick={() => setSlideIdx((p) => (p + 1) % introSlides.length)}
                  className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </button>
              </div>
              <span className="hidden sm:inline text-[10.5px] text-[#756764] truncate max-w-[180px]">
                {activeSlide.label} · 10s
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

          <div className="pt-4">
            <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764]">
              {selectedMarket ? selectedMarket.marketNote : '5 Cities · 4 Countries'}
            </p>
            <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">
              {selectedMarket
                ? selectedMarket.description
                : 'Editorial country landscapes and city skylines alternating every 10 seconds across Kampala, Nairobi, Kigali, Cape Town, and Pretoria.'}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                onClick={() =>
                  selectedMarket
                    ? onNavigate('residences', { market: selectedMarket.id })
                    : onNavigate('residences')
                }
                className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
              >
                {selectedMarket
                  ? `Explore all ${selectedMarket.properties.length} ${selectedMarket.tabLabel} stays`
                  : `Explore all ${TOTAL_RESIDENCE_PROPERTIES} stays`}
              </button>
              <button
                type="button"
                onClick={() =>
                  onEnquire(
                    selectedMarket
                      ? `Residences & Hotels Enquiry — ${selectedMarket.heading}`
                      : 'Residences & Hotels Concierge Enquiry'
                  )
                }
                className="text-[11.5px] font-normal text-[#4f4143] underline underline-offset-4 hover:text-[#4d1128] transition-colors cursor-pointer"
              >
                Request stay assistance
              </button>
            </div>
          </div>
        </div>

        {/* Right 2×2 Grid: Alternating Country/City Cards (All) or Market Properties (Filtered) */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-6">
          {filter === 'all'
            ? fourDestinationMarkets.map((market, idx) => (
                <AlternatingDestinationCard
                  key={market.id}
                  market={market}
                  showCity={(idx + rotationStep) % 2 === 1}
                  onSelect={() => onNavigate('residences', { market: market.id })}
                  onEnquire={onEnquire}
                />
              ))
            : filteredProducts.map((product) => (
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

      {/* Continuation Row: Flagship Residences & Hotels Strip (matching Accessories lower row) */}
      {filter === 'all' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 pt-6 border-t border-[#ece5d9]">
          {featuredFlagships.map((property) => (
            <ProductCard
              key={property.id}
              product={property}
              currency={currency}
              isWishlisted={wishlistIds.includes(property.id)}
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
