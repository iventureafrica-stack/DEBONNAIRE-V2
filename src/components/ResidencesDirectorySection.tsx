import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  RESIDENCE_MARKETS,
  TOTAL_RESIDENCE_PROPERTIES,
  type ResidenceMarket,
  type ResidenceMarketId,
  type ResidenceProperty,
} from '../data/residencesDirectory';
import type { CurrencyCode, StoreProduct } from '../data/storeData';
import { AssetImage } from './AssetImage';
import { ProductCard } from './ProductCard';

interface ResidencesDirectorySectionProps {
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
}

type MarketFilter = 'all' | ResidenceMarketId;

export function toResidenceStoreProduct(
  property: ResidenceProperty,
  market: ResidenceMarket
): StoreProduct {
  const gallery =
    property.gallery && property.gallery.length > 0
      ? property.gallery
      : [property.image, market.heroImage];
  return {
    id: `residence-${property.id}`,
    brand: `${market.cityLabel.toUpperCase()} · ${property.location.toUpperCase()}`,
    name: property.name,
    subtitle: property.model,
    department: 'Residences',
    audience: 'Unisex',
    priceUgx: null,
    image: property.image,
    imageFit: 'cover',
    objectPosition: 'center center',
    gallery,
    galleryFits: gallery.map(() => 'cover'),
    description:
      property.description ||
      `${property.name} offers ${property.model.toLowerCase()} in ${property.location}, ${market.heading}. Contact the DÉBONNAIRE concierge for availability, extended-stay terms, and private member arrangements.`,
    details:
      property.details && property.details.length > 0
        ? property.details
        : [
            `${property.location}, ${market.heading}`,
            property.model,
            'Concierge Booking & Member Rates',
          ],
  };
}

