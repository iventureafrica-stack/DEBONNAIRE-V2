import { useEffect, useState } from 'react';
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import type { CurrencyCode } from '../data/storeData';
import type { AppRoute } from '../lib/router';

interface StoreHeaderProps {
  activeRoute: AppRoute;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  bagCount: number;
  wishlistCount: number;
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenBag: () => void;
  onOpenConcierge: (subject?: string) => void;
}

interface NavItem {
  label: string;
  route: AppRoute;
  dropdown?: Array<{ label: string; route: AppRoute; params?: Record<string, string> }>;
}

const PRIMARY_NAV: NavItem[] = [
  {
    label: 'Apparel',
    route: 'apparel',
    dropdown: [
      { label: 'All Apparel & Tailoring', route: 'apparel' },
      { label: 'Business Casual Shirts', route: 'apparel', params: { tab: 'shirts' } },
      { label: 'African Heritage Couture', route: 'apparel', params: { tab: 'african' } },
    ],
  },
  {
    label: 'Accessories',
    route: 'accessories',
    dropdown: [
      { label: 'All Accessories', route: 'accessories' },
      { label: 'Shoes & Boots', route: 'accessories', params: { group: 'Shoes' } },
      { label: 'Bags & Luggage', route: 'accessories', params: { group: 'Bags' } },
      { label: 'Leather Goods', route: 'accessories', params: { group: 'Leather' } },
    ],
  },
  {
    label: 'Fragrances',
    route: 'fragrances',
    dropdown: [
      { label: 'All 568 Fragrances', route: 'fragrances' },
      { label: 'For Men', route: 'fragrances', params: { audience: 'Men' } },
      { label: 'For Women', route: 'fragrances', params: { audience: 'Women' } },
      { label: 'Gift Curator & World', route: 'fragrances', params: { tab: 'curator' } },
    ],
  },
  {
    label: 'Gifts',
    route: 'gifts',
    dropdown: [
      { label: 'Build a Gift', route: 'gifts-build' },
      { label: 'Gift Hampers', route: 'gifts' },
      { label: 'Gifts for Her', route: 'gifts-collections', params: { filter: 'her' } },
      { label: 'Gifts for Him', route: 'gifts-collections', params: { filter: 'him' } },
      { label: 'Gifts for Everyone', route: 'gifts-collections', params: { filter: 'everyone' } },
      { label: 'Birthday Gifts', route: 'gifts-collections', params: { filter: 'birthday' } },
      { label: 'Anniversary Gifts', route: 'gifts-collections', params: { filter: 'anniversary' } },
      { label: 'Wedding Gifts', route: 'gifts-collections', params: { filter: 'wedding' } },
      { label: 'Corporate Gifting', route: 'gifts-collections', params: { filter: 'corporate' } },
      { label: 'Gift Reminders', route: 'account-gift-reminders' },
      { label: 'Saved Gifts', route: 'account-saved-gifts' },
    ],
  },
  { label: 'Residences', route: 'residences' },
  { label: 'Brands', route: 'brands' },
];

