import { Heart, Phone, Search, ShoppingBag, ChevronDown, Menu, X } from 'lucide-react';
import { useState } from 'react';
import type { CurrencyCode } from '../data/storeData';

interface StoreHeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  bagCount: number;
  wishlistCount: number;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenBag: () => void;
  onOpenConcierge: (subject?: string) => void;
}

const NAV_LINKS = [
  { label: 'Apparel', href: '#apparel' },
  { label: 'Fragrance', href: '#fragrance' },
  { label: 'Accessories', href: '#accessories' },
  { label: 'African Apparel', href: '#african-apparel' },
  { label: 'Membership', href: '#membership' },
  { label: 'Residences', href: '#residences' },
  { label: 'Gazette', href: '#journal' },
];

export function StoreHeader({
  currency,
  onCurrencyChange,
  bagCount,
  wishlistCount,
  onOpenSearch,
  onOpenWishlist,
  onOpenBag,
  onOpenConcierge,
}: StoreHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fbf9f5]/95 backdrop-blur-md border-b border-[#e5ddd0]">
      {/* Top Announcement Strip */}
      <div className="bg-[#4d1128] text-[#f6f2ea] px-4 py-2 text-center">
        <p className="text-[10px] sm:text-[10.5px] font-medium tracking-[0.2em] uppercase">
          Festive season at DÉBONNAIRE · Free gift wrapping · Delivery in Kampala, Kigali, Bujumbura
        </p>
      </div>

      {/* Main Centered Wordmark + Utilities Row */}
      <div className="max-w-[1360px] mx-auto px-5 md:px-10 h-16 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu */}
        <div className="flex items-center gap-3 w-[120px] sm:w-[160px] shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-9 h-9 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" strokeWidth={1.5} /> : <Menu className="w-5 h-5" strokeWidth={1.5} />}
          </button>
        </div>

        {/* Center: Wordmark */}
        <a
          href="#top"
          className="text-[20px] sm:text-[23px] font-serif font-medium tracking-[0.26em] text-[#231117] hover:text-[#4d1128] transition-colors whitespace-nowrap shrink-0"
        >
          DÉBONNAIRE
        </a>

        {/* Right: Utility icons + Currency */}
        <div className="flex items-center justify-end gap-2 sm:gap-3.5 w-[120px] sm:w-[160px] shrink-0">
          <button
            type="button"
            onClick={() => onOpenConcierge('Private Client Consultation')}
            aria-label="Contact concierge"
            className="hidden sm:flex w-8 h-8 items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <Phone className="w-[17px] h-[17px]" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search collection"
            className="w-8 h-8 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <Search className="w-[17px] h-[17px]" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount} saved)`}
            className="relative w-8 h-8 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <Heart className="w-[17px] h-[17px]" strokeWidth={1.4} />
            {wishlistCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#4d1128] text-[#fbf9f5] text-[9px] font-medium flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Shopping bag (${bagCount} items)`}
            className="relative w-8 h-8 flex items-center justify-center text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.5} />
            {bagCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#4d1128] text-[#fbf9f5] text-[9px] font-medium flex items-center justify-center tabular-nums">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Desktop Sub-Navigation Row */}
      <div className="hidden lg:block border-t border-[#ece5d9]">
        <div className="max-w-[1360px] mx-auto px-10 h-11 flex items-center justify-between">
          <div className="w-24" />
          <nav aria-label="Store categories" className="flex items-center gap-7">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[11px] font-normal tracking-[0.06em] text-[#4f4143] hover:text-[#4d1128] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => onOpenConcierge('Private Client Styling')}
              className="text-[11px] font-normal tracking-[0.06em] text-[#4f4143] hover:text-[#4d1128] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Concierge
            </button>
          </nav>

          {/* Currency Selector */}
          <div className="relative flex items-center justify-end w-28">
            <label htmlFor="currency-select" className="sr-only">
              Currency
            </label>
            <select
              id="currency-select"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="appearance-none bg-transparent pr-5 py-1 text-[11px] font-medium tracking-[0.08em] text-[#231117] focus:outline-none cursor-pointer"
            >
              <option value="UGX">UGX</option>
              <option value="USD">USD</option>
              <option value="KES">KES</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-0.5 w-3.5 h-3.5 text-[#756764]"
              strokeWidth={1.5}
            />
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#e5ddd0] bg-[#fbf9f5] px-6 py-5 space-y-4">
          <nav className="grid grid-cols-2 gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-[12px] tracking-[0.1em] uppercase text-[#231117] hover:text-[#4d1128] py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="pt-3 border-t border-[#e5ddd0] flex items-center justify-end gap-4">
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              aria-label="Select currency"
              className="bg-[#f2ece2] border border-[#e2d9c9] rounded-sm px-2.5 py-1.5 text-[11px] font-medium text-[#231117]"
            >
              <option value="UGX">UGX</option>
              <option value="USD">USD</option>
              <option value="KES">KES</option>
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
