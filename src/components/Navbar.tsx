import { useEffect, useState } from 'react';

interface NavbarProps {
  onOpenConcierge: (subject?: string) => void;
}

export function Navbar({ onOpenConcierge }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#08120e]/92 backdrop-blur-md border-b border-[#c8ae7d]/15 py-3.5'
          : 'bg-gradient-to-b from-[#08120e]/85 via-[#08120e]/40 to-transparent py-5'
      }`}
    >
      <div className="max-w-[1380px] mx-auto px-6 md:px-10 flex items-center justify-between gap-8">
        {/* Zone 1: Single brand wordmark */}
        <a
          href="#film"
          className="text-[17px] md:text-[19px] font-light tracking-[0.32em] text-[#f5f0e6] hover:text-[#e8d9bb] transition-colors whitespace-nowrap shrink-0"
        >
          DÉBONNAIRE
        </a>

        {/* Zone 2: 4 single-line nav links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-[12px] font-light tracking-[0.22em] text-[#e2dacb]/85 uppercase"
        >
          <a
            href="#film"
            className="hover:text-[#e8d9bb] transition-colors whitespace-nowrap shrink-0"
          >
            The Film
          </a>
          <a
            href="#pillars"
            className="hover:text-[#e8d9bb] transition-colors whitespace-nowrap shrink-0"
          >
            Experience
          </a>
          <a
            href="#collection"
            className="hover:text-[#e8d9bb] transition-colors whitespace-nowrap shrink-0"
          >
            Collection
          </a>
          <a
            href="#reserve"
            className="hover:text-[#e8d9bb] transition-colors whitespace-nowrap shrink-0"
          >
            Reserve
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onOpenConcierge('Private Client Consultation')}
            className="px-5 py-2.5 text-[11px] font-medium tracking-[0.22em] uppercase text-[#08120e] bg-[#c8ae7d] hover:bg-[#dac59b] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08120e]"
          >
            Private Client
          </button>
        </div>
      </div>
    </header>
  );
}
