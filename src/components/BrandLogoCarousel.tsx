import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { BRAND_LOGOS, type BrandLogoItem } from '../data/brandLogos';

interface BrandLogoCarouselProps {
  onSelectBrand: (item: BrandLogoItem) => void;
  onViewAll: () => void;
}

export function BrandLogoCarousel({ onSelectBrand, onViewAll }: BrandLogoCarouselProps) {
  const [paused, setPaused] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const nudge = (direction: -1 | 1) => {
    if (!scrollerRef.current) return;
    setPaused(true);
    scrollerRef.current.scrollBy({ left: direction * 360, behavior: 'smooth' });
  };

  // Deduplicate by normalized name, then duplicate once for seamless loop
  const seen = new Set<string>();
  const uniqueLogos = BRAND_LOGOS.filter((b) => {
    if (b.slug === 'debonnaire') return false;
    const k = b.name.trim().toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  const track = [...uniqueLogos, ...uniqueLogos];

  return (
    <section
      id="houses"
      aria-label="Partner luxury houses"
      className="bg-[#fbf9f5] border-t border-[#e5ddd0] py-14 md:py-16 overflow-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-6 md:px-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
            Our Houses
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.75rem,2.6vw,2.35rem)] font-medium text-[#4d1128]">
            Shop by House
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-end">
          <div className="flex items-center border border-[#e2d9c9] bg-[#f6f2ea]">
            <button
              type="button"
              onClick={() => nudge(-1)}
              aria-label="Scroll houses left"
              className="w-8 h-8 flex items-center justify-center text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume house logo carousel' : 'Pause house logo carousel'}
              className="w-8 h-8 flex items-center justify-center border-x border-[#e2d9c9] text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer"
            >
              {paused ? (
                <Play className="w-3.5 h-3.5" strokeWidth={1.6} />
              ) : (
                <Pause className="w-3.5 h-3.5" strokeWidth={1.6} />
              )}
            </button>
            <button
              type="button"
              onClick={() => nudge(1)}
              aria-label="Scroll houses right"
              className="w-8 h-8 flex items-center justify-center text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] whitespace-nowrap cursor-pointer"
          >
            View all houses
          </button>
        </div>
      </div>

      {/* Uniform-size full-width logo carousel band */}
      <div
        className="relative border-y border-[#ece5d9] bg-[#fbf9f5]"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 sm:w-20 bg-gradient-to-r from-[#fbf9f5] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 sm:w-20 bg-gradient-to-l from-[#fbf9f5] to-transparent"
        />

        <div
          ref={scrollerRef}
          className="overflow-x-auto no-scrollbar"
        >
          <div
            className={`logo-marquee-track flex w-max items-center ${
              paused ? 'logo-marquee-paused' : ''
            }`}
          >
            {track.map((item, idx) => (
              <button
                key={`${item.slug}-${idx}`}
                type="button"
                onClick={() => onSelectBrand(item)}
                title={
                  item.catalogBrand
                    ? `Browse ${item.name} in the catalogue`
                    : item.slug === 'debonnaire'
                    ? 'Back to top'
                    : `Inquire about ${item.name}`
                }
                aria-label={item.name}
                className="group flex items-center justify-center shrink-0 w-[172px] h-[78px] px-4 py-3 border-r border-[#ece5d9]/80 hover:bg-[#f4efe6] transition-colors cursor-pointer"
              >
                <div className="w-[138px] h-[52px] flex items-center justify-center">
                  <img
                    src={item.src}
                    alt={`${item.name} logo`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain mix-blend-multiply opacity-85 group-hover:opacity-100 transition-opacity duration-200"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
