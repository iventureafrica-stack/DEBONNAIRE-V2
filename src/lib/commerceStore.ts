import type { CurrencyCode } from '../data/storeData';

export type OrderStatus = 'Pending Verification' | 'Cancelled';
export type PaymentMethod = 'MTN MoMo' | 'Airtel Money' | 'Bank Transfer' | 'Card on Request';

export interface OrderItemSnapshot {
  productId: string;
  brand: string;
  name: string;
  subtitle: string;
  image: string;
  quantity: number;
  unitPriceUgx: number;
}

export interface StoredOrder {
  reference: string;
  createdAt: string;
  status: OrderStatus;
  currency: CurrencyCode;
  subtotalUgx: number;
  deliveryFeeUgx: number;
  totalUgx: number;
  deliveryMethod: 'Kampala Courier' | 'Uganda Regional' | 'East Africa Dispatch' | 'Showroom Pickup';
  paymentMethod: PaymentMethod;
  paymentNote: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    notes?: string;
  };
  items: OrderItemSnapshot[];
}

export interface StoredEnquiry {
  reference: string;
  type: 'Hospitality Stay' | 'Concierge' | 'Membership';
  subject: string;
  propertyName?: string;
  location?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  fullName: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string;
  status: 'Received Locally';
}

export type AnalyticsEventName =
  | 'hero_cta_click'
  | 'search_open'
  | 'search_query'
  | 'product_view'
  | 'wishlist_toggle'
  | 'add_to_bag'
  | 'checkout_start'
  | 'order_request_submit'
  | 'hospitality_enquiry_submit';

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  label?: string;
  timestamp: string;
}

const KEY_ORDERS = 'debonnaire_orders_v1';
const KEY_ENQUIRIES = 'debonnaire_enquiries_v1';
const KEY_RECENTLY_VIEWED = 'debonnaire_recently_viewed_v1';
const KEY_ANALYTICS = 'debonnaire_session_events_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/storage errors
  }
}

export function generateReference(prefix: 'DBN' | 'STY' | 'ENQ'): string {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-3).toUpperCase();
  return `${prefix}-${stamp}${random}`;
}

export function loadOrders(): StoredOrder[] {
  return readJson<StoredOrder[]>(KEY_ORDERS, []);
}

export function saveOrder(order: StoredOrder): StoredOrder[] {
  const next = [order, ...loadOrders()].slice(0, 50);
  writeJson(KEY_ORDERS, next);
  return next;
}

export function loadEnquiries(): StoredEnquiry[] {
  return readJson<StoredEnquiry[]>(KEY_ENQUIRIES, []);
}

export function saveEnquiry(enquiry: StoredEnquiry): StoredEnquiry[] {
  const next = [enquiry, ...loadEnquiries()].slice(0, 50);
  writeJson(KEY_ENQUIRIES, next);
  return next;
}

export function loadRecentlyViewed(): string[] {
  return readJson<string[]>(KEY_RECENTLY_VIEWED, []);
}

export function pushRecentlyViewed(productId: string): string[] {
  const current = loadRecentlyViewed().filter((id) => id !== productId);
  const next = [productId, ...current].slice(0, 12);
  writeJson(KEY_RECENTLY_VIEWED, next);
  return next;
}

export function recordEvent(name: AnalyticsEventName, label?: string): void {
  const current = readJson<AnalyticsEvent[]>(KEY_ANALYTICS, []);
  const next: AnalyticsEvent[] = [
    { name, label, timestamp: new Date().toISOString() },
    ...current,
  ].slice(0, 80);
  writeJson(KEY_ANALYTICS, next);
}

export function loadEvents(): AnalyticsEvent[] {
  return readJson<AnalyticsEvent[]>(KEY_ANALYTICS, []);
}

export function updateDocumentSeo(title: string, description: string, schema?: Record<string, unknown>) {
  if (typeof document === 'undefined') return;
  document.title = title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', title);
  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute('content', description);

  if (schema) {
    let script = document.getElementById('debonnaire-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'debonnaire-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }
}
