import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from './data/brandFilmData';
import {
  STORE_PRODUCTS,
  type AudienceFilter,
  type CurrencyCode,
  type GiftFilter,
  type JournalArticle,
  type StoreProduct,
} from './data/storeData';
import { HAWES_CURTIS_SHIRTS } from './data/shirtsData';
import { soundEngine } from './lib/soundEngine';
import { StoreHeader } from './components/StoreHeader';
import { StoreHero } from './components/StoreHero';
import { ProductCard } from './components/ProductCard';
import { DepartmentModule } from './components/DepartmentModule';
import { ApparelShirtsSection } from './components/ApparelShirtsSection';
import { AccessoriesSection } from './components/AccessoriesSection';
import { AfricanApparelSection } from './components/AfricanApparelSection';
import {
  ResidencesDirectorySection,
  toResidenceStoreProduct,
} from './components/ResidencesDirectorySection';
import { RESIDENCE_MARKETS } from './data/residencesDirectory';
import { NewspaperJournalSection } from './components/NewspaperJournalSection';
import { MembershipCardSection } from './components/MembershipCardSection';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { SizingGuideModal, type SizingTab } from './components/SizingGuideModal';
import { BoutiqueLightingShowcase } from './components/lighting/BoutiqueLightingShowcase';
import { FragranceCatalogDirectory } from './components/FragranceCatalogDirectory';
import { BrandLogoCarousel } from './components/BrandLogoCarousel';
import type { BrandLogoItem } from './data/brandLogos';
import { IMPORTED_BRANDS, IMPORTED_FRAGRANCES } from './data/importedFragrances';
import {
  JournalModal,
  ProductDetailModal,
  SearchOverlay,
  ShoppingBagDrawer,
  WishlistDrawer,
  type BagItem,
} from './components/StoreDrawers';

const STORAGE_WISHLIST = 'debonnaire_wishlist_v1';
const STORAGE_BAG = 'debonnaire_bag_v1';
const ALL_RESIDENCE_PRODUCTS: StoreProduct[] = RESIDENCE_MARKETS.flatMap((market) =>
  market.properties.map((property) => toResidenceStoreProduct(property, market))
);
const ALL_PRODUCTS: StoreProduct[] = [
  ...HAWES_CURTIS_SHIRTS,
  ...STORE_PRODUCTS,
  ...IMPORTED_FRAGRANCES,
  ...ALL_RESIDENCE_PRODUCTS,
];

const APPAREL_INTRO_SLIDES = [
  {
    image: '/assets/aistudio/Elegant_studio_wedding_portrait_8b69aeb6.png',
    label: 'Bride & Groom · Black-Tie & Ivory Silk',
    objectPosition: 'center 8%',
  },
  {
    image: '/assets/aistudio/Groom_portrait_with_aligned_white_cuffs_70efb43a.png',
    label: 'Black-Tie Tailoring & Crisp White Cuffs',
    objectPosition: 'center 10%',
  },
  {
    image: '/assets/aistudio/Joyful_Bride_with_White_Rose_Bouquet_b6610cdf.png',
    label: 'Ivory Silk Gown & Bridal Couture',
    objectPosition: 'center 10%',
  },
  {
    image: '/assets/aistudio/Bridal_portrait_with_natural_radiant_skin_2bc756b9.png',
    label: 'Sculpted Silk Ceremony Edit',
    objectPosition: 'center 10%',
  },
];

