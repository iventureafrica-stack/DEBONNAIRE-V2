import { ASSETS } from '../data/brandFilmData';
import { AssetImage } from './AssetImage';

interface ReserveSectionProps {
  onOpenConcierge: (subject?: string) => void;
}

export function ReserveSection({ onOpenConcierge }: ReserveSectionProps) {
  return (
    <section
      id="reserve"
      aria-label="DÉBONNAIRE Lifestyle Reserve"
      className="relative py-24 md:py-32 overflow-hidden bg-gradient-to-b from-[#101211] via-[#131012] to-[#08120e]"
    >
      <div className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[680px] h-[520px] bg-[radial-gradient(circle,rgba(88,17,41,0.34),transparent_68%)] blur-2xl" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Card Presentation */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative w-full max-w-[490px]">
            <div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(130,28,62,0.32),rgba(200,174,125,0.12)_50%,transparent_72%)] blur-xl" />
            <div className="relative animate-float-card">
              <AssetImage
                src={ASSETS.reserveCard}
                alt="DÉBONNAIRE Lifestyle Reserve membership card"
                fit="contain"
                loading="lazy"
                className="w-full h-auto rounded-[18px] drop-shadow-[0_36px_70px_rgba(0,0,0,0.75)]"
              />
            </div>
          </div>
        </div>

        {/* Copy */}
        <div className="lg:col-span-6">
          <p className="text-[11px] font-light tracking-[0.26em] uppercase text-[#c8ae7d] mb-4">
            Private Access
          </p>
          <h2 className="text-[clamp(1.9rem,3.2vw,2.9rem)] font-light tracking-[0.1em] uppercase leading-[1.16] text-[#f5f0e6] text-balance">
            Lifestyle Reserve
          </h2>
          <p className="mt-3 font-serif italic text-[1.4rem] text-[#dac59b]">
            Because luxury should know no geographical boundaries.
          </p>
          <div className="w-12 h-[1px] bg-[#c8ae7d]/50 my-6" />
          <p className="text-[15px] font-light leading-[1.75] text-[#bfb6a4] max-w-[54ch]">
            Designed for clients across East and Southern Africa who value authenticity, discretion,
            and direct access to international fashion houses, haute parfumerie, private luxury
            residences, and doorstep regional logistics.
          </p>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-6 border-t border-[#c8ae7d]/15 pt-6">
            <div>
              <p className="text-[12px] font-medium tracking-[0.16em] uppercase text-[#f5f0e6]">
                Origin Hub
              </p>
              <p className="mt-1 text-[13px] font-light text-[#bfb6a4]">Kampala, Uganda</p>
            </div>
            <div>
              <p className="text-[12px] font-medium tracking-[0.16em] uppercase text-[#f5f0e6]">
                Regional Reach
              </p>
              <p className="mt-1 text-[13px] font-light text-[#bfb6a4]">
                East & Southern Africa
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-[12px] font-medium tracking-[0.16em] uppercase text-[#f5f0e6]">
                Edition
              </p>
              <p className="mt-1 text-[13px] font-light text-[#bfb6a4] tabular-nums">
                Concept · Est. 2026
              </p>
            </div>
          </div>

          <div className="mt-9">
            <button
              type="button"
              onClick={() => onOpenConcierge('Lifestyle Reserve Membership Inquiry')}
              className="px-7 py-3.5 text-[11px] font-medium tracking-[0.22em] uppercase text-[#08120e] bg-[#c8ae7d] hover:bg-[#dac59b] transition-colors rounded-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb]"
            >
              Request Membership
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