function ResidenceMarketModule({
  market,
  defaultExpanded,
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onEnquire,
}: {
  market: ResidenceMarket;
  defaultExpanded: boolean;
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
}) {
  const [pageIdx, setPageIdx] = useState(0);
  const [expanded, setExpanded] = useState(defaultExpanded);

  const pageSize = 4;
  const totalPages = Math.ceil(market.properties.length / pageSize);
  const products = market.properties.map((p) => toResidenceStoreProduct(p, market));

  const start = pageIdx * pageSize;
  const visibleSideProducts = expanded
    ? products.slice(0, 4)
    : products.slice(start, start + pageSize);
  const remainingProducts = expanded ? products.slice(4) : [];

  const handlePrev = () => setPageIdx((p) => (p - 1 + totalPages) % totalPages);
  const handleNext = () => setPageIdx((p) => (p + 1) % totalPages);

  return (
    <div className="pt-12 md:pt-16 border-t border-[#ece5d9] first:border-t-0 first:pt-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
        {/* Left Tall Editorial Destination Card — matching Apparel DepartmentModule */}
        <div className="lg:col-span-5 flex flex-col">
          <div className="relative flex-1 min-h-[420px] lg:min-h-[540px] overflow-hidden bg-[#2a2221]">
            <AssetImage
              src={market.heroImage}
              alt={`${market.heading} residences & hotels`}
              objectPosition="center center"
              loading="lazy"
              className="w-full h-full"
            />

            {/* Soft top gradient for crisp serif overlay title */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#1a1214]/65 via-[#1a1214]/25 to-transparent" />
            <div className="absolute top-6 left-7 right-7">
              <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#f2ece2]/90">
                {market.cityLabel} · {market.properties.length} Properties
              </p>
              <h3 className="mt-1 font-serif text-[clamp(2rem,3vw,2.6rem)] font-medium text-[#fbf9f5] tracking-[0.01em] leading-tight drop-shadow-sm">
                {market.heading}
              </h3>
            </div>

            {/* Paging strip mirroring Apparel carousel control */}
            {!expanded && (
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 bg-[#fbf9f5]/94 border border-[#e2d9c9] px-3 py-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Previous ${market.tabLabel} properties`}
                    onClick={handlePrev}
                    className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                  <span className="text-[11px] font-medium tabular-nums text-[#231117]">
                    {start + 1}–{Math.min(start + pageSize, products.length)} of {products.length}
                  </span>
                  <button
                    type="button"
                    aria-label={`Next ${market.tabLabel} properties`}
                    onClick={handleNext}
                    className="w-6 h-6 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="text-[10.5px] font-medium text-[#4d1128] hover:text-[#231117] cursor-pointer"
                >
                  View all {products.length}
                </button>
              </div>
            )}
          </div>

          <div className="pt-4">
            <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764]">
              {market.marketNote}
            </p>
            <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">{market.description}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <button
                type="button"
                onClick={() => onEnquire(`Residences & Hotels Enquiry — ${market.heading}`)}
                className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
              >
                Enquire on {market.tabLabel} stays
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpanded((prev) => !prev);
                  if (expanded) setPageIdx(0);
                }}
                className="text-[11.5px] font-normal text-[#4f4143] underline underline-offset-4 hover:text-[#4d1128] transition-colors cursor-pointer"
              >
                {expanded ? 'Show compact 2×2 view' : `Show all ${products.length} images`}
              </button>
            </div>
          </div>
        </div>

        {/* Right 2×2 Visual Image Grid — matching Apparel section */}
        <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-6">
          {visibleSideProducts.map((product) => (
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

      {/* Expanded remaining 6 image cards in balanced 3-column architectural grid */}
      {remainingProducts.length > 0 && (
        <div className="mt-8 pt-8 border-t border-[#ece5d9] grid grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {remainingProducts.map((product) => (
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
    </div>
  );
}

export function ResidencesDirectorySection({
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onEnquire,
}: ResidencesDirectorySectionProps) {
  const [selectedMarket, setSelectedMarket] = useState<MarketFilter>('all');

  const visibleMarkets = RESIDENCE_MARKETS.filter(
    (market) => selectedMarket === 'all' || market.id === selectedMarket
  );

  return (
    <section
      id="residences"
      className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
        <div className="max-w-[66ch]">
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
            Luxury Accommodation · {TOTAL_RESIDENCE_PROPERTIES} Properties Across Five Markets
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(2rem,3.2vw,2.8rem)] font-medium leading-tight text-[#4d1128]">
            Residences &amp; Hotels
          </h2>
          <p className="mt-1.5 text-[13px] font-light text-[#4f4143]">
            Architect-designed serviced apartments, aparthotels, and executive residences across
            Uganda, Kenya, Rwanda, Cape Town, and Pretoria.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onEnquire('Luxury Residence & Hotel Concierge Booking')}
          className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] self-start lg:self-end cursor-pointer"
        >
          Private booking concierge
        </button>
      </div>

      {/* Market Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[#e5ddd0]">
        <button
          type="button"
          onClick={() => setSelectedMarket('all')}
          className={`px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
            selectedMarket === 'all'
              ? 'bg-[#4d1128] text-[#fbf9f5]'
              : 'border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
          }`}
        >
          All Markets ({TOTAL_RESIDENCE_PROPERTIES})
        </button>
        {RESIDENCE_MARKETS.map((market) => (
          <button
            key={market.id}
            type="button"
            onClick={() => setSelectedMarket(market.id)}
            className={`px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
              selectedMarket === market.id
                ? 'bg-[#4d1128] text-[#fbf9f5]'
                : 'border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
            }`}
          >
            {market.tabLabel} ({market.properties.length})
          </button>
        ))}
      </div>

      {/* Visual Intro-Image + Side-Cards Modules */}
      <div>
        {visibleMarkets.map((market) => (
          <ResidenceMarketModule
            key={`${selectedMarket}-${market.id}`}
            market={market}
            defaultExpanded={selectedMarket !== 'all'}
            currency={currency}
            wishlistIds={wishlistIds}
            onToggleWishlist={onToggleWishlist}
            onSelectProduct={onSelectProduct}
            onEnquire={onEnquire}
          />
        ))}
      </div>
    </section>
  );
}
