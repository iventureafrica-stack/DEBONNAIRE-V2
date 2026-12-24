import { useCallback, useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gift,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { SHOWCASE_SLIDES } from '../data/showcaseSlides';
import { AssetImage } from './AssetImage';

const SLIDE_DURATION_MS = 10000;

interface StoreHeroProps {
  onCtaClick?: (label: string, href: string) => void;
}

export function StoreHero({ onCtaClick }: StoreHeroProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [focusedAssetIdx, setFocusedAssetIdx] = useState(0);
  const [paused, setPaused] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [hovered, setHovered] = useState(false);

  const slide = SHOWCASE_SLIDES[activeSlide];
  const isEffectivelyPaused = paused || hovered;

  const goToSlide = useCallback((idx: number) => {
    const normalized = (idx + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length;
    setActiveSlide(normalized);
    setFocusedAssetIdx(0);
  }, []);

  // Auto-advance chapters when playing and not hovered
  useEffect(() => {
    if (isEffectivelyPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
      setFocusedAssetIdx(0);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isEffectivelyPaused, activeSlide]);

  // Subtle inner spotlight rotation for multi-item chapters
  useEffect(() => {
    if (isEffectivelyPaused || slide.assets.length <= 1) return;
    const subInterval =
      slide.layout === 'portraits' || slide.layout === 'banner'
        ? 5000
        : Math.max(2200, Math.floor(SLIDE_DURATION_MS / Math.min(slide.assets.length, 4)));
    const subTimer = window.setInterval(() => {
      setFocusedAssetIdx((prev) => (prev + 1) % slide.assets.length);
    }, subInterval);
    return () => window.clearInterval(subTimer);
  }, [isEffectivelyPaused, slide.assets.length, slide.layout, activeSlide]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(activeSlide + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(activeSlide - 1);
    }
  };

  const activeAsset = slide.assets[focusedAssetIdx] ?? slide.assets[0];

  return (
    <section
      id="top"
      aria-roledescription="carousel"
      aria-label="DÉBONNAIRE section showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative w-full bg-[#140f0e] overflow-hidden focus-visible:outline-none"
    >
      {/* Full-Bleed Sculptural Atmospheric Stage */}
      <div className="relative w-full min-h-[72vh] lg:min-h-[78vh] max-h-[840px] flex items-center overflow-hidden">
        {/* Render only the active backdrop layer for lighter compositing */}
        <div
          key={`backdrop-${slide.id}`}
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-500 ease-out ${slide.backdropClass}`}
        />

        {/* Full-bleed silky curtain banner for the opening Lounge chapter */}
        {slide.layout === 'curtain-banner' && activeAsset && (
          <div
            key={`curtain-bg-${slide.id}-${activeSlide}`}
            aria-hidden="true"
            className="absolute inset-0 overflow-hidden bg-[#08171a]"
          >
            <AssetImage
              src={activeAsset.src}
              alt="DÉBONNAIRE lounge editorial"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              objectPosition={activeAsset.objectPosition || '58% 22%'}
              className="w-full h-full object-cover animate-silk-drift"
            />

            {/* Soft lower-left scrim so copy stays crisp while wall logo, teal chair, and magazine glow */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_88%,rgba(6,17,19,0.82)_0%,rgba(6,17,19,0.44)_36%,transparent_66%)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 sm:h-48 bg-gradient-to-t from-[#061315]/82 via-[#061315]/32 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#061315]/48 to-transparent" />

            {/* Diagonal warm satin sheen gliding across the parted drapery */}
            <div className="pointer-events-none absolute inset-y-0 -left-1/3 w-2/3 bg-[linear-gradient(90deg,transparent_0%,rgba(232,217,187,0.22)_46%,rgba(255,250,240,0.34)_50%,rgba(232,217,187,0.14)_56%,transparent_100%)] animate-silk-sheen" />

            {/* Luminous golden center seam fading as the silk curtains part */}
            <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-24 bg-[radial-gradient(ellipse_at_50%_50%,rgba(232,217,187,0.38)_0%,transparent_72%)] animate-silk-seam" />

            {/* Left & Right pleated silk drapery curtains */}
            <div className="silk-curtain-panel silk-curtain-left z-20" />
            <div className="silk-curtain-panel silk-curtain-right z-20" />
          </div>
        )}

        {/* Full-bleed landscape banner background for banner-layout chapters */}
        {slide.layout === 'banner' && activeAsset && focusedAssetIdx === 0 && (
          <div
            key={`banner-bg-${activeAsset.id}`}
            aria-hidden="true"
            className="absolute inset-0 animate-flask-reveal"
          >
            <AssetImage
              src={activeAsset.src}
              alt=""
              objectPosition={activeAsset.objectPosition || '75% 18%'}
              className="w-full h-full object-cover"
            />
            {/* Smooth left-to-right dark gradient scrim so editorial copy stays razor sharp while subjects shine */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#140d0b]/88 via-[#140d0b]/54 to-transparent lg:w-[68%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#140d0b]/70 via-transparent to-[#140d0b]/25 lg:hidden" />
          </div>
        )}

        {/* Soft overhead gallery lighting sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,rgba(255,248,236,0.06)_0%,transparent_44%,rgba(218,197,155,0.05)_100%)]"
        />

        {/* Subtle bottom vignette to anchor chapter rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/35 to-transparent"
        />

        {/* Main Editorial Stage */}
        {slide.layout === 'curtain-banner' ? (
          <div className="relative z-30 w-full self-end max-w-[1360px] mx-auto px-8 sm:px-14 lg:px-24 pb-10 sm:pb-12 pt-36">
            <div
              key={`curtain-copy-${slide.id}-${activeSlide}`}
              className="max-w-[440px] animate-silk-copy"
            >
              <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#e8d9bb]">
                {slide.chapterLabel}
              </p>

              <h1 className="mt-2.5 font-serif text-[clamp(2.35rem,4.2vw,3.85rem)] font-medium leading-[1.02] tracking-[-0.015em] text-[#fbf9f5] drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)]">
                {slide.headline}
              </h1>

              <p className="mt-3 text-[13px] sm:text-[13.5px] font-light leading-[1.62] text-[#f4ede4]/92 max-w-[40ch] drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
                {slide.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href={slide.href}
                  onClick={() => onCtaClick?.(slide.ctaLabel, slide.href)}
                  className="px-6 py-2.5 bg-[#fbf9f5] hover:bg-[#efe9de] text-[#231117] text-[10.5px] font-medium tracking-[0.16em] uppercase transition-colors shadow-[0_12px_30px_rgba(0,0,0,0.35)] whitespace-nowrap shrink-0"
                >
                  {slide.ctaLabel}
                </a>
                <a
                  href="#/fragrances"
                  onClick={() => onCtaClick?.('Fragrance Atelier', '#/fragrances')}
                  className="px-5 py-2.5 border border-[#e8d9bb]/55 bg-[#08171a]/45 hover:bg-[#08171a]/75 backdrop-blur-sm text-[#fbf9f5] text-[10.5px] font-medium tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0"
                >
                  Fragrance Atelier
                </a>
              </div>
            </div>
          </div>
        ) : (
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-6 md:px-10 py-12 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Crisp Editorial Copy */}
          <div key={`copy-${slide.id}`} className="lg:col-span-5 animate-caption">
            <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#e8d9bb]">
              {slide.chapterLabel}
            </p>

            <h1 className="mt-4 font-serif text-[clamp(2.65rem,4.9vw,4.6rem)] font-medium leading-[1.01] tracking-[-0.015em] text-[#fbf9f5] text-balance">
              {slide.headline}
            </h1>

            <p className="mt-5 text-[13.5px] sm:text-[14.5px] font-light leading-[1.7] text-[#f4ede4]/88 max-w-[44ch]">
              {slide.description}
            </p>

            <p className="mt-6 pt-4 border-t border-[#f4ede4]/16 text-[11px] font-normal tracking-[0.12em] uppercase text-[#dac59b]/90">
              {slide.materialNote}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href={slide.href}
                onClick={() => onCtaClick?.(slide.ctaLabel, slide.href)}
                className="px-6 py-3 bg-[#fbf9f5] hover:bg-[#efe9de] text-[#231117] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0"
              >
                {slide.ctaLabel}
              </a>
            </div>
          </div>

          {/* Right Column: Sculptural Animated Visual Stage */}
          <div className="lg:col-span-7 relative flex flex-col items-center justify-center">
            {/* Ambient radial glow halo matching active chapter material */}
            {!(slide.layout === 'banner' && focusedAssetIdx === 0) && (
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute w-[78%] h-[78%] max-w-[540px] max-h-[540px] rounded-full blur-3xl transition-colors duration-900 ${slide.glowClass}`}
              />
            )}

            {/* LAYOUT: Full-Bleed Landscape Banner (African Apparel) */}
            {slide.layout === 'banner' && (
              <div
                key={`stage-${slide.id}`}
                className="relative w-full min-h-[300px] sm:min-h-[380px] lg:min-h-[460px] flex flex-col items-center lg:items-end justify-end gap-4 animate-flask-reveal"
              >
                {focusedAssetIdx > 0 && (
                  <div className="relative w-full max-w-[380px] aspect-[3/4] overflow-hidden rounded-[8px] bg-[#2a211f] shadow-[0_32px_70px_rgba(0,0,0,0.56)] border border-white/14 animate-flask-float-a lg:mr-4">
                    <AssetImage
                      key={activeAsset.id}
                      src={activeAsset.src}
                      alt={activeAsset.label}
                      objectPosition={activeAsset.objectPosition || 'center 10%'}
                      className="w-full h-full animate-flask-reveal"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/78 via-black/26 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 px-5 py-4 flex items-end justify-between gap-3">
                      <div>
                        <p className="font-serif text-[20px] font-medium leading-tight text-[#fbf9f5]">
                          {activeAsset.label}
                        </p>
                        <p className="mt-0.5 text-[11px] font-light tracking-[0.06em] text-[#e8d9bb]/92">
                          {activeAsset.detail}
                        </p>
                      </div>
                      <span className="text-[10.5px] font-medium tracking-[0.14em] tabular-nums text-[#fbf9f5]/85 shrink-0">
                        {String(focusedAssetIdx + 1).padStart(2, '0')} /{' '}
                        {String(slide.assets.length).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                )}

                <div className="relative z-10 flex items-center gap-3 bg-[#140d0b]/68 backdrop-blur-sm border border-white/18 px-3 py-2 rounded-[6px]">
                  <div className="hidden sm:block pr-2 border-r border-white/18 text-right">
                    <p className="font-serif text-[14px] font-medium leading-tight text-[#fbf9f5]">
                      {activeAsset.label}
                    </p>
                    <p className="text-[10px] font-light tracking-[0.06em] text-[#e8d9bb]/90">
                      {activeAsset.detail}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {slide.assets.map((item, idx) => {
                      const selected = idx === focusedAssetIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setFocusedAssetIdx(idx)}
                          aria-label={`View ${item.label}`}
                          aria-pressed={selected}
                          className={`relative h-12 rounded-[4px] overflow-hidden bg-[#2a211f] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] ${
                            idx === 0 ? 'w-[72px]' : 'w-10'
                          } ${
                            selected
                              ? 'ring-2 ring-[#e8d9bb] opacity-100 scale-105'
                              : 'opacity-65 hover:opacity-100'
                          }`}
                        >
                          <AssetImage
                            src={item.src}
                            alt={item.label}
                            objectPosition={item.objectPosition || 'center 10%'}
                            className="w-full h-full"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* LAYOUT: Single Floating Portrait (Apparel & Bride/Groom) */}
            {slide.layout === 'portraits' && (
              <div
                key={`stage-${slide.id}`}
                className="relative w-full max-w-[440px] flex flex-col items-center gap-4 animate-flask-reveal"
              >
                <div className="relative w-full max-w-[400px] aspect-[3/4] overflow-hidden rounded-[8px] bg-[#2a211f] shadow-[0_32px_70px_rgba(0,0,0,0.56)] border border-white/14 animate-flask-float-a">
                  <AssetImage
                    key={activeAsset.id}
                    src={activeAsset.src}
                    alt={activeAsset.label}
                    objectPosition={activeAsset.objectPosition || 'center 10%'}
                    className="w-full h-full animate-flask-reveal"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/78 via-black/26 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 px-5 py-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="font-serif text-[20px] font-medium leading-tight text-[#fbf9f5]">
                        {activeAsset.label}
                      </p>
                      <p className="mt-0.5 text-[11px] font-light tracking-[0.06em] text-[#e8d9bb]/92">
                        {activeAsset.detail}
                      </p>
                    </div>
                    {slide.assets.length > 1 && (
                      <span className="text-[10.5px] font-medium tracking-[0.14em] tabular-nums text-[#fbf9f5]/85 shrink-0">
                        {String(focusedAssetIdx + 1).padStart(2, '0')} /{' '}
                        {String(slide.assets.length).padStart(2, '0')}
                      </span>
                    )}
                  </div>
                </div>

                {slide.assets.length > 1 && (
                  <div className="flex items-center justify-center gap-2.5">
                    {slide.assets.map((item, idx) => {
                      const selected = idx === focusedAssetIdx;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setFocusedAssetIdx(idx)}
                          aria-label={`View ${item.label}`}
                          aria-pressed={selected}
                          className={`relative w-11 h-14 rounded-[4px] overflow-hidden bg-[#2a211f] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] ${
                            selected
                              ? 'ring-2 ring-[#e8d9bb] opacity-100 scale-105'
                              : 'opacity-58 hover:opacity-95'
                          }`}
                        >
                          <AssetImage
                            src={item.src}
                            alt={item.label}
                            objectPosition={item.objectPosition || 'center 10%'}
                            className="w-full h-full"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* LAYOUT: Museum Plinth Object Gallery (Fragrance & Accessories) */}
            {slide.layout === 'objects' && (
              <div
                key={`stage-${slide.id}`}
                className="relative w-full max-w-[640px] flex flex-col items-center gap-5 animate-flask-reveal"
              >
                {/* Floating Studio Plinth */}
                <div className="relative w-full max-w-[540px] aspect-[16/11] sm:aspect-[16/10] rounded-[10px] bg-[#f4f1ec] shadow-[0_32px_72px_rgba(0,0,0,0.55)] border border-white/40 overflow-hidden flex items-center justify-center px-10 pt-8 pb-20 sm:px-14 sm:pt-10 sm:pb-20 animate-flask-float-a">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,255,255,0.9)_0%,rgba(235,229,218,0.45)_100%)]"
                  />
                  <AssetImage
                    key={activeAsset.id}
                    src={activeAsset.src}
                    alt={activeAsset.label}
                    fit="contain"
                    className="relative z-10 w-[78%] h-[78%] max-w-full max-h-full min-h-0 mix-blend-multiply animate-flask-reveal"
                  />
                  <div className="absolute left-5 bottom-4 z-20">
                    <p className="font-serif text-[18px] sm:text-[20px] font-medium leading-tight text-[#231117]">
                      {activeAsset.label}
                    </p>
                    <p className="text-[10.5px] font-normal tracking-[0.08em] uppercase text-[#756764]">
                      {activeAsset.detail}
                    </p>
                  </div>
                  <span className="absolute right-5 bottom-4 z-20 text-[10.5px] font-medium tracking-[0.14em] tabular-nums text-[#756764]">
                    {String(focusedAssetIdx + 1).padStart(2, '0')} /{' '}
                    {String(slide.assets.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Clickable Studio Study Strip */}
                <div className="w-full max-w-[540px] flex items-center justify-center gap-2.5 overflow-x-auto no-scrollbar py-1">
                  {slide.assets.map((item, idx) => {
                    const selected = idx === focusedAssetIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFocusedAssetIdx(idx)}
                        aria-label={`Inspect ${item.label}`}
                        aria-pressed={selected}
                        className={`relative w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-[4px] bg-[#f4f1ec] p-2 overflow-hidden transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] ${
                          selected
                            ? 'ring-2 ring-[#e8d9bb] scale-105 opacity-100 shadow-lg'
                            : 'opacity-60 hover:opacity-95'
                        }`}
                      >
                        <AssetImage
                          src={item.src}
                          alt={item.label}
                          fit="contain"
                          className="w-full h-full mix-blend-multiply"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* LAYOUT: Architectural Window Showcase (Residences) */}
            {slide.layout === 'architecture' && (
              <div
                key={`stage-${slide.id}`}
                className="relative w-full max-w-[660px] flex flex-col items-center gap-4 animate-flask-reveal"
              >
                <div className="relative w-full aspect-[16/10] rounded-[8px] overflow-hidden bg-[#1b2224] shadow-[0_32px_72px_rgba(0,0,0,0.55)] border border-white/15">
                  <AssetImage
                    key={activeAsset.id}
                    src={activeAsset.src}
                    alt={activeAsset.label}
                    objectPosition={activeAsset.objectPosition || 'center center'}
                    className="w-full h-full animate-ken-in"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/78 via-black/28 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 px-5 py-4 flex items-end justify-between gap-4">
                    <div>
                      <p className="font-serif text-[20px] sm:text-[23px] font-medium leading-tight text-[#fbf9f5]">
                        {activeAsset.label}
                      </p>
                      <p className="mt-0.5 text-[11px] font-light tracking-[0.06em] text-[#e8d9bb]/92">
                        {activeAsset.detail}
                      </p>
                    </div>
                    <span className="text-[10.5px] font-medium tracking-[0.14em] tabular-nums text-[#fbf9f5]/85 shrink-0">
                      {String(focusedAssetIdx + 1).padStart(2, '0')} /{' '}
                      {String(slide.assets.length).padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <div className="w-full grid grid-cols-5 gap-2.5">
                  {slide.assets.map((item, idx) => {
                    const selected = idx === focusedAssetIdx;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setFocusedAssetIdx(idx)}
                        aria-label={`View ${item.label}`}
                        aria-pressed={selected}
                        className={`relative aspect-[16/10] rounded-[4px] overflow-hidden bg-[#1b2224] transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] ${
                          selected
                            ? 'ring-2 ring-[#e8d9bb] opacity-100 scale-[1.02]'
                            : 'opacity-58 hover:opacity-95'
                        }`}
                      >
                        <AssetImage
                          src={item.src}
                          alt={item.label}
                          objectPosition="center center"
                          className="w-full h-full"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* LAYOUT: Floating 3D Metal Membership Card */}
            {slide.layout === 'card' && (
              <div
                key={`stage-${slide.id}`}
                className="relative w-full max-w-[500px] py-6 flex justify-center animate-flask-reveal"
              >
                <div className="relative w-full animate-float-card">
                  <AssetImage
                    src={activeAsset.src}
                    alt={activeAsset.label}
                    fit="contain"
                    className="relative w-full h-auto rounded-2xl drop-shadow-[0_34px_62px_rgba(0,0,0,0.68)]"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </div>

      {/* Slim Chapter Navigation & Live Animated Progress Rail */}
      <div className="relative bg-[#fbf9f5] border-t border-[#ece5d9]">
        {/* Animated Hairline Progress Track */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] bg-[#ece5d9] overflow-hidden"
        >
          <div
            key={`progress-${activeSlide}`}
            className={`h-full w-full bg-[#4d1128] animate-flask-progress ${
              isEffectivelyPaused ? 'animate-flask-progress-paused' : ''
            }`}
          />
        </div>

        <div className="max-w-[1360px] mx-auto px-6 md:px-10 h-13 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar">
            {SHOWCASE_SLIDES.map((s, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-current={active ? 'true' : undefined}
                  className={`py-2 text-[10.5px] sm:text-[11px] tracking-[0.12em] uppercase whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#4d1128] text-[#231117] font-semibold'
                      : 'border-transparent text-[#756764] hover:text-[#4d1128] font-normal'
                  }`}
                >
                  <span className="tabular-nums mr-1.5 opacity-70">{s.index}</span>
                  <span className="hidden sm:inline">{s.navLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => goToSlide(activeSlide - 1)}
              aria-label="Previous chapter"
              className="w-8 h-8 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
              className="w-8 h-8 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
            >
              {paused ? (
                <Play className="w-3.5 h-3.5 fill-current" strokeWidth={1.6} />
              ) : (
                <Pause className="w-3.5 h-3.5" strokeWidth={1.6} />
              )}
            </button>
            <button
              type="button"
              onClick={() => goToSlide(activeSlide + 1)}
              aria-label="Next chapter"
              className="w-8 h-8 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>

      {/* Full-Width Deep Burgundy Trust Bar */}
      <div className="bg-[#4d1128] text-[#f6f2ea]">
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[11.5px] font-light tracking-[0.03em]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#dac59b] shrink-0" strokeWidth={1.5} />
            <span>100% authentic · sourced from official houses</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Truck className="w-4 h-4 text-[#dac59b] shrink-0" strokeWidth={1.5} />
            <span>Delivery across East Africa</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 text-[#dac59b] shrink-0" strokeWidth={1.5} />
            <span>Mobile Money & card accepted</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Gift className="w-4 h-4 text-[#dac59b] shrink-0" strokeWidth={1.5} />
            <span>Complimentary gift wrapping</span>
          </div>
        </div>
      </div>
    </section>
  );
}
