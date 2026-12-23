export interface BrandLogoItem {
  slug: string;
  name: string;
  src: string;
  /** Exact brand key in IMPORTED_BRANDS if this house appears in the fragrance directory */
  catalogBrand?: string;
}

export const BRAND_LOGOS: BrandLogoItem[] = [
  { slug: 'debonnaire', name: 'DÉBONNAIRE', src: '/assets/aistudio/logo_debonnaire.png' },
  { slug: 'dior', name: 'Dior', src: '/assets/aistudio/logo_dior.png' },
  { slug: 'ysl', name: 'Yves Saint Laurent', src: '/assets/aistudio/logo_ysl.png', catalogBrand: 'Yves Saint Laurent' },
  { slug: 'chanel', name: 'Chanel', src: '/assets/aistudio/logo_chanel.png' },
  { slug: 'cartier', name: 'Cartier', src: '/assets/aistudio/logo_cartier.png' },
  { slug: 'dolce-gabbana', name: 'Dolce & Gabbana', src: '/assets/aistudio/logo_dolce-gabbana.png' },
  { slug: 'stefano-ricci', name: 'Stefano Ricci', src: '/assets/aistudio/logo_stefano-ricci.png' },
  { slug: 'hawes-curtis', name: 'Hawes & Curtis', src: '/assets/aistudio/logo_hawes-curtis.png' },
  { slug: 'ralph-lauren', name: 'Ralph Lauren', src: '/assets/aistudio/logo_ralph-lauren.png' },
  { slug: 'zegna', name: 'Zegna', src: '/assets/aistudio/logo_zegna.png' },
  { slug: 'emporio-armani', name: 'Emporio Armani', src: '/assets/aistudio/logo_emporio-armani.png' },
  { slug: 'tommy-hilfiger', name: 'Tommy Hilfiger', src: '/assets/aistudio/logo_tommy-hilfiger.png' },
  { slug: 'versace', name: 'Versace', src: '/assets/aistudio/logo_versace.png' },
  { slug: 'salvatore-ferragamo', name: 'Salvatore Ferragamo', src: '/assets/aistudio/logo_salvatore-ferragamo.png' },
  { slug: 'hugo-boss', name: 'Hugo Boss', src: '/assets/aistudio/logo_hugo-boss.png' },
  { slug: 'calvin-klein', name: 'Calvin Klein', src: '/assets/aistudio/logo_calvin-klein.png' },
  { slug: 'dunhill', name: 'Dunhill', src: '/assets/aistudio/logo_dunhill.png' },
  { slug: 'carolina-herrera', name: 'Carolina Herrera', src: '/assets/aistudio/logo_carolina-herrera.png' },
  { slug: 'lancome', name: 'Lancôme', src: '/assets/aistudio/logo_lancome.png' },
  { slug: 'azzaro', name: 'Azzaro', src: '/assets/aistudio/logo_azzaro.png', catalogBrand: 'Azzaro' },
  { slug: 'aramis', name: 'Aramis', src: '/assets/aistudio/logo_aramis.png' },
  { slug: 'xerjoff', name: 'Xerjoff', src: '/assets/aistudio/logo_xerjoff.png', catalogBrand: 'Xerjoff' },
  { slug: 'le-labo', name: 'Le Labo', src: '/assets/aistudio/logonew_2f828e23.png', catalogBrand: 'Le Labo' },
  { slug: 'maison-crivelli', name: 'Maison Crivelli', src: '/assets/aistudio/logo_maison-crivelli.png', catalogBrand: 'Maison Crivelli' },
  { slug: 'nishane', name: 'Nishane', src: '/assets/aistudio/7f4be9_3d26affe822b404cb70de08d024a42b5_mv2-2048x516_9c4faf41.png', catalogBrand: 'Nishane' },
  { slug: 'frederic-malle', name: 'Frederic Malle', src: '/assets/aistudio/logo_frederic-malle.png', catalogBrand: 'Frederic Malle' },
  { slug: 'victorias-secret', name: "Victoria's Secret", src: '/assets/aistudio/logo_victorias-secret.png' },
];
