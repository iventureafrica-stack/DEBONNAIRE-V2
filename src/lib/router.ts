import { useEffect, useState, useCallback } from 'react';

export type AppRoute =
  | 'home'
  | 'apparel'
  | 'accessories'
  | 'fragrances'
  | 'residences'
  | 'brands'
  | 'journal'
  | 'membership'
  | 'account'
  | 'gifts'
  | 'gifts-build'
  | 'gifts-collections'
  | 'gifts-hamper'
  | 'gifts-shared'
  | 'account-gift-reminders'
  | 'account-saved-gifts'
  | 'admin-gifting';

export interface RouteState {
  route: AppRoute;
  params: Record<string, string>;
}

const VALID_ROUTES = new Set<AppRoute>([
  'home',
  'apparel',
  'accessories',
  'fragrances',
  'residences',
  'brands',
  'journal',
  'membership',
  'account',
  'gifts',
  'gifts-build',
  'gifts-collections',
  'gifts-hamper',
  'gifts-shared',
  'account-gift-reminders',
  'account-saved-gifts',
  'admin-gifting',
]);

export function parseHashRoute(hash = typeof window !== 'undefined' ? window.location.hash : ''): RouteState {
  const cleaned = hash.replace(/^#\/?/, '').trim();
  if (!cleaned) return { route: 'home', params: {} };

  const [rawPath, rawQuery = ''] = cleaned.split('?');
  const pathKey = rawPath.replace(/\/+$/, '').toLowerCase();
  const originalPath = rawPath.replace(/\/+$/, '');

  const params: Record<string, string> = {};
  if (rawQuery) {
    const sp = new URLSearchParams(rawQuery);
    sp.forEach((value, key) => {
      if (value) params[key] = value;
    });
  }

  let route: AppRoute = 'home';

  // Longest nested paths first
  if (pathKey.startsWith('gifts/shared/')) {
    route = 'gifts-shared';
    const token = originalPath.slice('gifts/shared/'.length);
    if (token) {
      try {
        params.shareToken = decodeURIComponent(token);
      } catch {
        params.shareToken = token;
      }
    }
  } else if (pathKey.startsWith('gifts/hamper/')) {
    route = 'gifts-hamper';
    const id = originalPath.slice('gifts/hamper/'.length);
    if (id) {
      try {
        params.hamperId = decodeURIComponent(id);
      } catch {
        params.hamperId = id;
      }
    }
  } else if (pathKey === 'gifts/build' || pathKey === 'gifts-build') {
    route = 'gifts-build';
  } else if (pathKey === 'gifts/collections' || pathKey === 'gifts-collections') {
    route = 'gifts-collections';
  } else if (pathKey === 'gifts') {
    route = 'gifts';
  } else if (pathKey === 'account/gift-reminders' || pathKey === 'account-gift-reminders') {
    route = 'account-gift-reminders';
  } else if (pathKey === 'account/saved-gifts' || pathKey === 'account-saved-gifts') {
    route = 'account-saved-gifts';
  } else if (pathKey === 'admin/gifting' || pathKey === 'admin-gifting') {
    route = 'admin-gifting';
  } else if (
    pathKey === 'fragrance' ||
    pathKey === 'shop' ||
    pathKey === 'fragrances' ||
    pathKey === 'fragrance-world' ||
    pathKey === 'fragrance-curated' ||
    pathKey === 'gift-curator'
  ) {
    route = 'fragrances';
  } else if (pathKey === 'apparel' || pathKey === 'shirts-catalog' || pathKey === 'african-apparel') {
    route = 'apparel';
  } else if (pathKey === 'accessories') {
    route = 'accessories';
  } else if (pathKey === 'residences') {
    route = 'residences';
  } else if (pathKey === 'brands' || pathKey === 'houses') {
    route = 'brands';
  } else if (pathKey === 'journal') {
    route = 'journal';
  } else if (pathKey === 'membership') {
    route = 'membership';
  } else if (pathKey === 'account') {
    route = 'account';
  } else if (VALID_ROUTES.has(pathKey as AppRoute)) {
    route = pathKey as AppRoute;
  }

  return { route, params };
}

export function buildRouteHash(route: AppRoute, params?: Record<string, string | undefined | null>): string {
  const remaining: Record<string, string | undefined | null> = { ...(params || {}) };
  let base = route === 'home' ? '#/' : `#/${route}`;

  if (route === 'gifts-build') {
    base = '#/gifts/build';
  } else if (route === 'gifts-collections') {
    base = '#/gifts/collections';
  } else if (route === 'gifts-hamper') {
    const id = remaining.hamperId || remaining.id || '';
    delete remaining.hamperId;
    delete remaining.id;
    base = id ? `#/gifts/hamper/${encodeURIComponent(id)}` : '#/gifts';
  } else if (route === 'gifts-shared') {
    const token = remaining.shareToken || remaining.token || '';
    delete remaining.shareToken;
    delete remaining.token;
    base = token ? `#/gifts/shared/${encodeURIComponent(token)}` : '#/gifts';
  } else if (route === 'account-gift-reminders') {
    base = '#/account/gift-reminders';
  } else if (route === 'account-saved-gifts') {
    base = '#/account/saved-gifts';
  } else if (route === 'admin-gifting') {
    base = '#/admin/gifting';
  }

  const sp = new URLSearchParams();
  Object.entries(remaining).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      sp.set(key, String(value).trim());
    }
  });
  const qs = sp.toString();
  return qs ? `${base}?${qs}` : base;
}