export function StoreHeader({
  activeRoute,
  currency,
  onCurrencyChange,
  bagCount,
  wishlistCount,
  onNavigate,
  onOpenSearch,
  onOpenWishlist,
  onOpenBag,
  onOpenConcierge,
}: StoreHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLink = (route: AppRoute, params?: Record<string, string>) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(route, params);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fbf9f5]/96 backdrop-blur-md border-b border-[#e5ddd0] transition-shadow duration-200">
      {/* Compact single-row announcement bar that hides gently on scroll */}
      {!scrolled && (
        <div className="bg-[#4d1128] text-[#f6f2ea] px-4 py-1.5 text-center">
          <p className="text-[10px] font-medium tracking-[0.18em] uppercase whitespace-nowrap overflow-hidden text-ellipsis">
            Complimentary gift wrapping · East Africa delivery · Private client assistance
          </p>
        </div>
      )}

      {/* Main single-row minimal luxury global navigation */}
      <div
        className={`max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center justify-between gap-4 transition-[height] duration-200 ${
          scrolled ? 'h-14' : 'h-[66px]'
        }`}
      >
        {/* Left: Mobile toggle + Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-9 h-9 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" strokeWidth={1.5} />
            ) : (
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleLink('home')}
            className="text-[17px] sm:text-[19px] font-semibold tracking-[0.26em] text-[#231117] hover:text-[#4d1128] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            DÉBONNAIRE
          </button>
        </div>

        {/* Center: Clean single-line department navigation */}
        <nav
          aria-label="Primary departments"
          className="hidden lg:flex items-center gap-7"
          onMouseLeave={() => setOpenDropdown(null)}
        >
          {PRIMARY_NAV.map((item) => {
            const active =
              activeRoute === item.route ||
              (item.route === 'gifts' &&
                (activeRoute === 'gifts-build' ||
                  activeRoute === 'gifts-collections' ||
                  activeRoute === 'gifts-hamper' ||
                  activeRoute === 'gifts-shared'));
            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() => item.dropdown && setOpenDropdown(item.label)}
              >
                <button
                  type="button"
                  onClick={() => handleLink(item.route)}
                  onFocus={() => item.dropdown && setOpenDropdown(item.label)}
                  aria-current={active ? 'page' : undefined}
                  aria-expanded={item.dropdown ? openDropdown === item.label : undefined}
                  className={`inline-flex items-center gap-1 py-2 text-[11px] tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                    active
                      ? 'border-[#4d1128] text-[#4d1128] font-semibold'
                      : 'border-transparent text-[#3d2c30] hover:text-[#4d1128] font-medium'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.dropdown && (
                    <ChevronDown className="w-3 h-3 opacity-60" strokeWidth={1.6} />
                  )}
                </button>

                {item.dropdown && openDropdown === item.label && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full pt-1 w-56 z-50"
                  >
                    <div className="bg-[#fbf9f5] border border-[#e2d9c9] shadow-[0_14px_36px_rgba(35,17,23,0.1)] py-2">
                      {item.dropdown.map((sub) => (
                        <button
                          key={sub.label}
                          type="button"
                          role="menuitem"
                          onClick={() => handleLink(sub.route, sub.params)}
                          className="w-full text-left px-4 py-2 text-[11.5px] font-normal text-[#3d2c30] hover:bg-[#f4efe6] hover:text-[#4d1128] transition-colors cursor-pointer"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right: Currency + Search + Account + Wishlist + Bag */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="hidden md:flex items-center relative mr-1">
            <label htmlFor="header-currency" className="sr-only">
              Currency
            </label>
            <select
              id="header-currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="appearance-none bg-transparent pr-4 pl-1 py-1 text-[10.5px] font-medium tracking-[0.08em] text-[#4f4143] hover:text-[#231117] focus:outline-none cursor-pointer"
            >
              <option value="UGX">UGX</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="KES">KES</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-0 w-3 h-3 text-[#756764]"
              strokeWidth={1.6}
            />
          </div>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search collection"
            className="w-8 h-8 flex items-center justify-center text-[#3d2c30] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <Search className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={() => handleLink('account')}
            aria-label="Client account"
            aria-current={activeRoute === 'account' ? 'page' : undefined}
            className={`hidden sm:flex w-8 h-8 items-center justify-center transition-colors cursor-pointer ${
              activeRoute === 'account'
                ? 'text-[#4d1128]'
                : 'text-[#3d2c30] hover:text-[#4d1128]'
            }`}
          >
            <User className="w-[17px] h-[17px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount} saved)`}
            className="relative w-8 h-8 flex items-center justify-center text-[#3d2c30] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <Heart className="w-[17px] h-[17px]" strokeWidth={1.5} />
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
            <ShoppingBag className="w-[17px] h-[17px]" strokeWidth={1.6} />
            {bagCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#4d1128] text-[#fbf9f5] text-[9px] font-medium flex items-center justify-center tabular-nums">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer Panel */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#e5ddd0] bg-[#fbf9f5] px-5 py-5 space-y-5 max-h-[80vh] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="divide-y divide-[#ece5d9]">
            {PRIMARY_NAV.map((item) => (
              <div key={item.label} className="py-2.5">
                <button
                  type="button"
                  onClick={() => handleLink(item.route)}
                  className={`w-full text-left text-[12.5px] tracking-[0.14em] uppercase py-1 cursor-pointer ${
                    activeRoute === item.route
                      ? 'text-[#4d1128] font-semibold'
                      : 'text-[#231117] font-medium'
                  }`}
                >
                  {item.label}
                </button>
                {item.dropdown && (
                  <div className="mt-1 pl-3 flex flex-col gap-1.5">
                    {(item.route === 'gifts'
                      ? [
                          { label: 'Build a Gift', route: 'gifts-build' as AppRoute, params: undefined },
                          { label: 'Browse Gifts', route: 'gifts-collections' as AppRoute, params: undefined },
                          { label: 'Reminders', route: 'account-gift-reminders' as AppRoute, params: undefined },
                        ]
                      : item.dropdown
                    ).map((sub) => (
                      <button
                        key={sub.label}
                        type="button"
                        onClick={() => handleLink(sub.route, sub.params)}
                        className="text-left text-[12px] font-light text-[#5c4f4c] hover:text-[#4d1128] cursor-pointer"
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <div className="py-2.5 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleLink('journal')}
                className="text-left text-[12px] tracking-[0.12em] uppercase text-[#4f4143] hover:text-[#4d1128] py-1 cursor-pointer"
              >
                Journal
              </button>
              <button
                type="button"
                onClick={() => handleLink('membership')}
                className="text-left text-[12px] tracking-[0.12em] uppercase text-[#4f4143] hover:text-[#4d1128] py-1 cursor-pointer"
              >
                DÉBONNAIRE Privé
              </button>
              <button
                type="button"
                onClick={() => handleLink('account')}
                className="text-left text-[12px] tracking-[0.12em] uppercase text-[#4f4143] hover:text-[#4d1128] py-1 cursor-pointer"
              >
                Account & Orders
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenConcierge('Private Client Assistance');
                }}
                className="text-left text-[12px] tracking-[0.12em] uppercase text-[#4d1128] py-1 cursor-pointer"
              >
                Contact Concierge
              </button>
            </div>
          </nav>

          <div className="pt-3 border-t border-[#e5ddd0] flex items-center justify-between">
            <span className="text-[10.5px] tracking-[0.14em] uppercase text-[#756764]">
              Currency
            </span>
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              aria-label="Select currency"
              className="bg-[#f2ece2] border border-[#e2d9c9] px-3 py-1.5 text-[11px] font-medium text-[#231117]"
            >
              <option value="UGX">UGX</option>
              <option value="USD">USD</option>
              <option value="GBP">GBP</option>
              <option value="KES">KES</option>
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