export default function App() {
  const [currency, setCurrency] = useState<CurrencyCode>('UGX');
  const [fragranceFilter, setFragranceFilter] = useState<AudienceFilter>('All');
  const [giftFilter, setGiftFilter] = useState<GiftFilter>('All');

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_WISHLIST);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [bagItems, setBagItems] = useState<BagItem[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_BAG);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as Array<{
        id: string;
        quantity: number;
        priceUgx?: number | null;
      }>;
      return parsed
        .map((entry) => {
          const found = ALL_PRODUCTS.find((p) => p.id === entry.id);
          if (!found) return null;
          const product =
            typeof entry.priceUgx === 'number'
              ? { ...found, priceUgx: entry.priceUgx }
              : found;
          return { product, quantity: entry.quantity };
        })
        .filter((x): x is BagItem => x !== null);
    } catch {
      return [];
    }
  });

  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeSubject, setConciergeSubject] = useState('Private Client Consultation');
  const [conciergeMessage, setConciergeMessage] = useState('');
  const [sizingOpen, setSizingOpen] = useState(false);
  const [sizingTab, setSizingTab] = useState<SizingTab>('tailoring');
  const [sizingProductName, setSizingProductName] = useState<string | undefined>(undefined);
  const [catalogBrand, setCatalogBrand] = useState('All');

  const [musicOn, setMusicOn] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterJoined, setNewsletterJoined] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      const compact = bagItems.map((b) => ({
        id: b.product.id,
        quantity: b.quantity,
        priceUgx: b.product.priceUgx,
      }));
      window.localStorage.setItem(STORAGE_BAG, JSON.stringify(compact));
    } catch {
      // Ignore storage errors
    }
  }, [bagItems]);

  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, []);

  const toggleWishlist = (id: string) => {
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addToBag = (product: StoreProduct) => {
    setBagItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setBagOpen(true);
  };

  const addItemsToBag = (productsToAdd: StoreProduct[]) => {
    if (!productsToAdd.length) return;
    setBagItems((prev) => {
      const next = [...prev];
      for (const product of productsToAdd) {
        const idx = next.findIndex((item) => item.product.id === product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        } else {
          next.push({ product, quantity: 1 });
        }
      }
      return next;
    });
    setBagOpen(true);
  };

  const updateBagQty = (id: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.product.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromBag = (id: string) => {
    setBagItems((prev) => prev.filter((item) => item.product.id !== id));
  };

  const openConcierge = (subject = 'Private Client Consultation', message = '') => {
    setConciergeSubject(subject);
    setConciergeMessage(message);
    setConciergeOpen(true);
  };

  const openSizingGuide = (tab: SizingTab, productName?: string) => {
    setSizingTab(tab);
    setSizingProductName(productName);
    setSizingOpen(true);
  };

  const toggleMusic = () => {
    if (!musicOn) {
      soundEngine.startAmbient();
      setMusicOn(true);
    } else {
      soundEngine.setMuted(true);
      setMusicOn(false);
    }
  };

  const handleNewsletter = (e: FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterJoined(true);
    setNewsletterEmail('');
  };

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistedProducts = useMemo(
    () => ALL_PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const jumpToHouse = (houseName: string) => {
    const match = IMPORTED_BRANDS.find(
      (b) => b.toLowerCase() === houseName.toLowerCase() || (houseName === 'MFK' && b === 'Maison Francis Kurkdjian')
    );
    if (match) {
      setCatalogBrand(match);
      const el = document.getElementById('shop');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      openConcierge(`${houseName} Sourcing Inquiry`);
    }
  };

  const handleLogoSelect = (item: BrandLogoItem) => {
    if (item.slug === 'debonnaire') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (item.catalogBrand) {
      const match = IMPORTED_BRANDS.find(
        (b) => b.toLowerCase() === item.catalogBrand!.toLowerCase()
      );
      if (match) {
        setCatalogBrand(match);
        const el = document.getElementById('shop');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    jumpToHouse(item.name);
  };

  // Curated shelf slices
  const featuredFragrances = useMemo(() => {
    const base = STORE_PRODUCTS.filter((p) => p.department === 'Fragrance');
    if (fragranceFilter === 'All') return base.slice(0, 4);
    return base.filter((p) => p.audience === fragranceFilter || p.audience === 'Unisex');
  }, [fragranceFilter]);

  const fragranceModuleProducts = useMemo(() => {
    const featuredIds = [
      'imp-creed-iris-debonair-93',
      'imp-creed-aventus-82',
      'imp-penhaligon-s-halfeti-184',
      'imp-yves-saint-laurent-libre-eau-de-parfum-285',
    ];
    const picks = featuredIds
      .map((id) => IMPORTED_FRAGRANCES.find((p) => p.id === id))
      .filter((p): p is StoreProduct => Boolean(p));
    return picks.length === 4
      ? picks
      : STORE_PRODUCTS.filter((p) => p.department === 'Fragrance');
  }, []);

  const accessoriesAllProducts = useMemo(
    () =>
      STORE_PRODUCTS.filter(
        (p) =>
          p.department === 'Footwear' ||
          p.department === 'Travel' ||
          p.department === 'Leather'
      ),
    []
  );

  const africanApparelModuleProducts = useMemo(
    () => STORE_PRODUCTS.filter((p) => p.department === 'African Apparel'),
    []
  );

  const giftOffers = useMemo(() => {
    const base = STORE_PRODUCTS.filter((p) => p.featuredGift);
    if (giftFilter === 'All') return base.slice(0, 4);
    return base.filter((p) => p.giftTag === giftFilter || p.giftTag === 'Both').slice(0, 4);
  }, [giftFilter]);

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#231117] flex flex-col">
      <StoreHeader
        currency={currency}
        onCurrencyChange={setCurrency}
        bagCount={bagCount}
        wishlistCount={wishlistIds.length}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onOpenConcierge={openConcierge}
      />

      <main className="flex-1">
        {/* Full-Bleed Sculptural Animated Showcase + Chapter Rail + Deep Burgundy Trust Strip */}
        <StoreHero />

        {/* 1. Apparel Intro Module — Tailoring & Jermyn Street Shirting */}
        <DepartmentModule
          id="apparel"
          title="Apparel"
          description="Ceremonial tailoring, bridal couture, and British Jermyn Street 2-ply 80s non-iron shirting curated for boardroom and black-tie schedules."
          linkLabel="Explore all business casual shirts"
          onLinkClick={() => {
            const el = document.getElementById('shirts-catalog');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          secondaryLinkLabel="Collar & fit size guide"
          onSecondaryLinkClick={() => openSizingGuide('tailoring', 'Hawes & Curtis Business Casual Shirts')}
          heroImage={APPAREL_INTRO_SLIDES[0].image}
          heroImageFit="cover"
          heroObjectPosition="center 10%"
          carouselSlides={APPAREL_INTRO_SLIDES}
          products={HAWES_CURTIS_SHIRTS.slice(0, 4)}
          currency={currency}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onEnquire={openConcierge}
        />

        {/* Full Hawes & Curtis Shirts Catalog & Multibuy Builder */}
        <ApparelShirtsSection
          currency={currency}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onAddToBag={addToBag}
          onAddItemsToBag={addItemsToBag}
          onOpenSizingGuide={() => openSizingGuide('tailoring', 'Hawes & Curtis Business Casual Shirts')}
          onEnquire={openConcierge}
        />

        {/* 2. Fragrance Module */}
        <DepartmentModule
          id="fragrance"
          title="Fragrance"
          description="Signature releases and rare editions across Creed, Yves Saint Laurent, Penhaligon’s, and 16 more houses."
          linkLabel="Explore all 568 fragrances"
          onLinkClick={() => {
            const el = document.getElementById('shop');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          heroImage="/assets/aistudio/imgi_17_2026-Evergreen-Content-Update-PLP-Category-View-All-Fragrances-Basic-Card-Desktop-1822x2900px-01_2a0a5e8c.jpg"
          heroObjectPosition="center center"
          products={fragranceModuleProducts}
          currency={currency}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onEnquire={openConcierge}
        />

        {/* 3. Accessories Module — Organized: Shoes, Bags & Luggage, Leather Goods */}
        <AccessoriesSection
          products={accessoriesAllProducts}
          currency={currency}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onOpenSizingGuide={() => openSizingGuide('footwear', 'Tailored Footwear')}
          onEnquire={openConcierge}
        />

        {/* 4. African Apparel & Heritage Couture — Department Module */}
        <AfricanApparelSection
          products={africanApparelModuleProducts}
          currency={currency}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onOpenSizingGuide={() => openSizingGuide('tailoring', 'African Apparel & Heritage Couture')}
          onEnquire={openConcierge}
        />

        {/* Curated Selection: Featured Fragrances */}
        <section
          id="fragrance-curated"
          className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                Curated Selection
              </p>
              <h2 className="mt-1.5 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-tight text-[#4d1128]">
                Featured fragrances
              </h2>
              <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">
                Discover a selection of distinctive scents from authentic houses.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] self-start sm:self-end cursor-pointer"
            >
              View all fragrances
            </button>
          </div>

          <div className="flex items-center gap-2 mb-7">
            {(['All', 'Men', 'Women'] as AudienceFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFragranceFilter(tab)}
                className={`px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                  fragranceFilter === tab
                    ? 'bg-[#4d1128] text-[#fbf9f5]'
                    : 'bg-transparent border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {featuredFragrances.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onSelect={setSelectedProduct}
                onEnquire={openConcierge}
              />
            ))}
          </div>
        </section>

        {/* Complete Imported Fragrance Directory (#shop — 568 fragrances across 19 houses) */}
        <FragranceCatalogDirectory
          products={IMPORTED_FRAGRANCES}
          currency={currency}
          wishlistIds={wishlistIds}
          activeBrand={catalogBrand}
          onActiveBrandChange={setCatalogBrand}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onAddToBag={addToBag}
          onEnquire={openConcierge}
        />

        {/* Entry to Fragrance World + Curate a Gift Set Module */}
        <BoutiqueLightingShowcase
          products={STORE_PRODUCTS}
          allProducts={ALL_PRODUCTS}
          extraFragrances={fragranceModuleProducts}
          currency={currency}
          onSelectProduct={setSelectedProduct}
          onAddToBag={addToBag}
          onAddItemsToBag={addItemsToBag}
          onEnquire={openConcierge}
        />

        {/* Department Module: Luxury Residences & Hotels (5 Markets · 50 Properties) */}
        <ResidencesDirectorySection
          currency={currency}
          wishlistIds={wishlistIds}
          onToggleWishlist={toggleWishlist}
          onSelectProduct={setSelectedProduct}
          onEnquire={openConcierge}
        />

        {/* Seasonal Gifting: Festive Offers */}
        <section
          id="gifts"
          className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9]"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                Seasonal Gifting
              </p>
              <h2 className="mt-1.5 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-medium leading-tight text-[#4d1128]">
                Festive offers
              </h2>
              <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">
                A considered selection for everyone on your list.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openConcierge('Complimentary Gift Concierge')}
              className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] self-start sm:self-end cursor-pointer"
            >
              View gift collection
            </button>
          </div>

          <div className="flex items-center gap-2 mb-7">
            {(['All', 'Him', 'Her'] as GiftFilter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setGiftFilter(tab)}
                className={`px-4 py-1.5 text-[11px] font-medium tracking-[0.06em] transition-colors cursor-pointer ${
                  giftFilter === tab
                    ? 'bg-[#4d1128] text-[#fbf9f5]'
                    : 'bg-transparent border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {giftOffers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={toggleWishlist}
                onSelect={setSelectedProduct}
                onEnquire={openConcierge}
              />
            ))}
          </div>
        </section>

        {/* The DÉBONNAIRE Gazette — Broadsheet Newspaper Edition */}
        <NewspaperJournalSection
          onSelectArticle={setSelectedArticle}
          onEnquire={openConcierge}
        />

        {/* Quality of Lifestyle Membership Card — Tiers, Tourism & Health, Gift Card & Savings */}
        <MembershipCardSection
          onEnquire={openConcierge}
        />

        {/* A Note From DÉBONNAIRE (Newsletter Strip) */}
        <section className="bg-[#f4efe6] border-t border-[#e5ddd0] py-14">
          <div className="max-w-[1360px] mx-auto px-6 md:px-10">
            <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
              DÉBONNAIRE Family
            </p>
            <h2 className="mt-1 font-serif text-[clamp(1.75rem,2.6vw,2.3rem)] font-medium text-[#4d1128]">
              A note from DÉBONNAIRE
            </h2>
            <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">
              Receive collection news, private releases, and fragrance stories.
            </p>

            {newsletterJoined ? (
              <div className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-[#4d1128]">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Thank you for joining the DÉBONNAIRE private list.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="mt-6 max-w-[540px] space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email address"
                    className="flex-1 bg-[#fbf9f5] border border-[#d6cab7] px-4 py-2.5 text-[13px] text-[#231117] placeholder:text-[#928580] focus:border-[#4d1128] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.12em] whitespace-nowrap cursor-pointer"
                  >
                    Join the family
                  </button>
                </div>
                <label className="flex items-center gap-2 text-[11px] text-[#756764] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newsletterConsent}
                    onChange={(e) => setNewsletterConsent(e.target.checked)}
                    className="accent-[#4d1128]"
                  />
                  <span>I agree to receive DÉBONNAIRE updates.</span>
                </label>
              </form>
            )}
          </div>
        </section>
        {/* Uniform-Size Partner Houses Logo Carousel at Bottom */}
        <BrandLogoCarousel
          onSelectBrand={handleLogoSelect}
          onViewAll={() => openConcierge('House Availability Inquiry')}
        />
      </main>

      {/* Deep Burgundy 4-Column Footer */}
      <footer className="bg-[#3d0d1f] text-[#f2eae4]">
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <p className="font-serif text-[22px] tracking-[0.22em] text-[#fbf9f5]">
              DÉBONNAIRE
            </p>
            <p className="mt-3 text-[12px] font-light leading-relaxed text-[#e6d7d1]/80 max-w-[30ch]">
              DÉBONNAIRE brings together enduring tailoring, refined accessories, signature
              fragrances, and private residences across East and Southern Africa.
            </p>
          </div>

          <div>
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb] mb-4">
              Discover
            </p>
            <ul className="space-y-2 text-[12px] font-light text-[#e6d7d1]/85">
              <li>
                <a href="#apparel" className="hover:text-[#fbf9f5]">
                  Apparel & Tailoring
                </a>
              </li>
              <li>
                <a href="#fragrance" className="hover:text-[#fbf9f5]">
                  Fragrance
                </a>
              </li>
              <li>
                <a href="#accessories" className="hover:text-[#fbf9f5]">
                  Accessories
                </a>
              </li>
              <li>
                <a href="#african-apparel" className="hover:text-[#fbf9f5]">
                  African Apparel
                </a>
              </li>
              <li>
                <a href="#fragrance-world" className="hover:text-[#fbf9f5]">
                  Entry to Fragrance World
                </a>
              </li>
              <li>
                <a href="#gift-curator" className="hover:text-[#fbf9f5]">
                  Curate a Gift Set
                </a>
              </li>
              <li>
                <a href="#residences" className="hover:text-[#fbf9f5]">
                  Luxury Residences
                </a>
              </li>
              <li>
                <a href="#membership" className="hover:text-[#fbf9f5]">
                  Lifestyle Reserve Card
                </a>
              </li>
              <li>
                <a href="#journal" className="hover:text-[#fbf9f5]">
                  The Gazette
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb] mb-4">
              Customer Care
            </p>
            <ul className="space-y-2 text-[12px] font-light text-[#e6d7d1]/85">
              <li>
                <button
                  type="button"
                  onClick={() => openConcierge('Contact DÉBONNAIRE')}
                  className="hover:text-[#fbf9f5] cursor-pointer"
                >
                  Contact DÉBONNAIRE
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openConcierge('Delivery Information')}
                  className="hover:text-[#fbf9f5] cursor-pointer"
                >
                  Delivery information
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openConcierge('Returns Information')}
                  className="hover:text-[#fbf9f5] cursor-pointer"
                >
                  Returns information
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb] mb-4">
              Client Services
            </p>
            <ul className="space-y-2 text-[12px] font-light text-[#e6d7d1]/85">
              <li>
                <button
                  type="button"
                  onClick={() => openSizingGuide('tailoring')}
                  className="hover:text-[#fbf9f5] cursor-pointer"
                >
                  Size & fit guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openSizingGuide('footwear')}
                  className="hover:text-[#fbf9f5] cursor-pointer"
                >
                  Footwear measurements
                </button>
              </li>
              <li>Kampala · Kigali · Nairobi</li>
              <li>Bujumbura · Cape Town</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#f2eae4]/15">
          <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-light text-[#e6d7d1]/75">
            <p>© 2026 DÉBONNAIRE · Dress with distinction. Wear a legacy.</p>
            <p>Orders settled in {currency}. Complimentary gift wrapping included.</p>
          </div>
        </div>
      </footer>

      {/* Quiet Bottom-Right Sound Toggle matching template screenshot */}
      <button
        type="button"
        onClick={toggleMusic}
        aria-label={musicOn ? 'Mute ambient score' : 'Play ambient score'}
        className={`fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-[11px] font-medium shadow-md transition-colors cursor-pointer ${
          musicOn
            ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
            : 'bg-[#fbf9f5] border-[#d6cab7] text-[#231117] hover:border-[#4d1128]'
        }`}
      >
        {musicOn ? (
          <>
            <Volume2 className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Music on</span>
          </>
        ) : (
          <>
            <VolumeX className="w-3.5 h-3.5" strokeWidth={1.6} />
            <span>Music off</span>
          </>
        )}
      </button>

      {/* Interactive Drawers & Modals */}
      <ProductDetailModal
        product={selectedProduct}
        currency={currency}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onToggleWishlist={toggleWishlist}
        onAddToBag={addToBag}
        onEnquire={openConcierge}
        onOpenSizingGuide={(tab, productName) => openSizingGuide(tab, productName)}
        onClose={() => setSelectedProduct(null)}
      />

      <ShoppingBagDrawer
        open={bagOpen}
        items={bagItems}
        currency={currency}
        onUpdateQty={updateBagQty}
        onRemove={removeFromBag}
        onClear={() => setBagItems([])}
        onClose={() => setBagOpen(false)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistedProducts}
        currency={currency}
        onSelect={setSelectedProduct}
        onRemove={toggleWishlist}
        onClose={() => setWishlistOpen(false)}
      />

      <SearchOverlay
        open={searchOpen}
        products={ALL_PRODUCTS}
        currency={currency}
        onSelect={setSelectedProduct}
        onClose={() => setSearchOpen(false)}
      />

      <JournalModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />

      <SizingGuideModal
        open={sizingOpen}
        initialTab={sizingTab}
        productName={sizingProductName}
        onClose={() => setSizingOpen(false)}
        onSendToConcierge={(subject, measurementsSummary) =>
          openConcierge(subject, measurementsSummary || '')
        }
      />

      <ConciergeDrawer
        open={conciergeOpen}
        initialSubject={conciergeSubject}
        initialMessage={conciergeMessage}
        onClose={() => setConciergeOpen(false)}
      />
    </div>
  );
}
