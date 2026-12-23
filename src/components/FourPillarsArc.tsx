import { useState } from 'react';
import { PILLAR_STEPS } from '../data/brandFilmData';
import { AssetImage } from './AssetImage';

export function FourPillarsArc() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = PILLAR_STEPS[activeIndex];

  return (
    <section
      id="pillars"
      aria-label="The DÉBONNAIRE Experience"
      className="relative py-24 md:py-32 overflow-hidden bg-gradient-to-b from-[#08120e] via-[#0d1f17] to-[#101211]"
    >
      {/* Subtle overhead ambient glow */}
      <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(200,174,125,0.12),transparent_70%)]" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12">
        {/* Centered Editorial Header */}
        <div className="max-w-2xl mb-16 md:mb-20">
          <p className="text-[11px] font-light tracking-[0.26em] uppercase text-[#c8ae7d] mb-4">
            The Experience
          </p>
          <h2 className="text-[clamp(1.9rem,3.4vw,3rem)] font-light tracking-[0.06em] leading-[1.18] text-[#f5f0e6] text-balance">
            From global luxury houses,{' '}
            <span className="font-serif italic text-[#dac59b] font-normal">
              to your doorstep.
            </span>
          </h2>
          <p className="mt-5 text-[15px] font-light tracking-[0.02em] leading-relaxed text-[#bfb6a4] max-w-[58ch]">
            Every garment, fragrance, residence, and regional transfer is curated under a single
            standard of authenticity and understated hospitality.
          </p>
        </div>

        {/* Main Curved Arc Showcase — inspired by the reference video's numbered golden arc */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Spotlight Visual Left */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div
              key={current.number}
              className="relative w-full max-w-[400px] h-[430px] sm:h-[470px] animate-caption"
            >
              <div className="pointer-events-none absolute -top-3 -left-3 w-full h-full arch-frame border border-[#c8ae7d]/25" />
              {current.imageMode === 'pedestal' ? (
                <div className="relative w-full h-full arch-frame overflow-hidden bg-[#f6f3ec] border border-[#e8d9bb]/40 shadow-[0_28px_70px_rgba(0,0,0,0.58)] flex items-center justify-center p-8">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.92),rgba(237,231,220,0.8)_75%,rgba(218,209,193,0.9))]" />
                  <AssetImage
                    src={current.image}
                    alt={current.title}
                    fit="contain"
                    className="relative z-10 w-[82%] h-[82%] mix-blend-multiply drop-shadow-[0_18px_28px_rgba(16,20,18,0.18)]"
                  />
                </div>
              ) : (
                <div className="relative w-full h-full arch-frame overflow-hidden border border-[#e8d9bb]/35 shadow-[0_28px_70px_rgba(0,0,0,0.58)] bg-[#141a17]">
                  <AssetImage
                    src={current.image}
                    alt={current.title}
                    objectPosition={current.objectPosition || 'center center'}
                    className="w-full h-full"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08120e]/50 via-transparent to-transparent" />
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Active Editorial Copy + Curved Numbered Arc Steps */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-12">
            {/* Active Pillar Description */}
            <div key={`text-${current.number}`} className="animate-caption">
              <div className="flex items-center gap-3 text-[11px] tracking-[0.24em] uppercase text-[#c8ae7d] mb-3">
                <span className="tabular-nums">{current.number}</span>
                <span aria-hidden="true" className="text-[#c8ae7d]/50">
                  ·
                </span>
                <span>{current.eyebrow}</span>
              </div>
              <h3 className="text-[clamp(1.65rem,2.6vw,2.25rem)] font-light tracking-[0.12em] uppercase text-[#f5f0e6]">
                {current.title}
              </h3>
              <p className="mt-4 text-[15.5px] font-light leading-[1.7] text-[#e2dacb]/88 max-w-[58ch]">
                {current.description}
              </p>
              <p className="mt-5 text-[12px] font-light tracking-[0.1em] text-[#c8ae7d]/85">
                {current.detailNote}
              </p>
            </div>

            {/* Curved Hairline Arc Step Selector */}
            <div className="relative pt-6">
              {/* Decorative golden curved hairline SVG */}
              <svg
                aria-hidden="true"
                viewBox="0 0 720 64"
                className="hidden sm:block w-full h-14 overflow-visible pointer-events-none mb-2"
                fill="none"
              >
                <path
                  d="M 10 54 Q 360 -20 710 54"
                  stroke="rgba(200,174,125,0.28)"
                  strokeWidth="1"
                />
              </svg>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:-mt-10 relative z-10">
                {PILLAR_STEPS.map((step, idx) => {
                  const isActive = idx === activeIndex;
                  const verticalOffset =
                    idx === 1 || idx === 2 ? 'sm:-translate-y-4' : 'sm:translate-y-1';
                  return (
                    <button
                      key={step.number}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-pressed={isActive}
                      className={`text-left py-4 px-3 border-t transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ae7d] ${verticalOffset} ${
                        isActive
                          ? 'border-[#e8d9bb] text-[#f5f0e6]'
                          : 'border-[#c8ae7d]/20 text-[#bfb6a4]/70 hover:border-[#c8ae7d]/50 hover:text-[#e2dacb]'
                      }`}
                    >
                      <span
                        className={`block font-serif text-[26px] leading-none tabular-nums mb-2 transition-colors ${
                          isActive ? 'text-[#e8d9bb]' : 'text-[#c8ae7d]/45'
                        }`}
                      >
                        {step.number}
                      </span>
                      <span className="block text-[12px] font-medium tracking-[0.14em] uppercase truncate">
                        {step.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