export function navigateTo(
  route: AppRoute,
  params?: Record<string, string | undefined | null>,
  options?: { replace?: boolean; preserveScroll?: boolean }
) {
  if (typeof window === 'undefined') return;
  const targetHash = buildRouteHash(route, params);
  if (window.location.hash !== targetHash) {
    if (options?.replace) {
      window.history.replaceState(null, '', targetHash);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } else {
      window.location.hash = targetHash;
    }
  }
  if (!options?.preserveScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function useAppRouter() {
  const [state, setState] = useState<RouteState>(() => parseHashRoute());

  useEffect(() => {
    const sync = () => setState(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const navigate = useCallback(
    (
      route: AppRoute,
      params?: Record<string, string | undefined | null>,
      options?: { replace?: boolean; preserveScroll?: boolean }
    ) => {
      navigateTo(route, params, options);
    },
    []
  );

  const updateParams = useCallback(
    (patch: Record<string, string | undefined | null>, replace = true) => {
      const current = parseHashRoute(window.location.hash);
      const merged: Record<string, string | undefined> = { ...current.params };
      Object.entries(patch).forEach(([k, v]) => {
        if (v === undefined || v === null || v === '') {
          delete merged[k];
        } else {
          merged[k] = v;
        }
      });
      navigateTo(current.route, merged, { replace, preserveScroll: true });
    },
    []
  );

  return { route: state.route, params: state.params, navigate, updateParams };
}

export function getRouteMeta(route: AppRoute): { title: string; description: string } {
  switch (route) {
    case 'gifts':
      return {
        title: 'Smart Gifting & Hampers | DÉBONNAIRE',
        description:
          'Build a bespoke luxury gift hamper from live DÉBONNAIRE inventory within your exact budget, personalise packaging, and share privately.',
      };
    case 'gifts-build':
      return {
        title: 'Build a Gift Hamper | DÉBONNAIRE',
        description:
          'Answer a few thoughtful questions to curate up to three budget-validated luxury gift hampers from live inventory.',
      };
    case 'gifts-collections':
      return {
        title: 'Curated Gift Collections | DÉBONNAIRE',
        description:
          'Explore gift selections by recipient, occasion, and corporate gifting programmes across East Africa.',
      };
    case 'gifts-hamper':
      return {
        title: 'Personalise Gift Hamper | DÉBONNAIRE',
        description:
          'Swap items, adjust packaging, add a personal note, check your live budget ceiling, and share your curated hamper.',
      };
    case 'gifts-shared':
      return {
        title: 'Shared Gift Hamper | DÉBONNAIRE',
        description:
          'View a curated DÉBONNAIRE gift hamper shared privately with live catalogue pricing and stock validation.',
      };
    case 'account-gift-reminders':
      return {
        title: 'Gift Reminders & Calendar | DÉBONNAIRE',
        description:
          'Manage upcoming birthdays, anniversaries, leap-day reminders, recipient profiles, and calendar exports.',
      };
    case 'account-saved-gifts':
      return {
        title: 'Saved Gift Hampers | DÉBONNAIRE',
        description:
          'Revisit saved gift hampers, revoke share links, and reorder validated gifts in one step.',
      };
    case 'admin-gifting':
      return {
        title: 'Gifting Console | DÉBONNAIRE',
        description:
          'Configure gifting occasions, budget presets, recommendation weights, packaging options, and review corporate enquiries.',
      };
    case 'apparel':
      return {
        title: 'Apparel & Tailoring | DÉBONNAIRE',
        description:
          'Explore tailored business casual shirts, black-tie eveningwear, and African heritage couture curated by DÉBONNAIRE.',
      };
    case 'accessories':
      return {
        title: 'Accessories, Footwear & Leather | DÉBONNAIRE',
        description:
          'Discover burnished calfskin footwear, cabin luggage, and refined leather accessories across East Africa.',
      };
    case 'fragrances':
      return {
        title: 'Fine Fragrances | DÉBONNAIRE',
        description:
          'Browse 568 authentic fragrances across 19 niche and designer houses including Creed, Dior, Le Labo, Nishane, and Frédéric Malle.',
      };
    case 'residences':
      return {
        title: 'Residences & Exceptional Stays | DÉBONNAIRE',
        description:
          'Private hospitality enquiries across Kampala, Kigali, Nairobi, Cape Town, and Pretoria.',
      };
    case 'brands':
      return {
        title: 'Shop by Brand | DÉBONNAIRE',
        description:
          'Search our partner fragrance, tailoring, and lifestyle houses available through DÉBONNAIRE.',
      };
    case 'journal':
      return {
        title: 'The DÉBONNAIRE Journal | Gazette',
        description:
          'Editorial dispatches on tailoring, haute parfumerie, heritage couture, and considered regional travel.',
      };
    case 'membership':
      return {
        title: 'DÉBONNAIRE Privé | Membership Concept',
        description:
          'Learn about the DÉBONNAIRE Reserve membership concept and request an invitation to be notified on launch.',
      };
    case 'account':
      return {
        title: 'Client Account | DÉBONNAIRE',
        description:
          'Review your saved wishlist, recently viewed pieces, order requests, and private hospitality enquiries.',
      };
    default:
      return {
        title: 'DÉBONNAIRE — Luxury Lifestyle, Apparel, Fragrance & Residences',
        description:
          'Curated tailoring, authentic fine fragrances, refined leather accessories, and exceptional regional stays across East and Southern Africa.',
      };
  }
}
