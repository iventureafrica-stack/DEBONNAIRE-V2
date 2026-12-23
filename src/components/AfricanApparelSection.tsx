import type { CurrencyCode, StoreProduct } from '../data/storeData';
import { DepartmentModule } from './DepartmentModule';

interface AfricanApparelSectionProps {
  products: StoreProduct[];
  currency: CurrencyCode;
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onSelectProduct: (product: StoreProduct) => void;
  onOpenSizingGuide: () => void;
  onEnquire: (subject: string) => void;
}

const AFRICAN_APPAREL_SLIDES = [
  {
    image: '/assets/aistudio/Traditional_couple_by_sunlit_hills_f1693752.png',
    label: 'Traditional Couple · Sunlit Hills Edit',
    objectPosition: '76% 12%',
  },
  {
    image: '/assets/aistudio/Elegant_Courtyard_Portrait_in_White_Robes-1_a50fa4cb.png',
    label: 'Ivory Ceremonial Drape & Staff',
    objectPosition: 'center 10%',
  },
  {
    image: '/assets/aistudio/Elegant_Courtyard_Gown_Portrait-1_2f2a72f6.png',
    label: 'Noir & Silver Umushanana',
    objectPosition: 'center 10%',
  },
  {
    image: '/assets/aistudio/Elegant_Courtyard_Portrait_in_Rose_Drapes-2_96e2de3e.png',
    label: 'Rose Silk & Lace Umushanana',
    objectPosition: 'center 10%',
  },
  {
    image: '/assets/aistudio/Regal_Traditional_Portrait_with_Staff_171fef21.png',
    label: 'Regal White Robe · Studio Edit',
    objectPosition: 'center 10%',
  },
  {
    image: '/assets/aistudio/Sharevv_5c8a1bf3.webp',
    label: 'Royal Cobalt & Rose-Gold Umushanana',
    objectPosition: 'center 18%',
  },
  {
    image: '/assets/aistudio/Embroidered_Umukenyero_Umushanana_Imvutano_full_set_with_Top_and_Jewelry_f548f1d6.webp',
    label: 'Crimson Botanical Umushanana',
    objectPosition: 'center 18%',
  },
];

export function AfricanApparelSection({
  products,
  currency,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onOpenSizingGuide,
  onEnquire,
}: AfricanApparelSectionProps) {
  return (
    <DepartmentModule
      id="african-apparel"
      title="African Apparel"
      description="Bespoke African couture and ceremonial tailoring celebrating hand-woven craft, cultural presence, and modern silhouettes tailored individually to you."
      linkLabel="Commission an ensemble"
      onLinkClick={() => onEnquire('African Apparel & Heritage Couture Commission')}
      secondaryLinkLabel="Tailoring measurements"
      onSecondaryLinkClick={onOpenSizingGuide}
      heroImage={AFRICAN_APPAREL_SLIDES[0].image}
      heroImageFit="cover"
      heroObjectPosition="center 10%"
      carouselSlides={AFRICAN_APPAREL_SLIDES}
      extraRowKicker="New Studio Editions"
      extraRowTitle="Draped Atelier Studies"
      extraRowDescription="Hand-sequined cobalt tulle and ruby-studded crimson botanical lace draped on atelier forms — open either piece to inspect the matching folded textile and macro embroidery studies."
      products={products}
      currency={currency}
      wishlistIds={wishlistIds}
      onToggleWishlist={onToggleWishlist}
      onSelectProduct={onSelectProduct}
      onEnquire={onEnquire}
    />
  );
}
