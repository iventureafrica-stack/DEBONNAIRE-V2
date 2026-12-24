import { ArrowRight, ArrowUpRight, Gift, Lock, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import {
  JOURNAL_ARTICLES,
  type CurrencyCode,
  type JournalArticle,
  type StoreProduct,
} from '../data/storeData';
import { RESIDENCE_MARKETS } from '../data/residencesDirectory';
import { ASSETS } from '../data/brandFilmData';
import type { AppRoute } from '../lib/router';
import { AssetImage } from './AssetImage';
import { ProductCard } from './ProductCard';

interface DepartmentCardsProps {
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
}

const DEPARTMENTS: Array<{
  title: string;
  subtitle: string;
  route: AppRoute;
  image: string;
  objectPosition?: string;
}> = [
  {
    title: 'Apparel',
    subtitle: 'Tailoring, shirting & African couture',
    route: 'apparel',
    image: '/assets/aistudio/Elegant_studio_wedding_portrait_8b69aeb6.png',
    objectPosition: 'center 10%',
  },
  {
    title: 'Accessories',
    subtitle: 'Shoes, cabin bags & fine leather',
    route: 'accessories',
    image: '/assets/aistudio/imgi_56_11676_men_corey_mid-brown_0001_ecomm_v3_5d209c06.jpg',
    objectPosition: 'center center',
  },
  {
    title: 'Fragrances',
    subtitle: '568 releases across 19 houses',
    route: 'fragrances',
    image: '/assets/aistudio/imgi_17_2026-Evergreen-Content-Update-PLP-Category-View-All-Fragrances-Basic-Card-Desktop-1822x2900px-01_2a0a5e8c.jpg',
    objectPosition: 'center center',
  },
  {
    title: 'Residences',
    subtitle: 'Curated stays across 5 cities',
    route: 'residences',
    image: '/assets/aistudio/imgi_169_507x312xc_0677ae66.jpg',
    objectPosition: 'center center',
  },
];

export function ShopByDepartmentSection({ onNavigate }: DepartmentCardsProps) {
  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
        <div>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
            Departments
          </p>
          <h2 className="mt-1.5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.015em] text-[#4d1128]">
            Shop by Department
          </h2>
        </div>
        <p className="text-[12.5px] font-light text-[#5c4f4c] max-w-[38ch]">
          Enter each curated house cleanly — apparel, leather accessories, authentic fragrances, and regional stays.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {DEPARTMENTS.map((dept) => (
          <button
            key={dept.title}
            type="button"
            onClick={() => onNavigate(dept.route)}
            className="group text-left flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d1128] cursor-pointer"
          >
            <div className="relative w-full aspect-[4/5] overflow-hidden bg-[#f2ece2]">
              <AssetImage
                src={dept.image}
                alt={dept.title}
                loading="lazy"
                objectPosition={dept.objectPosition}
                className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#190d11]/75 via-[#190d11]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-2 text-[#fbf9f5]">
                <div>
                  <h3 className="text-[15px] sm:text-[17px] font-medium tracking-[0.04em]">
                    {dept.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-light text-[#f4ede4]/85">
                    {dept.subtitle}
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 shrink-0 text-[#e8d9bb] transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.6}
                />
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

interface CuratedCollectionSectionProps {
  products: StoreProduct[];
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CuratedCollectionSection({
  products,
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onEnquire,
  onNavigate,
}: CuratedCollectionSectionProps) {
  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20 border-t border-[#ece5d9] content-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
            Curated Edit
          </p>
          <h2 className="mt-1.5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.015em] text-[#4d1128]">
            Selected Highlights
          </h2>
          <p className="mt-1 text-[12.5px] font-light text-[#4f4143]">
            Signature tailoring, leather craft, and rare fragrances ready to inspect.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('fragrances')}
          className="text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] self-start sm:self-end cursor-pointer"
        >
          Browse full fragrance catalog
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {products.slice(0, 4).map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            currency={currency}
            isWishlisted={wishlistIds.includes(product.id)}
            onToggleWishlist={onToggleWishlist}
            onSelect={onSelectProduct}
            onEnquire={onEnquire}
          />
        ))}
      </div>
    </section>
  );
}

interface HospitalityTeaserProps {
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
}

export function HospitalityTeaserSection({ onNavigate }: HospitalityTeaserProps) {
  const featured = RESIDENCE_MARKETS.slice(0, 4).map((market) => ({
    marketId: market.id,
    city: market.cityLabel,
    heading: market.heading,
    property: market.properties[0],
  }));

  return (
    <section className="bg-[#f6f2ea] border-y border-[#e5ddd0] py-14 md:py-20 content-auto">
      <div className="max-w-[1360px] mx-auto px-6 md:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
              Hospitality
            </p>
            <h2 className="mt-1.5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-medium tracking-[-0.015em] text-[#4d1128]">
              Discover Exceptional Stays
            </h2>
            <p className="mt-1 text-[12.5px] font-light text-[#4f4143] max-w-[56ch]">
              Hand-picked hotels and serviced residences across Uganda, Kenya, Rwanda, and South Africa. Stay enquiries are handled separately from retail orders.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('residences')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 self-start sm:self-end cursor-pointer"
          >
            <span>Explore Stays</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map(({ marketId, city, property }) => (
            <button
              key={`${marketId}-${property.id}`}
              type="button"
              onClick={() => onNavigate('residences', { market: marketId })}
              className="group text-left bg-[#fbf9f5] border border-[#e5ddd0] hover:border-[#4d1128] transition-colors flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#241f1e]">
                <AssetImage
                  src={property.image}
                  alt={property.name}
                  loading="lazy"
                  className="w-full h-full transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <p className="text-[10px] font-medium tracking-[0.16em] uppercase text-[#756764]">
                  {city} · {property.location}
                </p>
                <h3 className="mt-1 text-[14px] font-medium text-[#231117] group-hover:text-[#4d1128] transition-colors">
                  {property.name}
                </h3>
                <p className="mt-1 text-[11.5px] font-light text-[#5c4f4c]">
                  {property.model}
                </p>
                <span className="mt-auto pt-3 text-[11px] font-medium text-[#4d1128]">
                  Request stay availability
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

interface JournalTeaserProps {
  isSubscribed?: boolean;
  onOpenSignup?: (article?: JournalArticle) => void;
  onSelectArticle: (article: JournalArticle) => void;
  onNavigate: (route: AppRoute) => void;
}

export function JournalTeaserSection({
  isSubscribed = false,
  onOpenSignup,
  onSelectArticle,
  onNavigate,
}: JournalTeaserProps) {
  const lead = JOURNAL_ARTICLES[0];
  const side = JOURNAL_ARTICLES.slice(1, 3);

  const handleArticleClick = (article: JournalArticle) => {
    if (!isSubscribed && onOpenSignup) {
      onOpenSignup(article);
      return;
    }
    onSelectArticle(article);
  };

  return (
    <section className="bg-[#f6f1e7] border-y border-[#d6cab7] py-14 md:py-20 content-auto">
      <div className="max-w-[1360px] mx-auto px-6 md:px-10">
        {/* Broadsheet Masthead */}
        <div className="border-t-[3px] border-[#231117] pt-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#5c4f4c] pb-2 border-b border-[#c9bda8]">
            <span>Vol. IV · No. 13</span>
            <span className="hidden sm:inline">Kampala · Kigali · Nairobi · Cape Town</span>
            <span>December 2026</span>
          </div>

          <div className="py-5 text-center">
            <p className="text-[9.5px] tracking-[0.26em] uppercase text-[#756764]">
              Subscribers-Only Broadsheet Newspaper
            </p>
            <h2 className="mt-1 font-serif text-[clamp(2.1rem,4.4vw,3.6rem)] font-medium leading-[0.98] tracking-[0.02em] text-[#231117]">
              The D&Eacute;BONNAIRE Gazette
            </h2>
          </div>

          <div className="border-t border-b-[2px] border-[#231117] py-1.5 flex flex-wrap items-center justify-between gap-3 text-[9.5px] tracking-[0.16em] uppercase text-[#4f4143]">
            <span>{isSubscribed ? 'Full Edition Unlocked' : 'Sign Up Required to Read'}</span>
            <button
              type="button"
              onClick={() => (isSubscribed ? onNavigate('journal') : onOpenSignup?.())}
              className="font-semibold text-[#4d1128] underline underline-offset-4 hover:text-[#231117] cursor-pointer"
            >
              {isSubscribed ? 'Open Full Newspaper' : 'Sign Up for Access'}
            </button>
          </div>
        </div>

        {/* Front Page Broadsheet Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 pt-7">
          <article className="lg:col-span-7 lg:pr-8 lg:border-r lg:border-[#cfc3ae] pb-7 lg:pb-0 border-b lg:border-b-0 border-[#cfc3ae]">
            <button
              type="button"
              onClick={() => handleArticleClick(lead)}
              className="group block w-full text-left cursor-pointer"
            >
              <div className="flex items-center justify-between text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#4d1128] mb-2">
                <span>{lead.category}</span>
                <span className="inline-flex items-center gap-1 text-[#756764]">
                  {!isSubscribed && <Lock className="w-3 h-3" strokeWidth={1.6} />}
                  {lead.readTime}
                </span>
              </div>
              <h3 className="font-serif text-[clamp(1.65rem,2.6vw,2.35rem)] font-medium leading-[1.08] text-[#231117] group-hover:text-[#4d1128] transition-colors">
                {lead.title}
              </h3>
              <p className="mt-2 text-[10px] tracking-[0.14em] uppercase text-[#756764]">
                {lead.location} — {lead.byline} · {lead.date}
              </p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
                <div className="sm:col-span-6 aspect-[4/3] overflow-hidden bg-[#e6dfd2] border border-[#d6cab7]">
                  <AssetImage
                    src={lead.image}
                    alt={lead.title}
                    loading="lazy"
                    objectPosition={lead.objectPosition || 'center 10%'}
                    className="w-full h-full grayscale-[16%] transition-all duration-500 group-hover:grayscale-0 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="sm:col-span-6">
                  <p className="text-[12.5px] font-light leading-[1.72] text-[#2f2326] first-letter:float-left first-letter:font-serif first-letter:text-[2.6rem] first-letter:leading-[0.85] first-letter:pr-2 first-letter:font-medium first-letter:text-[#4d1128]">
                    {lead.excerpt}
                  </p>
                  <span className="inline-flex items-center gap-1 mt-4 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#4d1128] underline underline-offset-4">
                    {isSubscribed ? 'Continue reading' : 'Sign up to read story'}
                    <ArrowUpRight className="w-3 h-3" strokeWidth={1.6} />
                  </span>
                </div>
              </div>
            </button>
          </article>

          <div className="lg:col-span-5 lg:pl-8 pt-7 lg:pt-0 divide-y divide-[#cfc3ae]">
            {side.map((article) => (
              <article key={article.id} className="py-5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => handleArticleClick(article)}
                  className="group w-full text-left flex gap-4 items-start cursor-pointer"
                >
                  <div className="w-24 sm:w-28 aspect-[4/3] shrink-0 overflow-hidden bg-[#e6dfd2] border border-[#d6cab7]">
                    <AssetImage
                      src={article.image}
                      alt={article.title}
                      loading="lazy"
                      objectPosition={article.objectPosition || 'center 10%'}
                      className="w-full h-full grayscale-[18%] group-hover:grayscale-0 transition-all duration-500"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[9.5px] font-medium tracking-[0.16em] uppercase text-[#4d1128] flex items-center gap-1.5">
                      <span>{article.category}</span>
                      {!isSubscribed && <Lock className="w-2.5 h-2.5" strokeWidth={1.7} />}
                    </p>
                    <h3 className="mt-1 font-serif text-[17px] font-medium leading-snug text-[#231117] group-hover:text-[#4d1128] transition-colors">
                      {article.title}
                    </h3>
                    <p className="mt-1 text-[11.5px] font-light text-[#5c4f4c] line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

interface PriveTeaserProps {
  onNavigate: (route: AppRoute) => void;
  onEnquire: (subject: string) => void;
}

export function PriveTeaserSection({ onNavigate, onEnquire }: PriveTeaserProps) {
  return (
    <section className="bg-[#3d0d1f] text-[#fbf9f5] py-14 md:py-16 content-auto">
      <div className="max-w-[1360px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#dac59b]">
            Membership Concept
          </p>
          <h2 className="text-[clamp(1.65rem,2.8vw,2.35rem)] font-medium tracking-[-0.015em]">
            DÉBONNAIRE Privé
          </h2>
          <p className="text-[13px] font-light leading-relaxed text-[#f2eae4]/85 max-w-[58ch]">
            Our upcoming Reserve membership brings together private styling invitations, early access to rare releases, and regional hospitality introductions. Register interest to be contacted when enrolment opens.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('membership')}
              className="px-6 py-2.5 bg-[#fbf9f5] hover:bg-[#efe9de] text-[#231117] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
            >
              Preview Tiers
            </button>
            <button
              type="button"
              onClick={() => onEnquire('DÉBONNAIRE Privé Invitation Request')}
              className="px-6 py-2.5 border border-[#e8d9bb]/50 hover:border-[#e8d9bb] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
            >
              Request Invitation
            </button>
          </div>
        </div>
        <div className="lg:col-span-5 flex justify-center lg:justify-end">
          <AssetImage
            src={ASSETS.reserveCard}
            alt="DÉBONNAIRE Privé card preview"
            loading="lazy"
            fit="contain"
            className="w-full max-w-[340px] h-auto rounded-xl drop-shadow-[0_24px_48px_rgba(0,0,0,0.45)]"
          />
        </div>
      </div>
    </section>
  );
}

export function CustomerConfidenceSection() {
  const items = [
    {
      icon: ShieldCheck,
      title: 'Authentic Sourcing',
      detail: 'Curated from official houses and verified regional partners.',
    },
    {
      icon: Truck,
      title: 'East Africa Delivery',
      detail: 'Coordinated dispatch across Kampala, Kigali, Nairobi, and beyond.',
    },
    {
      icon: Smartphone,
      title: 'Flexible Order Settlement',
      detail: 'Mobile Money, bank transfer, or invoice verification before dispatch.',
    },
    {
      icon: Gift,
      title: 'Gifting & Assistance',
      detail: 'Complimentary gift wrapping and direct client assistance.',
    },
  ];

  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-12 md:py-14 border-t border-[#ece5d9]">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-3">
              <Icon className="w-5 h-5 text-[#4d1128] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3 className="text-[12.5px] font-semibold text-[#231117] tracking-[0.02em]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[12px] font-light leading-relaxed text-[#5c4f4c]">
                  {item.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
