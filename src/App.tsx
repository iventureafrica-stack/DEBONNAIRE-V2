import { FormEvent, Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Check, Volume2, VolumeX } from 'lucide-react';
import {
  STORE_PRODUCTS,
  type CurrencyCode,
  type JournalArticle,
  type StoreProduct,
} from './data/storeData';
import { HAWES_CURTIS_SHIRTS } from './data/shirtsData';
import { RESIDENCE_MARKETS } from './data/residencesDirectory';
import { IMPORTED_BRANDS, IMPORTED_FRAGRANCES } from './data/importedFragrances';
import type { BrandLogoItem } from './data/brandLogos';
import { soundEngine } from './lib/soundEngine';
import { getRouteMeta, useAppRouter, type AppRoute } from './lib/router';
import {
  loadEnquiries,
  loadOrders,
  loadRecentlyViewed,
  pushRecentlyViewed,
  recordEvent,
  updateDocumentSeo,
  type StoredEnquiry,
  type StoredOrder,
} from './lib/commerceStore';
import type {
  GiftHamper,
  GiftOccasion,
  GiftProposal,
  RecipientPreference,
} from './lib/giftingTypes';
import { loadHampers, trackGiftEvent } from './lib/giftingStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StoreHeader } from './components/StoreHeader';
import { StoreHero } from './components/StoreHero';
import { BrandLogoCarousel } from './components/BrandLogoCarousel';
import {
  CustomerConfidenceSection,
  JournalTeaserSection,
  PriveTeaserSection,
} from './components/HomeSections';
import { DepartmentModule } from './components/DepartmentModule';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import {
  clearJournalReader,
  JournalSignupModal,
  loadJournalReader,
  type JournalSubscriber,
} from './components/JournalSignupModal';
import { SizingGuideModal, type SizingTab } from './components/SizingGuideModal';
import { HospitalityEnquiryModal } from './components/HospitalityEnquiryModal';
import {
  JournalModal,
  ProductDetailModal,
  SearchOverlay,
  ShoppingBagDrawer,
  WishlistDrawer,
  type BagItem,
} from './components/StoreDrawers';
import { toResidenceStoreProduct } from './components/ResidencesDirectorySection';

// Lazy-loaded heavy department views for fast initial homepage load
const ApparelShirtsSection = lazy(() =>
  import('./components/ApparelShirtsSection').then((m) => ({ default: m.ApparelShirtsSection }))
);
const AfricanApparelSection = lazy(() =>
  import('./components/AfricanApparelSection').then((m) => ({ default: m.AfricanApparelSection }))
);
const AccessoriesSection = lazy(() =>
  import('./components/AccessoriesSection').then((m) => ({ default: m.AccessoriesSection }))
);
const FragranceCatalogDirectory = lazy(() =>
  import('./components/FragranceCatalogDirectory').then((m) => ({
    default: m.FragranceCatalogDirectory,
  }))
);
const BoutiqueLightingShowcase = lazy(() =>
  import('./components/lighting/BoutiqueLightingShowcase').then((m) => ({
    default: m.BoutiqueLightingShowcase,
  }))
);
const ResidencesDirectorySection = lazy(() =>
  import('./components/ResidencesDirectorySection').then((m) => ({
    default: m.ResidencesDirectorySection,
  }))
);
const ResidencesHotelsSection = lazy(() =>
  import('./components/ResidencesHotelsSection').then((m) => ({
    default: m.ResidencesHotelsSection,
  }))
);
const NewspaperJournalSection = lazy(() =>
  import('./components/NewspaperJournalSection').then((m) => ({
    default: m.NewspaperJournalSection,
  }))
);
const MembershipCardSection = lazy(() =>
  import('./components/MembershipCardSection').then((m) => ({ default: m.MembershipCardSection }))
);
const BrandsView = lazy(() =>
  import('./components/BrandsView').then((m) => ({ default: m.BrandsView }))
);
const AccountView = lazy(() =>
  import('./components/AccountView').then((m) => ({ default: m.AccountView }))
);
const GiftBuilderView = lazy(() =>
  import('./components/gifting/GiftBuilderView').then((m) => ({ default: m.GiftBuilderView }))
);
const HamperEditorView = lazy(() =>
  import('./components/gifting/HamperEditorView').then((m) => ({ default: m.HamperEditorView }))
);
const SharedHamperView = lazy(() =>
  import('./components/gifting/SharedHamperView').then((m) => ({ default: m.SharedHamperView }))
);
const GiftCollectionsView = lazy(() =>
  import('./components/gifting/GiftCollectionsView').then((m) => ({
    default: m.GiftCollectionsView,
  }))
);
const GiftRemindersView = lazy(() =>
  import('./components/gifting/GiftRemindersView').then((m) => ({ default: m.GiftRemindersView }))
);
const GiftAdminView = lazy(() =>
  import('./components/gifting/GiftAdminView').then((m) => ({ default: m.GiftAdminView }))
);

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

