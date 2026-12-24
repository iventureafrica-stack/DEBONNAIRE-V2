import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { BRAND_LOGOS, type BrandLogoItem } from '../data/brandLogos';
import { IMPORTED_FRAGRANCES } from '../data/importedFragrances';

interface BrandsViewProps {
  onSelectBrand: (item: BrandLogoItem) => void;
  onEnquire: (subject: string) => void;
}

export function BrandsView({ onSelectBrand, onEnquire }: BrandsViewProps) {
  const [query, setQuery] = useState('');

  // Deduplicate logos by normalized name and compute exact catalog counts
  const uniqueBrands = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of IMPORTED_FRAGRANCES) {
      const key = item.brand.toLowerCase();
      counts[key] = (counts[key] || 0) + 1;
    }

    const seen = new Set<string>();
    return BRAND_LOGOS.filter((b) => {
      if (b.slug === 'debonnaire') return false;
      const key = b.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map((b) => ({
      ...b,
      count: b.catalogBrand ? counts[b.catalogBrand.toLowerCase()] || 0 : 0,
    }));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return uniqueBrands;
    return uniqueBrands.filter((b) => b.name.toLowerCase().includes(q));
  }, [uniqueBrands, query]);

  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-12 md:py-16">
      <div className="max-w-2xl mb-10">
        <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
          Brand Directory
        </p>
        <h1 className="mt-2 text-[clamp(2rem,3.4vw,2.8rem)] font-medium tracking-[-0.015em] text-[#4d1128]">
          Shop by Brand
        </h1>
        <p className="mt-2 text-[13.5px] font-light leading-relaxed text-[#4f4143]">
          Browse every authentic house represented in our catalogue. Houses with direct catalogue items open their collection immediately; partner houses connect you to client sourcing.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="relative max-w-md w-full">
          <Search
            className="w-4 h-4 text-[#756764] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fragrance or lifestyle houses…"
            aria-label="Search brands"
            className="w-full bg-[#fbf9f5] border border-[#d6cab7] pl-10 pr-9 py-2.5 text-[13px] text-[#231117] placeholder:text-[#8b7e79] focus:border-[#4d1128] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear brand search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#756764] hover:text-[#231117] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <p className="text-[12px] text-[#756764] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'house' : 'houses'}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#e5ddd0] bg-[#f6f2ea] p-10 text-center space-y-3">
          <p className="text-[14px] font-medium text-[#231117]">
            No houses matched “{query}”.
          </p>
          <p className="text-[12.5px] font-light text-[#5c4f4c]">
            Ask our sourcing desk about availability for specific niche or heritage brands.
          </p>
          <button
            type="button"
            onClick={() => onEnquire(`Brand Sourcing Inquiry: ${query}`)}
            className="px-5 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            Request Brand Sourcing
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filtered.map((brand) => (
            <button
              key={brand.slug}
              type="button"
              onClick={() => onSelectBrand(brand)}
              className="group bg-[#fbf9f5] border border-[#e5ddd0] hover:border-[#4d1128] p-6 flex flex-col items-center justify-between text-center min-h-[172px] transition-colors cursor-pointer"
            >
              <div className="w-[148px] h-[58px] flex items-center justify-center">
                <img
                  src={brand.src}
                  alt={`${brand.name} logo`}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-w-full max-h-full object-contain mix-blend-multiply opacity-90 group-hover:opacity-100 transition-opacity"
                />
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-[12.5px] font-medium text-[#231117] group-hover:text-[#4d1128] transition-colors">
                  {brand.name}
                </p>
                <p className="inline-flex items-center gap-1 text-[10.5px] tracking-[0.08em] uppercase text-[#756764]">
                  <span>
                    {brand.count > 0 ? `${brand.count} releases` : 'Private sourcing'}
                  </span>
                  <ArrowRight className="w-3 h-3" strokeWidth={1.6} />
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
