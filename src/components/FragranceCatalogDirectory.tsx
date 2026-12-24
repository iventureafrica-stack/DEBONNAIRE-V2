import { useEffect, useMemo, useState } from 'react';
import { Heart, Search, ShoppingBag, SlidersHorizontal, X } from 'lucide-react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../data/storeData';
import { IMPORTED_BRANDS } from '../data/importedFragrances';
import { AssetImage } from './AssetImage';
import { FragranceMonogramPlate } from './FragranceMonogramPlate';

interface FragranceCatalogDirectoryProps {
  products: StoreProduct[];
  currency: CurrencyCode;
  wishlistIds: string[];
  activeBrand: string;
  initialQuery?: string;
  initialAudience?: 'All' | 'Men' | 'Women' | 'Unisex';
  onActiveBrandChange: (brand: string) => void;
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onAddToBag: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
}

type SortMode = 'featured' | 'house' | 'name' | 'price-asc' | 'price-desc';
type AvailabilityFilter = 'all' | 'priced' | 'enquire';
type AudFilter = 'All' | 'Men' | 'Women' | 'Unisex';

const PAGE_SIZE = 24;

export function FragranceCatalogDirectory({
  products,
  currency,
  wishlistIds,
  activeBrand,
  initialQuery = '',
  initialAudience = 'All',
  onActiveBrandChange,
  onToggleWishlist,
  onSelectProduct,
  onAddToBag,
  onEnquire,
}: FragranceCatalogDirectoryProps) {
  const [query, setQuery] = useState(initialQuery);
  const [availability, setAvailability] = useState<AvailabilityFilter>('all');
  const [audience, setAudience] = useState<AudFilter>(initialAudience);
  const [sort, setSort] = useState<SortMode>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setAudience(initialAudience);
  }, [initialAudience]);

  const brandCounts = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.brand] = (map[p.brand] || 0) + 1;
    });
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (activeBrand !== 'All' && p.brand !== activeBrand) return false;
      if (availability === 'priced' && p.priceUgx === null) return false;
      if (availability === 'enquire' && p.priceUgx !== null) return false;
      if (audience !== 'All' && p.audience !== audience) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.subtitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sort === 'featured') {
        const aHasPhoto = a.image && a.imageFit !== 'monogram' ? 0 : 1;
        const bHasPhoto = b.image && b.imageFit !== 'monogram' ? 0 : 1;
        if (aHasPhoto !== bHasPhoto) return aHasPhoto - bHasPhoto;
        const aGallery = a.gallery?.length ? 0 : 1;
        const bGallery = b.gallery?.length ? 0 : 1;
        if (aHasPhoto === 0 && aGallery !== bGallery) return aGallery - bGallery;
        const brandCmp = a.brand.localeCompare(b.brand);
        return brandCmp !== 0 ? brandCmp : a.name.localeCompare(b.name);
      }
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'price-asc') {
        if (a.priceUgx === null && b.priceUgx === null) return a.name.localeCompare(b.name);
        if (a.priceUgx === null) return 1;
        if (b.priceUgx === null) return -1;
        return a.priceUgx - b.priceUgx;
      }
      if (sort === 'price-desc') {
        if (a.priceUgx === null && b.priceUgx === null) return a.name.localeCompare(b.name);
        if (a.priceUgx === null) return 1;
        if (b.priceUgx === null) return -1;
        return b.priceUgx - a.priceUgx;
      }
      const brandCmp = a.brand.localeCompare(b.brand);
      return brandCmp !== 0 ? brandCmp : a.name.localeCompare(b.name);
    });

    return sorted;
  }, [products, activeBrand, availability, audience, query, sort]);

  const shown = filtered.slice(0, visibleCount);
  const remaining = Math.max(filtered.length - shown.length, 0);

  const resetFilters = () => {
    setQuery('');
    onActiveBrandChange('All');
    setAvailability('all');
    setAudience('All');
    setSort('featured');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <section
      id="shop"
      aria-label="Complete Fragrance Directory"
      className="max-w-[1360px] mx-auto px-6 md:px-10 py-16 md:py-22 border-t border-[#ece5d9]"
    >
      {/* Header matching pasted Fragrance / Perfumes heading */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-9">
        <div>
          <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#756764]">
            DÉBONNAIRE · Fragrance Catalogue
          </p>
          <h2 className="mt-1.5 font-serif text-[clamp(2rem,3.4vw,2.9rem)] font-medium leading-tight text-[#4d1128]">
            Fragrances
          </h2>
          <p className="mt-1.5 text-[13px] font-light text-[#4f4143] max-w-[54ch]">
            Explore {products.length} distinctive scents across {IMPORTED_BRANDS.length} houses —
            ready to add to bag or reserve via private enquiry.
          </p>
        </div>

        {/* Search + Filters toggle */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-[270px] sm:flex-initial">
            <Search
              className="pointer-events-none w-4 h-4 text-[#756764] absolute left-3 top-1/2 -translate-y-1/2"
              strokeWidth={1.5}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search house or scent..."
              aria-label="Search fragrance catalogue"
              className="w-full pl-9 pr-8 py-2.5 bg-[#f2ece2]/75 border border-[#d6cab7] focus:border-[#4d1128] focus:bg-[#fbf9f5] focus:outline-none text-[12.5px] text-[#231117] placeholder:text-[#8c7f7a]"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#756764] hover:text-[#4d1128] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border text-[11px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
              showFilters
                ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                : 'border-[#d6cab7] text-[#231117] hover:border-[#4d1128]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
            Filters & sort
          </button>
        </div>
      </div>

      {/* Expandable Filters & Sort Bar */}
      {showFilters && (
        <div className="mb-7 p-5 bg-[#f4efe6] border border-[#e2d9c9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <label
              htmlFor="cat-brand"
              className="block text-[10px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
            >
              House
            </label>
            <select
              id="cat-brand"
              value={activeBrand}
              onChange={(e) => {
                onActiveBrandChange(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full px-3 py-2 bg-[#fbf9f5] border border-[#d6cab7] text-[12.5px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
            >
              <option value="All">All houses ({products.length})</option>
              {IMPORTED_BRANDS.map((brand) => (
                <option key={brand} value={brand}>
                  {brand} ({brandCounts[brand] || 0})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="cat-avail"
              className="block text-[10px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
            >
              Availability
            </label>
            <select
              id="cat-avail"
              value={availability}
              onChange={(e) => {
                setAvailability(e.target.value as AvailabilityFilter);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full px-3 py-2 bg-[#fbf9f5] border border-[#d6cab7] text-[12.5px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
            >
              <option value="all">All items</option>
              <option value="priced">Priced · Add to bag</option>
              <option value="enquire">Private enquiry only</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="cat-aud"
              className="block text-[10px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
            >
              Profile
            </label>
            <select
              id="cat-aud"
              value={audience}
              onChange={(e) => {
                setAudience(e.target.value as AudFilter);
                setVisibleCount(PAGE_SIZE);
              }}
              className="w-full px-3 py-2 bg-[#fbf9f5] border border-[#d6cab7] text-[12.5px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
            >
              <option value="All">All profiles</option>
              <option value="Men">Men</option>
              <option value="Women">Women</option>
              <option value="Unisex">Unisex</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="cat-sort"
              className="block text-[10px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-1.5"
            >
              Sort by
            </label>
            <select
              id="cat-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              className="w-full px-3 py-2 bg-[#fbf9f5] border border-[#d6cab7] text-[12.5px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
            >
              <option value="featured">Featured · Photographed</option>
              <option value="house">House (A–Z)</option>
              <option value="name">Name (A–Z)</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      )}

      {/* Horizontal Quick House Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-7 border-b border-[#ece5d9]">
        {['All', ...IMPORTED_BRANDS].map((brand) => {
          const active = activeBrand === brand;
          return (
            <button
              key={brand}
              type="button"
              onClick={() => {
                onActiveBrandChange(brand);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`px-3 py-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#4d1128] text-[#fbf9f5]'
                  : 'border border-[#dfd5c5] text-[#4f4143] hover:border-[#4d1128] hover:text-[#231117]'
              }`}
            >
              {brand}
              {brand !== 'All' && (
                <span className={`ml-1.5 tabular-nums ${active ? 'text-[#e8d9bb]' : 'text-[#8c7f7a]'}`}>
                  {brandCounts[brand] || 0}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between gap-4 mb-6 text-[12px] text-[#756764]">
        <p className="tabular-nums">
          Showing <span className="font-medium text-[#231117]">{shown.length}</span> of{' '}
          <span className="font-medium text-[#231117]">{filtered.length}</span> fragrances
          {activeBrand !== 'All' ? ` from ${activeBrand}` : ''}
        </p>
        {(activeBrand !== 'All' || query || availability !== 'all' || audience !== 'All') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-[#4d1128] underline underline-offset-4 hover:text-[#231117] cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {shown.length === 0 ? (
        <div className="py-20 text-center border border-[#ece5d9] bg-[#f6f2ea]">
          <p className="font-serif text-2xl text-[#231117]">No fragrances matched</p>
          <p className="mt-2 text-[13px] font-light text-[#756764]">
            Try clearing your search or choosing another fragrance house.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-5 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
          {shown.map((product) => {
            const isWishlisted = wishlistIds.includes(product.id);
            return (
              <article key={product.id} className="group flex flex-col h-full">
                {/* Media / Monogram Plate */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelectProduct(product)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectProduct(product);
                    }
                  }}
                  className="relative aspect-[4/4.3] w-full bg-[#f2ece2] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d1128]"
                >
                  {product.image && product.imageFit === 'multiply-contain' ? (
                    <div className="w-full h-full flex items-center justify-center p-7 sm:p-8 overflow-hidden">
                      <AssetImage
                        src={product.image}
                        alt={`${product.brand} ${product.name}`}
                        fit="contain"
                        objectPosition="center center"
                        loading="lazy"
                        className="w-[82%] h-[82%] max-w-full max-h-full mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : product.image && product.imageFit === 'cover' ? (
                    <AssetImage
                      src={product.image}
                      alt={`${product.brand} ${product.name}`}
                      fit="cover"
                      loading="lazy"
                      objectPosition={product.objectPosition || 'center center'}
                      className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  ) : (
                    <FragranceMonogramPlate
                      brand={product.brand}
                      name={product.name}
                      subtitle={product.subtitle}
                    />
                  )}

                  {/* Wishlist Heart */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(product.id);
                    }}
                    aria-label={isWishlisted ? `Remove ${product.name}` : `Save ${product.name}`}
                    aria-pressed={isWishlisted}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[#fbf9f5]/92 border border-[#e2d9c9] flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer z-10"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#4d1128] text-[#4d1128]' : ''}`}
                      strokeWidth={1.4}
                    />
                  </button>
                </div>

                {/* Metadata + Action */}
                <div className="pt-3.5 flex flex-col flex-1">
                  <p className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#756764] truncate">
                    {product.brand}
                  </p>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="mt-1 text-left font-serif text-[16px] font-medium leading-snug text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer line-clamp-2"
                  >
                    {product.name}
                  </button>
                  <p className="mt-0.5 text-[11px] font-light text-[#756764] truncate">
                    {product.subtitle}
                  </p>

                  <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                    {product.priceUgx !== null ? (
                      <>
                        <p className="text-[12px] font-semibold text-[#231117] tabular-nums truncate">
                          {product.pricePrefix ? `${product.pricePrefix} ` : ''}
                          {formatPrice(product.priceUgx, currency)}
                        </p>
                        <button
                          type="button"
                          onClick={() => onAddToBag(product)}
                          aria-label={`Add ${product.name} to bag`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[10px] font-medium tracking-[0.1em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" strokeWidth={1.6} />
                          Add
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onEnquire(`${product.name} by ${product.brand}`)}
                        className="text-[11px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] cursor-pointer"
                      >
                        Enquire
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Show more items pagination button matching user's pasted listing */}
      {remaining > 0 && (
        <div className="mt-12 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="px-8 py-3.5 border border-[#4d1128] text-[#4d1128] hover:bg-[#4d1128] hover:text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
          >
            Show more items ({remaining} remaining)
          </button>
        </div>
      )}
    </section>
  );
}