function RouteLoadingFallback() {
  return (
    <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-16 space-y-6" aria-busy="true">
      <div className="h-4 w-32 bg-[#e8dfd0] animate-pulse" />
      <div className="h-9 w-72 bg-[#e8dfd0] animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 pt-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="space-y-3">
            <div className="aspect-[4/5] w-full bg-[#eee7db] animate-pulse" />
            <div className="h-3 w-20 bg-[#e8dfd0] animate-pulse" />
            <div className="h-4 w-40 bg-[#e8dfd0] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DebonnaireApp() {
  const { route, params, navigate, updateParams } = useAppRouter();
  const [currency, setCurrency] = useState<CurrencyCode>('UGX');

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
          // Guard: never load hospitality stays into physical retail bag
          if (!found || found.department === 'Residences') return null;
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

  const [orders, setOrders] = useState<StoredOrder[]>(() => loadOrders());
  const [enquiries, setEnquiries] = useState<StoredEnquiry[]>(() => loadEnquiries());
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => loadRecentlyViewed());

  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);
  const [stayProperty, setStayProperty] = useState<StoreProduct | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<JournalArticle | null>(null);
  const [journalReader, setJournalReader] = useState<JournalSubscriber | null>(() =>
    loadJournalReader()
  );
  const [journalSignupOpen, setJournalSignupOpen] = useState(false);
  const [pendingArticle, setPendingArticle] = useState<JournalArticle | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeSubject, setConciergeSubject] = useState('Private Client Consultation');
  const [conciergeMessage, setConciergeMessage] = useState('');
  const [sizingOpen, setSizingOpen] = useState(false);
  const [sizingTab, setSizingTab] = useState<SizingTab>('tailoring');
  const [sizingProductName, setSizingProductName] = useState<string | undefined>(undefined);
  const [activeHamper, setActiveHamper] = useState<GiftHamper | null>(null);
  const [builderPreset, setBuilderPreset] = useState<{
    recipient?: RecipientPreference;
    occasion?: GiftOccasion;
    budgetUgx?: number;
  }>({});

  const [musicOn, setMusicOn] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterJoined, setNewsletterJoined] = useState(false);

  const catalogBrand = params.brand || 'All';
  const catalogQuery = params.q || '';
  const catalogAudience = (['All', 'Men', 'Women', 'Unisex'].includes(params.audience || '')
    ? params.audience
    : 'All') as 'All' | 'Men' | 'Women' | 'Unisex';
  const apparelTab = params.tab || 'all';
  const fragranceTab = params.tab || 'catalog';

  // Sync dynamic document SEO title, description, and Organization JSON-LD
  useEffect(() => {
    const meta = getRouteMeta(route);
    updateDocumentSeo(meta.title, meta.description, {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'DÉBONNAIRE',
      description: meta.description,
      areaServed: ['UG', 'KE', 'RW', 'BI', 'ZA'],
    });
  }, [route]);

  // Open product modal automatically if canonical ?product=<id> link is visited
  useEffect(() => {
    if (!params.product) return;
    const match = ALL_PRODUCTS.find((p) => p.id === params.product);
    if (match) {
      setSelectedProduct(match);
    }
  }, [params.product]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHLIST, JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      const compact = bagItems
        .filter((b) => b.product.department !== 'Residences')
        .map((b) => ({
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

  const handleSelectProduct = (product: StoreProduct) => {
    setSelectedProduct(product);
    recordEvent('product_view', `${product.brand} · ${product.name}`);
    setRecentlyViewedIds(pushRecentlyViewed(product.id));
  };

  const toggleWishlist = (id: string) => {
    recordEvent('wishlist_toggle', id);
    setWishlistIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const addToBag = (product: StoreProduct) => {
    // Enforce separation: hospitality stays route to stay enquiry modal, never shopping bag
    if (product.department === 'Residences') {
      setStayProperty(product);
      return;
    }
    recordEvent('add_to_bag', `${product.brand} · ${product.name}`);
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
    const retailOnly = productsToAdd.filter((p) => p.department !== 'Residences');
    if (!retailOnly.length) return;
    recordEvent('add_to_bag', `Bundle (${retailOnly.length} items)`);
    setBagItems((prev) => {
      const next = [...prev];
      for (const product of retailOnly) {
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

  const addProposalToBag = (proposal: GiftProposal) => {
    const retailProducts = proposal.items
      .map((item) => ALL_PRODUCTS.find((p) => p.id === item.productId))
      .filter((p): p is StoreProduct => Boolean(p && p.department !== 'Residences'));
    if (!retailProducts.length) return;
    trackGiftEvent('gift_hamper_added_to_bag', {
      tier: proposal.tier,
      currency,
      itemCount: retailProducts.length,
    });
    addItemsToBag(retailProducts);
  };

  const addHamperToBag = (hamper: GiftHamper) => {
    const retailProducts = hamper.items
      .map((item) => ALL_PRODUCTS.find((p) => p.id === item.productId))
      .filter((p): p is StoreProduct => Boolean(p && p.department !== 'Residences'));
    if (!retailProducts.length) return;
    trackGiftEvent('gift_hamper_added_to_bag', {
      occasion: hamper.occasion,
      tier: hamper.tier,
      currency,
      itemCount: retailProducts.length,
    });
    addItemsToBag(retailProducts);
  };

  const openHamperEditor = (hamper: GiftHamper) => {
    setActiveHamper(hamper);
    navigate('gifts-hamper', { hamperId: hamper.id });
  };

  const startGiftBuilder = (preset?: {
    recipient?: RecipientPreference;
    occasion?: GiftOccasion;
    budgetUgx?: number;
  }) => {
    setBuilderPreset(preset || {});
    navigate('gifts-build');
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

  const handleOpenJournalSignup = (article?: JournalArticle) => {
    setPendingArticle(article || null);
    setJournalSignupOpen(true);
  };

  const handleSelectJournalArticle = (article: JournalArticle) => {
    if (!journalReader) {
      handleOpenJournalSignup(article);
      return;
    }
    setSelectedArticle(article);
  };

  const handleJournalSignedUp = (subscriber: JournalSubscriber) => {
    setJournalReader(subscriber);
    if (pendingArticle) {
      setSelectedArticle(pendingArticle);
      setPendingArticle(null);
    }
  };

  const handleSignOutJournal = () => {
    clearJournalReader();
    setJournalReader(null);
    setSelectedArticle(null);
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

  const handleLogoSelect = (item: BrandLogoItem) => {
    if (item.slug === 'debonnaire') {
      navigate('home');
      return;
    }
    const targetName = item.catalogBrand || item.name;
    const match = IMPORTED_BRANDS.find(
      (b) =>
        b.toLowerCase() === targetName.toLowerCase() ||
        (item.name === 'MFK' && b === 'Maison Francis Kurkdjian')
    );
    if (match) {
      navigate('fragrances', { brand: match });
    } else {
      openConcierge(`${item.name} Sourcing Inquiry`);
    }
  };

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const wishlistedProducts = useMemo(
    () => ALL_PRODUCTS.filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => ALL_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is StoreProduct => Boolean(p)),
    [recentlyViewedIds]
  );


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

  const relatedForSelected = useMemo(() => {
    if (!selectedProduct) return [];
    return ALL_PRODUCTS.filter(
      (p) => p.id !== selectedProduct.id && p.department === selectedProduct.department
    ).slice(0, 4);
  }, [selectedProduct]);

  const handleCloseProduct = () => {
    setSelectedProduct(null);
    if (params.product) {
      updateParams({ product: undefined }, true);
    }
  };

  const navigateFooter = (r: AppRoute) => {
    navigate(r);
  };

  return (
    <div className="min-h-screen bg-[#fbf9f5] text-[#231117] flex flex-col">
      <StoreHeader
        activeRoute={route}
        currency={currency}
        onCurrencyChange={setCurrency}
        bagCount={bagCount}
        wishlistCount={wishlistIds.length}
        onNavigate={navigate}
        onOpenSearch={() => {
          recordEvent('search_open');
          setSearchOpen(true);
        }}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onOpenConcierge={openConcierge}
      />

      <main className="flex-1">
        {route === 'home' && (
          <>
            {/* 1. Editorial Hero */}
            <StoreHero
              onCtaClick={(label, href) => recordEvent('hero_cta_click', `${label} -> ${href}`)}
            />

            {/* 2. The 4 Department Sections directly on the landing page */}
            {/* 2a. Apparel Intro Module */}
            <DepartmentModule
              id="apparel"
              title="Apparel"
              description="Ceremonial tailoring, bridal couture, and British Jermyn Street 2-ply 80s non-iron shirting curated for boardroom and black-tie schedules."
              linkLabel="Explore all business casual shirts"
              onLinkClick={() => navigate('apparel', { tab: 'shirts' })}
              secondaryLinkLabel="Collar & fit size guide"
              onSecondaryLinkClick={() =>
                openSizingGuide('tailoring', 'Hawes & Curtis Business Casual Shirts')
              }
              heroImage={APPAREL_INTRO_SLIDES[0].image}
              heroImageFit="cover"
              heroObjectPosition="center 10%"
              carouselSlides={APPAREL_INTRO_SLIDES}
              products={HAWES_CURTIS_SHIRTS.slice(0, 4)}
              currency={currency}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onSelectProduct={handleSelectProduct}
              onEnquire={openConcierge}
            />

            {/* 2b. Fragrance Module */}
            <DepartmentModule
              id="fragrance"
              title="Fragrance"
              description={`Signature releases and rare editions across Creed, Christian Dior, Le Labo, and ${IMPORTED_BRANDS.length - 3} more houses.`}
              linkLabel={`Explore all ${IMPORTED_FRAGRANCES.length} fragrances`}
              onLinkClick={() => navigate('fragrances')}
              heroImage="/assets/aistudio/imgi_17_2026-Evergreen-Content-Update-PLP-Category-View-All-Fragrances-Basic-Card-Desktop-1822x2900px-01_2a0a5e8c.jpg"
              heroObjectPosition="center center"
              products={fragranceModuleProducts}
              currency={currency}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onSelectProduct={handleSelectProduct}
              onEnquire={openConcierge}
            />

            <Suspense fallback={<RouteLoadingFallback />}>
              {/* 2c. Accessories Module (Shoes, Bags & Luggage, Leather Goods) */}
              <AccessoriesSection
                products={accessoriesAllProducts}
                currency={currency}
                wishlistIds={wishlistIds}
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onOpenSizingGuide={() => openSizingGuide('footwear', 'Tailored Footwear')}
                onEnquire={openConcierge}
              />

              {/* 2d. African Apparel & Heritage Couture Module */}
              <AfricanApparelSection
                products={africanApparelModuleProducts}
                currency={currency}
                wishlistIds={wishlistIds}
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onOpenSizingGuide={() =>
                  openSizingGuide('tailoring', 'African Apparel & Heritage Couture')
                }
                onEnquire={openConcierge}
              />

              {/* 3. Entry to Fragrance World + Curate a Gift Set Module */}
              <BoutiqueLightingShowcase
                products={STORE_PRODUCTS}
                allProducts={ALL_PRODUCTS.filter((p) => p.department !== 'Residences')}
                extraFragrances={fragranceModuleProducts}
                currency={currency}
                onSelectProduct={handleSelectProduct}
                onAddToBag={addToBag}
                onAddItemsToBag={addItemsToBag}
                onEnquire={openConcierge}
              />
            </Suspense>

            {/* 4. Shop by Brand (deduplicated logo strip) */}
            <BrandLogoCarousel
              onSelectBrand={handleLogoSelect}
              onViewAll={() => navigate('brands')}
            />

            {/* 5. Residences & Hotels (Country & City alternating 10s landing module) */}
            <Suspense fallback={<RouteLoadingFallback />}>
              <ResidencesHotelsSection
                currency={currency}
                wishlistIds={wishlistIds}
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onNavigate={navigate}
                onEnquire={openConcierge}
              />
            </Suspense>

            {/* 6. The DÉBONNAIRE Gazette (newspaper front page preview with signup gate) */}
            <JournalTeaserSection
              isSubscribed={Boolean(journalReader)}
              onOpenSignup={handleOpenJournalSignup}
              onSelectArticle={handleSelectJournalArticle}
              onNavigate={navigate}
            />

            {/* 7. DÉBONNAIRE Privé (restrained membership concept CTA) */}
            <PriveTeaserSection onNavigate={navigate} onEnquire={openConcierge} />

            {/* 8. Customer Confidence */}
            <CustomerConfidenceSection />
          </>
        )}

        {route === 'apparel' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <div className="max-w-[1360px] mx-auto px-6 md:px-10 pt-8 pb-2 flex flex-wrap items-center gap-2 border-b border-[#ece5d9]">
              {[
                { id: 'all', label: 'All Apparel' },
                { id: 'shirts', label: 'Business Casual Shirts' },
                { id: 'african', label: 'African Heritage Couture' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateParams({ tab: t.id === 'all' ? undefined : t.id })}
                  className={`px-4 py-2 text-[11px] font-medium tracking-[0.12em] uppercase border-b-2 transition-colors cursor-pointer ${
                    apparelTab === t.id
                      ? 'border-[#4d1128] text-[#4d1128]'
                      : 'border-transparent text-[#5c4f4c] hover:text-[#231117]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {apparelTab === 'all' && (
              <DepartmentModule
                id="apparel"
                title="Apparel & Tailoring"
                description="Ceremonial tailoring, bridal couture, and British Jermyn Street 2-ply 80s non-iron shirting curated for boardroom and black-tie schedules."
                linkLabel="Browse business casual shirts"
                onLinkClick={() => updateParams({ tab: 'shirts' })}
                secondaryLinkLabel="Collar & fit size guide"
                onSecondaryLinkClick={() =>
                  openSizingGuide('tailoring', 'Hawes & Curtis Business Casual Shirts')
                }
                heroImage={APPAREL_INTRO_SLIDES[0].image}
                heroImageFit="cover"
                heroObjectPosition="center 10%"
                carouselSlides={APPAREL_INTRO_SLIDES}
                products={HAWES_CURTIS_SHIRTS.slice(0, 4)}
                currency={currency}
                wishlistIds={wishlistIds}
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onEnquire={openConcierge}
              />
            )}

            {(apparelTab === 'all' || apparelTab === 'shirts') && (
              <ApparelShirtsSection
                currency={currency}
                wishlistIds={wishlistIds}
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onAddToBag={addToBag}
                onAddItemsToBag={addItemsToBag}
                onOpenSizingGuide={() =>
                  openSizingGuide('tailoring', 'Hawes & Curtis Business Casual Shirts')
                }
                onEnquire={openConcierge}
              />
            )}

            {(apparelTab === 'all' || apparelTab === 'african') && (
              <AfricanApparelSection
                products={africanApparelModuleProducts}
                currency={currency}
                wishlistIds={wishlistIds}
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onOpenSizingGuide={() =>
                  openSizingGuide('tailoring', 'African Apparel & Heritage Couture')
                }
                onEnquire={openConcierge}
              />
            )}
          </Suspense>
        )}

        {route === 'accessories' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <AccessoriesSection
              products={accessoriesAllProducts}
              currency={currency}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onSelectProduct={handleSelectProduct}
              onOpenSizingGuide={() => openSizingGuide('footwear', 'Tailored Footwear')}
              onEnquire={openConcierge}
            />
          </Suspense>
        )}

        {route === 'fragrances' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <div className="max-w-[1360px] mx-auto px-6 md:px-10 pt-8 pb-2 flex flex-wrap items-center gap-2 border-b border-[#ece5d9]">
              {[
                { id: 'catalog', label: `All ${IMPORTED_FRAGRANCES.length} Fragrances` },
                { id: 'curator', label: 'Fragrance World & Gift Curator' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateParams({ tab: t.id === 'catalog' ? undefined : t.id })}
                  className={`px-4 py-2 text-[11px] font-medium tracking-[0.12em] uppercase border-b-2 transition-colors cursor-pointer ${
                    fragranceTab === t.id
                      ? 'border-[#4d1128] text-[#4d1128]'
                      : 'border-transparent text-[#5c4f4c] hover:text-[#231117]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {fragranceTab === 'curator' ? (
              <BoutiqueLightingShowcase
                products={STORE_PRODUCTS}
                allProducts={ALL_PRODUCTS.filter((p) => p.department !== 'Residences')}
                extraFragrances={fragranceModuleProducts}
                currency={currency}
                onSelectProduct={handleSelectProduct}
                onAddToBag={addToBag}
                onAddItemsToBag={addItemsToBag}
                onEnquire={openConcierge}
              />
            ) : (
              <FragranceCatalogDirectory
                products={IMPORTED_FRAGRANCES}
                currency={currency}
                wishlistIds={wishlistIds}
                activeBrand={catalogBrand}
                initialQuery={catalogQuery}
                initialAudience={catalogAudience}
                onActiveBrandChange={(brand) =>
                  updateParams({ brand: brand === 'All' ? undefined : brand })
                }
                onToggleWishlist={toggleWishlist}
                onSelectProduct={handleSelectProduct}
                onAddToBag={addToBag}
                onEnquire={openConcierge}
              />
            )}
          </Suspense>
        )}

        {route === 'residences' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <ResidencesDirectorySection
              currency={currency}
              wishlistIds={wishlistIds}
              onToggleWishlist={toggleWishlist}
              onSelectProduct={handleSelectProduct}
              onEnquire={(subject) => {
                const matched = ALL_RESIDENCE_PRODUCTS.find((p) =>
                  subject.toLowerCase().includes(p.name.toLowerCase())
                );
                if (matched) {
                  setStayProperty(matched);
                } else {
                  openConcierge(subject);
                }
              }}
            />
          </Suspense>
        )}

        {route === 'brands' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <BrandsView onSelectBrand={handleLogoSelect} onEnquire={openConcierge} />
          </Suspense>
        )}

        {route === 'journal' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <NewspaperJournalSection
              subscriber={journalReader}
              onOpenSignup={handleOpenJournalSignup}
              onSignOutReader={handleSignOutJournal}
              onSelectArticle={handleSelectJournalArticle}
              onEnquire={openConcierge}
            />
          </Suspense>
        )}

        {route === 'membership' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <MembershipCardSection onEnquire={openConcierge} />
          </Suspense>
        )}

        {route === 'account' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <AccountView
              currency={currency}
              orders={orders}
              enquiries={enquiries}
              wishlistedProducts={wishlistedProducts}
              recentlyViewedProducts={recentlyViewedProducts}
              onSelectProduct={handleSelectProduct}
              onRemoveWishlist={toggleWishlist}
              onNavigate={navigate}
            />
          </Suspense>
        )}

        {(route === 'gifts' || route === 'gifts-collections') && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <GiftCollectionsView
              mode={route === 'gifts' ? 'hub' : 'collections'}
              initialFilter={params.filter}
              catalogue={ALL_PRODUCTS}
              currency={currency}
              onSelectProduct={handleSelectProduct}
              onNavigate={navigate}
              onStartBuilder={startGiftBuilder}
            />
          </Suspense>
        )}

        {route === 'gifts-build' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <GiftBuilderView
              catalogue={ALL_PRODUCTS}
              currency={currency}
              initialRecipient={builderPreset.recipient}
              initialOccasion={builderPreset.occasion}
              initialBudgetUgx={builderPreset.budgetUgx}
              onCurrencyChange={setCurrency}
              onOpenHamper={openHamperEditor}
              onAddProposalToBag={(proposal) => addProposalToBag(proposal)}
              onNavigate={navigate}
            />
          </Suspense>
        )}

        {route === 'gifts-hamper' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <HamperEditorView
              hamper={
                activeHamper && activeHamper.id === params.hamperId
                  ? activeHamper
                  : loadHampers().find((h) => h.id === params.hamperId) || activeHamper
              }
              catalogue={ALL_PRODUCTS}
              currency={currency}
              onAddHamperToBag={(hamper) => addHamperToBag(hamper)}
              onNavigate={navigate}
            />
          </Suspense>
        )}

        {route === 'gifts-shared' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <SharedHamperView
              shareToken={params.shareToken || ''}
              catalogue={ALL_PRODUCTS}
              currency={currency}
              onAddProductsToBag={addItemsToBag}
              onNavigate={navigate}
            />
          </Suspense>
        )}

        {(route === 'account-gift-reminders' || route === 'account-saved-gifts') && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <GiftRemindersView
              initialTab={route === 'account-saved-gifts' ? 'saved' : 'reminders'}
              catalogue={ALL_PRODUCTS}
              currency={currency}
              onOpenHamper={openHamperEditor}
              onReorderProducts={addItemsToBag}
              onStartBuilder={startGiftBuilder}
              onNavigate={navigate}
            />
          </Suspense>
        )}

        {route === 'admin-gifting' && (
          <Suspense fallback={<RouteLoadingFallback />}>
            <GiftAdminView currency={currency} orders={orders} />
          </Suspense>
        )}

        {/* Restrained Newsletter Strip */}
        <section className="bg-[#f4efe6] border-t border-[#e5ddd0] py-12">
          <div className="max-w-[1360px] mx-auto px-6 md:px-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                DÉBONNAIRE List
              </p>
              <h2 className="mt-1 text-[clamp(1.4rem,2.2vw,1.9rem)] font-medium text-[#4d1128]">
                A note from DÉBONNAIRE
              </h2>
              <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">
                Receive collection news, private releases, and journal dispatches.
              </p>
            </div>

            {newsletterJoined ? (
              <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#4d1128]">
                <Check className="w-4 h-4" strokeWidth={1.75} />
                <span>Thank you for joining the DÉBONNAIRE list.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="w-full max-w-[480px] space-y-2.5">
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
                    className="px-6 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.12em] uppercase whitespace-nowrap cursor-pointer"
                  >
                    Subscribe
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
      </main>

      {/* Restructured Luxury Footer */}
      <footer className="bg-[#3d0d1f] text-[#f2eae4]">
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <p className="text-[19px] font-semibold tracking-[0.24em] text-[#fbf9f5]">
              DÉBONNAIRE
            </p>
            <p className="mt-3 text-[12px] font-light leading-relaxed text-[#e6d7d1]/80 max-w-[34ch]">
              Enduring tailoring, authentic fine fragrances, refined leather accessories, and calm regional residences across East and Southern Africa.
            </p>
            <p className="mt-4 text-[11px] tracking-[0.12em] uppercase text-[#dac59b]">
              Kampala · Kigali · Nairobi · Cape Town
            </p>
          </div>

          <div>
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb] mb-4">
              Shop
            </p>
            <ul className="space-y-2 text-[12px] font-light text-[#e6d7d1]/85">
              <li>
                <button type="button" onClick={() => navigateFooter('apparel')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Apparel &amp; Tailoring
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('accessories')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Accessories
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('fragrances')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Fragrances
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('brands')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Shop by Brand
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('gifts')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Smart Gifting &amp; Hampers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('residences')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Residences &amp; Stays
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb] mb-4">
              Customer Care
            </p>
            <ul className="space-y-2 text-[12px] font-light text-[#e6d7d1]/85">
              <li>
                <button type="button" onClick={() => openConcierge('Contact DÉBONNAIRE')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Contact Assistance
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openConcierge('Delivery Information')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Delivery Information
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openConcierge('Returns & Exchanges')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Returns &amp; Authenticity
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openSizingGuide('tailoring')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Size &amp; Fit Guide
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('account')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Account &amp; Orders
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#e8d9bb] mb-4">
              Maison
            </p>
            <ul className="space-y-2 text-[12px] font-light text-[#e6d7d1]/85">
              <li>
                <button type="button" onClick={() => navigateFooter('journal')} className="hover:text-[#fbf9f5] cursor-pointer">
                  The Journal
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('membership')} className="hover:text-[#fbf9f5] cursor-pointer">
                  DÉBONNAIRE Privé
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openConcierge('Privacy & Terms Request')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Privacy &amp; Terms
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('account-gift-reminders')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Gift Reminders
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigateFooter('admin-gifting')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Gifting Console
                </button>
              </li>
              <li>
                <button type="button" onClick={() => openConcierge('Hospitality Partnership')} className="hover:text-[#fbf9f5] cursor-pointer">
                  Partner Enquiries
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#f2eae4]/15">
          <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] font-light text-[#e6d7d1]/75">
            <p>© 2026 DÉBONNAIRE. All rights reserved.</p>
            <p>Display currency: {currency}. Order settlement verified prior to dispatch.</p>
          </div>
        </div>
      </footer>

      {/* Quiet Bottom-Right Ambient Audio Toggle */}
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
        relatedProducts={relatedForSelected}
        recentlyViewedProducts={recentlyViewedProducts.filter(
          (p) => p.id !== selectedProduct?.id
        )}
        onSelectProduct={handleSelectProduct}
        onToggleWishlist={toggleWishlist}
        onAddToBag={addToBag}
        onEnquire={openConcierge}
        onRequestStay={(prop) => setStayProperty(prop)}
        onOpenSizingGuide={(tab, productName) => openSizingGuide(tab, productName)}
        onClose={handleCloseProduct}
      />

      <HospitalityEnquiryModal
        property={stayProperty}
        onClose={() => setStayProperty(null)}
        onSubmitted={(enq) => setEnquiries((prev) => [enq, ...prev])}
      />

      <ShoppingBagDrawer
        open={bagOpen}
        items={bagItems}
        currency={currency}
        onUpdateQty={updateBagQty}
        onRemove={removeFromBag}
        onClear={() => setBagItems([])}
        onOrderCreated={(order) => setOrders((prev) => [order, ...prev])}
        onClose={() => setBagOpen(false)}
      />

      <WishlistDrawer
        open={wishlistOpen}
        products={wishlistedProducts}
        currency={currency}
        onSelect={handleSelectProduct}
        onRemove={toggleWishlist}
        onClose={() => setWishlistOpen(false)}
      />

      <SearchOverlay
        open={searchOpen}
        products={ALL_PRODUCTS}
        currency={currency}
        onSelect={handleSelectProduct}
        onClose={() => setSearchOpen(false)}
      />

      <JournalModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />

      <JournalSignupModal
        open={journalSignupOpen}
        articleTitle={pendingArticle?.title}
        onClose={() => setJournalSignupOpen(false)}
        onSignedUp={handleJournalSignedUp}
      />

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
        onEnquirySaved={(enq) => setEnquiries((prev) => [enq, ...prev])}
        onClose={() => setConciergeOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <DebonnaireApp />
    </ErrorBoundary>
  );
}
