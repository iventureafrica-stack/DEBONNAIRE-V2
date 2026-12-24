export interface ShowcaseAsset {
  id: string;
  src: string;
  label: string;
  detail: string;
  fit: 'cover' | 'contain';
  objectPosition?: string;
}

export interface ShowcaseSlide {
  id: string;
  index: string;
  navLabel: string;
  chapterLabel: string;
  headline: string;
  description: string;
  materialNote: string;
  ctaLabel: string;
  href: string;
  layout: 'portraits' | 'objects' | 'architecture' | 'card' | 'banner' | 'curtain-banner';
  backdropClass: string;
  glowClass: string;
  assets: ShowcaseAsset[];
}

export const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'lounge',
    index: '00',
    navLabel: 'Lounge',
    chapterLabel: 'Maison DÉBONNAIRE · East Africa',
    headline: 'Luxury, Closer Than Ever',
    description:
      'Tailored apparel, rare fragrance, heritage couture, fine leather, and serene regional residences — curated under one roof.',
    materialNote: 'Kampala · Kigali · Bujumbura · Nairobi · South Sudan',
    ctaLabel: 'Explore Collections',
    href: '#/apparel',
    layout: 'curtain-banner',
    backdropClass: 'bg-[#08171a]',
    glowClass: 'bg-[#c8ae7d]/18',
    assets: [
      {
        id: 'lounge-teal-banner',
        src: '/assets/aistudio/D_BONNAIRE_reading_in_the_teal_lounge_8e5e08b2.png',
        label: 'The Teal Lounge',
        detail: 'Maison DÉBONNAIRE flagship experience',
        fit: 'cover',
        objectPosition: '58% 22%',
      },
    ],
  },
  {
    id: 'apparel',
    index: '01',
    navLabel: 'Apparel',
    chapterLabel: 'Chapter 01 · Apparel & Tailoring',
    headline: 'Sharp Lines, Enduring Poise',
    description:
      'From black-tie shawl lapels and sculpted ivory silk to British Jermyn Street two-ply non-iron shirting tailored for boardroom and evening schedules.',
    materialNote: 'Black-tie wool · Ivory silk · 2-ply 80s cotton',
    ctaLabel: 'Explore Apparel',
    href: '#/apparel',
    layout: 'portraits',
    backdropClass: 'bg-[radial-gradient(ellipse_at_72%_44%,#463d3a_0%,#241d1b_48%,#140f0e_100%)]',
    glowClass: 'bg-[#e8d9bb]/18',
    assets: [
      {
        id: 'apparel-couple',
        src: '/assets/aistudio/Elegant_studio_wedding_portrait_8b69aeb6.png',
        label: 'Bride & Groom · Black-Tie Edit',
        detail: 'Shawl-lapel tuxedo & ivory silk gown',
        fit: 'cover',
        objectPosition: 'center 8%',
      },
      {
        id: 'apparel-groom',
        src: '/assets/aistudio/Groom_portrait_with_aligned_white_cuffs_70efb43a.png',
        label: 'Black-Tie Tuxedo & Cuffs',
        detail: 'Shawl-lapel eveningwear',
        fit: 'cover',
        objectPosition: 'center 10%',
      },
      {
        id: 'apparel-bride',
        src: '/assets/aistudio/Joyful_Bridal_Bouquet_Portrait_e0199af5.png',
        label: 'Ivory Silk Gown',
        detail: 'Bridal & formal couture',
        fit: 'cover',
        objectPosition: 'center 10%',
      },
    ],
  },
  {
    id: 'fragrance',
    index: '02',
    navLabel: 'Fragrance',
    chapterLabel: 'Chapter 02 · Fine Fragrance',
    headline: 'Bottled Presence Across Seasons',
    description:
      'Rare extraits and iconic releases across Creed, Dior, and seventeen additional authentic houses — curated for sunlit mornings and velvet evenings.',
    materialNote: 'Creed · Christian Dior · Le Labo · 568 verified releases',
    ctaLabel: 'Explore Fragrance',
    href: '#/fragrances',
    layout: 'objects',
    backdropClass: 'bg-[radial-gradient(ellipse_at_70%_42%,#453726_0%,#231b13_48%,#120d09_100%)]',
    glowClass: 'bg-[#dac59b]/22',
    assets: [
      {
        id: 'frag-millesime',
        src: '/assets/aistudio/073_Millesime_Imperial_fbc42f5a.webp',
        label: 'Millésime Impérial',
        detail: 'Creed · Golden Marine Citrus',
        fit: 'contain',
      },
      {
        id: 'frag-vetiver',
        src: '/assets/aistudio/076_Original_Vetiver_a43b74cb.webp',
        label: 'Original Vetiver',
        detail: 'Creed · Crisp Green Woods',
        fit: 'contain',
      },
      {
        id: 'frag-absolu',
        src: '/assets/aistudio/079_Absolu_Aventus_c09d0545.webp',
        label: 'Absolu Aventus',
        detail: 'Creed · Dark Spiced Bergamot',
        fit: 'contain',
      },
      {
        id: 'frag-sauvage-extrait',
        src: '/assets/aistudio/imgi_235_Sauvage_Extrait_Mood_Extrait_500x500_V1_70d4eae9.jpg',
        label: 'Sauvage Extrait',
        detail: 'Dior · Intense Woody Spice',
        fit: 'contain',
      },
      {
        id: 'frag-jadore',
        src: '/assets/aistudio/imgi_241_Y0998031_C099800246_E01_GHC_0d3130f2.jpg',
        label: "J'adore",
        detail: 'Dior · Luminous White Floral',
        fit: 'contain',
      },
      {
        id: 'frag-miss-dior',
        src: '/assets/aistudio/imgi_232_MissDior_EDP26_Mood_E000001556_500x500_1687a894.jpg',
        label: 'Miss Dior',
        detail: 'Dior · Velvety Rose EDP',
        fit: 'contain',
      },
      {
        id: 'frag-sauvage-elixir',
        src: '/assets/aistudio/imgi_51_Y0996460_C099700242_E01_GHC_c3087673.jpg',
        label: 'Sauvage Elixir',
        detail: 'Dior · Nocturnal Concentrated',
        fit: 'contain',
      },
      {
        id: 'frag-dior-homme',
        src: '/assets/aistudio/imgi_52_Y0997193_C099700664_E01_GHC_21ee7463.jpg',
        label: 'Dior Homme Parfum',
        detail: 'Dior · Amber Iris Reserve',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'accessories',
    index: '03',
    navLabel: 'Accessories',
    chapterLabel: 'Chapter 03 · Accessories',
    headline: 'Craft Grounded in Fine Leather',
    description:
      'Hand-burnished calfskin Oxfords, sleek side-zip boots, cabin luggage, and small leather goods shaped for poised daily movement.',
    materialNote: 'Burnished calfskin · Stacked leather soles · EU 40–46',
    ctaLabel: 'Explore Accessories',
    href: '#/accessories',
    layout: 'objects',
    backdropClass: 'bg-[radial-gradient(ellipse_at_72%_44%,#3f2e28_0%,#211714_48%,#120c0a_100%)]',
    glowClass: 'bg-[#d4b694]/18',
    assets: [
      {
        id: 'acc-corey-stride',
        src: '/assets/aistudio/imgi_56_11676_men_corey_mid-brown_0001_ecomm_v3_5d209c06.jpg',
        label: 'Corey Cap-Toe Oxford',
        detail: 'Mid-brown burnished calfskin',
        fit: 'contain',
      },
      {
        id: 'acc-black-oxford',
        src: '/assets/aistudio/cq5dam.web.600.600_96fe74a3.webp',
        label: 'Black Cap-Toe Oxford',
        detail: 'Formal closed-lacing pair',
        fit: 'contain',
      },
      {
        id: 'acc-chander-boot',
        src: '/assets/aistudio/imgi_13_product_14491876_chander_black_001-001-043_alt5_sq_gy_e7e752de.jpg',
        label: 'Chander Side-Zip Boot',
        detail: 'ALDO · Smooth black leather',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'african-apparel',
    index: '04',
    navLabel: 'African Apparel',
    chapterLabel: 'Chapter 04 · Heritage Couture',
    headline: 'Cultural Grace, Tailored Today',
    description:
      'Bespoke ceremonial drapery, hand-beaded lace gowns, and geometric woven trims celebrating East African artistry across modern silhouettes.',
    materialNote: 'Hand-woven sash · Beaded silk · Private fittings',
    ctaLabel: 'Explore African Apparel',
    href: '#/apparel?tab=african',
    layout: 'banner',
    backdropClass: 'bg-[#1a110e]',
    glowClass: 'bg-[#e3b8a2]/14',
    assets: [
      {
        id: 'af-sunlit-couple',
        src: '/assets/aistudio/Traditional_couple_by_sunlit_hills_f1693752.png',
        label: 'Sunlit Hills Couple Edit',
        detail: 'White ceremonial drape & rose silk Umushanana',
        fit: 'cover',
        objectPosition: '76% 18%',
      },
      {
        id: 'af-white-robe',
        src: '/assets/aistudio/Elegant_Courtyard_Portrait_in_White_Robes-1_a50fa4cb.png',
        label: 'Ivory Ceremonial Drape',
        detail: 'Geometric sash & staff',
        fit: 'cover',
        objectPosition: 'center 10%',
      },
      {
        id: 'af-rose-umushanana',
        src: '/assets/aistudio/Elegant_Courtyard_Portrait_in_Rose_Drapes-2_96e2de3e.png',
        label: 'Rose Silk Umushanana',
        detail: 'Beaded blush lace gown',
        fit: 'cover',
        objectPosition: 'center 10%',
      },
    ],
  },
  {
    id: 'residences',
    index: '05',
    navLabel: 'Residences',
    chapterLabel: 'Chapter 05 · Residences',
    headline: 'Calm Architectural Sanctuaries',
    description:
      'Private living salons, teak courtyard terraces, serene poolside suites, and timber-lined studies designed for unhurried regional stays.',
    materialNote: 'Warm oak joinery · Private courtyard · Concierge hosting',
    ctaLabel: 'Explore Residences',
    href: '#/residences',
    layout: 'architecture',
    backdropClass: 'bg-[radial-gradient(ellipse_at_70%_42%,#2c3b3d_0%,#182123_50%,#0e1314_100%)]',
    glowClass: 'bg-[#c5d6d2]/16',
    assets: [
      {
        id: 'res-pool',
        src: '/assets/aistudio/imgi_169_507x312xc_0677ae66.jpg',
        label: 'Evening Courtyard Pool',
        detail: 'Private timber deck & gym',
        fit: 'cover',
        objectPosition: 'center center',
      },
      {
        id: 'res-salon',
        src: '/assets/aistudio/imgi_19_1100xxs_f4aadfda.jpg',
        label: 'Grand Living Salon',
        detail: 'Oak shelving & open dining',
        fit: 'cover',
        objectPosition: 'center center',
      },
      {
        id: 'res-terrace',
        src: '/assets/aistudio/imgi_18_1100xxs_838bbb50.jpg',
        label: 'Teak Terrace Pavilion',
        detail: 'Indoor-outdoor lounge',
        fit: 'cover',
        objectPosition: 'center center',
      },
      {
        id: 'res-study',
        src: '/assets/aistudio/imgi_17_1100xxs_62e186d4.jpg',
        label: 'The Private Study',
        detail: 'Executive timber desk',
        fit: 'cover',
        objectPosition: 'center center',
      },
      {
        id: 'res-lounge',
        src: '/assets/aistudio/imgi_39_900xxsxm_7c91cb43.jpg',
        label: 'Louvered Shutter Lounge',
        detail: 'Quiet wing reading corner',
        fit: 'cover',
        objectPosition: 'center center',
      },
    ],
  },
  {
    id: 'membership',
    index: '06',
    navLabel: 'Membership',
    chapterLabel: 'Chapter 06 · Lifestyle Reserve',
    headline: 'One Card, Every Distinction',
    description:
      'Brushed-burgundy membership uniting tiered savings across departments, regional travel and health partner access, and reloadable gifting.',
    materialNote: 'Member tiers · Tourism & health · Gift card · Savings',
    ctaLabel: 'Explore Card Tiers',
    href: '#/membership',
    layout: 'card',
    backdropClass: 'bg-[radial-gradient(ellipse_at_74%_45%,#7e2141_0%,#4d1128_44%,#210610_100%)]',
    glowClass: 'bg-[#d9b87c]/22',
    assets: [
      {
        id: 'card-reserve',
        src: '/assets/aistudio/9a6b03b4-07c5-4ca4-b6c9-125f10b892ee_293589fe.png',
        label: 'Lifestyle Reserve Card',
        detail: 'Est. 2026 · Private Client Access',
        fit: 'contain',
      },
    ],
  },
];
