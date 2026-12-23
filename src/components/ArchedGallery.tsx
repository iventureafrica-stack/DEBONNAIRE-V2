import { useEffect, useState } from 'react';
import { X, ArrowUpRight } from 'lucide-react';
import {
  CATALOG_PIECES,
  GALLERY_CATEGORIES,
  type CatalogPiece,
  type GalleryCategory,
} from '../data/brandFilmData';
import { AssetImage } from './AssetImage';

interface ArchedGalleryProps {
  onOpenConcierge: (subject?: string) => void;
}

export function ArchedGallery({ onOpenConcierge }: ArchedGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [selectedPiece, setSelectedPiece] = useState<CatalogPiece | null>(null);

  const visiblePieces =
    selectedCategory === 'All'
      ? CATALOG_PIECES
      : CATALOG_PIECES.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPiece(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  return (
    <section
      id="collection"
      aria-label="Curated Luxury Archive"
      className="relative py-24 md:py-32 bg-[#101211]"
    >
      {/* Subtle architectural transition hairline */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#c8ae7d]/25 to-transparent" />

      <div className="max-w-[1320px] mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-xl">
            <p className="text-[11px] font-light tracking-[0.26em] uppercase text-[#c8ae7d] mb-4">
              Curated Archive
            </p>
            <h2 className="text-[clamp(1.9rem,3.2vw,2.9rem)] font-light tracking-[0.08em] uppercase leading-[1.14] text-[#f5f0e6] text-balance">
              The Collection
            </h2>
            <p className="mt-4 text-[14.5px] font-light tracking-[0.02em] leading-relaxed text-[#bfb6a4]">
              Selected footwear, international fragrances, travel logistics, private residences,
              and bespoke heritage pieces represented exactly as supplied by each house.
            </p>
          </div>

          {/* Interactive Category Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter collection by category"
            className="flex flex-wrap items-center gap-2 border-b border-[#c8ae7d]/15 pb-3"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-[11px] tracking-[0.16em] uppercase transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ae7d] ${
                    isActive
                      ? 'bg-[#c8ae7d]/16 text-[#e8d9bb] font-medium'
                      : 'text-[#bfb6a4]/80 hover:text-[#f5f0e6] font-light'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Arched Golden-Lit Gallery Alcoves — direct homage to the reference video's catalog */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {visiblePieces.map((piece) => (
            <button
              key={piece.id}
              type="button"
              onClick={() => setSelectedPiece(piece)}
              className="group text-left flex flex-col focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ae7d] cursor-pointer"
            >
              {/* Recessed Arched Niche Frame */}
              <div className="relative aspect-[4/5] w-full arch-frame p-2 sm:p-2.5 bg-gradient-to-b from-[#2b2419] via-[#171612] to-[#0f1311] border border-[#c8ae7d]/20 group-hover:border-[#e8d9bb]/50 transition-colors duration-300 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                {/* Warm overhead spotlight cone */}
                <div className="pointer-events-none absolute -top-6 inset-x-0 h-44 bg-[radial-gradient(ellipse_at_top,rgba(218,178,108,0.38),rgba(200,174,125,0.08)_55%,transparent_80%)] animate-alcove-glow" />

                {/* Inner visual presentation preserving product authenticity */}
                {piece.presentation === 'pedestal' ? (
                  <div className="relative w-full h-full arch-frame overflow-hidden bg-[#f6f3ec] flex items-center justify-center p-7 transition-transform duration-500 ease-out group-hover:-translate-y-1">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.95),rgba(238,232,222,0.82)_72%,rgba(219,210,194,0.92))]" />
                    <AssetImage
                      src={piece.image}
                      alt={piece.title}
                      fit="contain"
                      loading="lazy"
                      className="relative z-10 w-[84%] h-[84%] mix-blend-multiply drop-shadow-[0_14px_22px_rgba(18,22,20,0.16)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                ) : piece.presentation === 'card' ? (
                  <div className="relative w-full h-full arch-frame overflow-hidden bg-gradient-to-br from-[#2d0c18] via-[#1a0a10] to-[#0f1211] flex items-center justify-center p-3 transition-transform duration-500 ease-out group-hover:-translate-y-1">
                    <AssetImage
                      src={piece.image}
                      alt={piece.title}
                      fit="contain"
                      loading="lazy"
                      className="relative z-10 w-full h-auto rounded-lg drop-shadow-[0_22px_40px_rgba(0,0,0,0.7)] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                ) : (
                  <div className="relative w-full h-full arch-frame overflow-hidden bg-[#141917] transition-transform duration-500 ease-out group-hover:-translate-y-1">
                    <AssetImage
                      src={piece.image}
                      alt={piece.title}
                      objectPosition={piece.objectPosition || 'center center'}
                      loading="lazy"
                      className="w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08120e]/45 via-transparent to-transparent" />
                  </div>
                )}
              </div>

              {/* Clean unboxed editorial metadata */}
              <div className="mt-5 flex items-baseline justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-light tracking-[0.2em] uppercase text-[#c8ae7d]/85 truncate">
                    {piece.house}
                  </p>
                  <h3 className="mt-1 text-[16px] font-normal tracking-[0.06em] text-[#f5f0e6] group-hover:text-[#e8d9bb] transition-colors truncate">
                    {piece.title}
                  </h3>
                  <p className="mt-1 text-[12px] font-light text-[#bfb6a4]/80 truncate">
                    {piece.subtitle}
                  </p>
                </div>
                <ArrowUpRight
                  className="w-4 h-4 text-[#c8ae7d]/60 group-hover:text-[#e8d9bb] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  strokeWidth={1.5}
                />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Editorial Detail Lightbox */}
      {selectedPiece && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="piece-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060d0a]/88 backdrop-blur-md p-5 sm:p-8"
          onClick={() => setSelectedPiece(null)}
        >
          <div
            className="relative w-full max-w-[960px] max-h-[90vh] overflow-y-auto bg-[#0c1a14] border border-[#c8ae7d]/30 rounded-md shadow-[0_36px_100px_rgba(0,0,0,0.82)] grid grid-cols-1 md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedPiece(null)}
              aria-label="Close detail view"
              className="absolute top-4 right-4 z-20 w-10 h-10 flex items-center justify-center bg-[#08120e]/75 border border-[#c8ae7d]/30 text-[#f5f0e6] hover:border-[#e8d9bb] rounded-sm cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>

            {/* Media Column */}
            <div className="md:col-span-6 p-6 sm:p-8 flex items-center justify-center bg-gradient-to-b from-[#17261f] to-[#0b1511]">
              {selectedPiece.presentation === 'pedestal' ? (
                <div className="w-full aspect-[4/5] arch-frame overflow-hidden bg-[#f6f3ec] flex items-center justify-center p-8">
                  <AssetImage
                    src={selectedPiece.image}
                    alt={selectedPiece.title}
                    fit="contain"
                    className="w-[84%] h-[84%] mix-blend-multiply"
                  />
                </div>
              ) : selectedPiece.presentation === 'card' ? (
                <div className="w-full py-12 flex items-center justify-center">
                  <AssetImage
                    src={selectedPiece.image}
                    alt={selectedPiece.title}
                    fit="contain"
                    className="w-full max-w-[380px] h-auto rounded-xl drop-shadow-[0_28px_50px_rgba(0,0,0,0.72)]"
                  />
                </div>
              ) : (
                <div className="w-full aspect-[4/5] arch-frame overflow-hidden border border-[#c8ae7d]/25">
                  <AssetImage
                    src={selectedPiece.image}
                    alt={selectedPiece.title}
                    objectPosition={selectedPiece.objectPosition || 'center center'}
                    className="w-full h-full"
                  />
                </div>
              )}
            </div>

            {/* Editorial Copy Column */}
            <div className="md:col-span-6 p-8 md:p-10 flex flex-col justify-between gap-8">
              <div>
                <div className="flex items-center gap-2.5 text-[11px] tracking-[0.22em] uppercase text-[#c8ae7d] mb-4">
                  <span>{selectedPiece.category}</span>
                  <span aria-hidden="true" className="text-[#c8ae7d]/45">
                    ·
                  </span>
                  <span>{selectedPiece.origin}</span>
                </div>

                <h3
                  id="piece-modal-title"
                  className="text-2xl sm:text-3xl font-light tracking-[0.08em] uppercase text-[#f5f0e6]"
                >
                  {selectedPiece.title}
                </h3>
                <p className="mt-2 font-serif italic text-xl text-[#dac59b]">
                  {selectedPiece.house}
                </p>

                <div className="w-12 h-[1px] bg-[#c8ae7d]/45 my-6" />

                <p className="text-[14.5px] font-light leading-[1.75] text-[#e2dacb]/90">
                  {selectedPiece.description}
                </p>

                <div className="mt-7 pt-5 border-t border-[#c8ae7d]/15">
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[#c8ae7d]/80 mb-3">
                    Distinguishing Notes
                  </p>
                  <p className="text-[13px] font-light text-[#e2dacb]/85 tracking-[0.04em]">
                    {selectedPiece.notes.join('  ·  ')}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const title = `${selectedPiece.title} (${selectedPiece.house})`;
                    setSelectedPiece(null);
                    onOpenConcierge(title);
                  }}
                  className="flex-1 px-6 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase text-[#08120e] bg-[#c8ae7d] hover:bg-[#dac59b] transition-colors rounded-sm cursor-pointer"
                >
                  Request via Concierge
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
