import {
  DEFAULT_ADMIN_CONFIG,
  type CorporateGiftEnquiry,
  type GiftAdminConfig,
  type GiftAnalyticsEvent,
  type GiftAnalyticsEventName,
  type GiftHamper,
  type GiftRecipientProfile,
  type GiftReminderDelivery,
  type GiftReminderRecord,
  type PublicShareRecord,
} from './giftingTypes';
import { evaluateDueReminders } from './giftingEngine';

const KEY_HAMPERS = 'debonnaire_gift_hampers_v1';
const KEY_SHARES = 'debonnaire_gift_shares_v1';
const KEY_RECIPIENTS = 'debonnaire_gift_recipients_v1';
const KEY_REMINDERS = 'debonnaire_gift_reminders_v2';
const KEY_DELIVERIES = 'debonnaire_gift_reminder_deliveries_v1';
const KEY_ADMIN_CONFIG = 'debonnaire_gift_admin_config_v1';
const KEY_CORPORATE = 'debonnaire_gift_corporate_v1';
const KEY_EVENTS = 'debonnaire_gift_events_v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function generateGiftId(prefix: string): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}-${hex}`;
}

export function generateShareToken(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// Hampers
export function loadHampers(): GiftHamper[] {
  return readJson<GiftHamper[]>(KEY_HAMPERS, []);
}

export function saveHamper(hamper: GiftHamper): GiftHamper[] {
  const list = loadHampers();
  const idx = list.findIndex((h) => h.id === hamper.id);
  const updated = { ...hamper, updatedAt: new Date().toISOString() };
  const next = idx >= 0 ? list.map((h) => (h.id === hamper.id ? updated : h)) : [updated, ...list];
  writeJson(KEY_HAMPERS, next.slice(0, 100));
  return next.slice(0, 100);
}

export function deleteHamper(hamperId: string): GiftHamper[] {
  const next = loadHampers().filter((h) => h.id !== hamperId);
  writeJson(KEY_HAMPERS, next);
  return next;
}

// Public share records (PII stripped before storage)
export function loadShares(): PublicShareRecord[] {
  return readJson<PublicShareRecord[]>(KEY_SHARES, []);
}

export function saveShareRecord(share: PublicShareRecord): PublicShareRecord[] {
  const list = loadShares();
  const next = [share, ...list.filter((s) => s.token !== share.token)].slice(0, 100);
  writeJson(KEY_SHARES, next);
  return next;
}

export function revokeShareToken(token: string): PublicShareRecord[] {
  const next = loadShares().map((s) => (s.token === token ? { ...s, revoked: true } : s));
  writeJson(KEY_SHARES, next);
  return next;
}

export function findShareByToken(token: string): PublicShareRecord | undefined {
  return loadShares().find((s) => s.token === token);
}

// Recipient profiles (local CRM boundary)
export function loadRecipients(): GiftRecipientProfile[] {
  return readJson<GiftRecipientProfile[]>(KEY_RECIPIENTS, []);
}

export function saveRecipient(profile: GiftRecipientProfile): GiftRecipientProfile[] {
  const list = loadRecipients();
  const idx = list.findIndex((r) => r.id === profile.id);
  const updated = { ...profile, updatedAt: new Date().toISOString() };
  const next = idx >= 0 ? list.map((r) => (r.id === profile.id ? updated : r)) : [updated, ...list];
  writeJson(KEY_RECIPIENTS, next);
  return next;
}

export function deleteRecipient(id: string): GiftRecipientProfile[] {
  const next = loadRecipients().filter((r) => r.id !== id);
  writeJson(KEY_RECIPIENTS, next);
  return next;
}

// Reminders & idempotent delivery log
export function loadGiftReminders(): GiftReminderRecord[] {
  return readJson<GiftReminderRecord[]>(KEY_REMINDERS, []);
}

export function saveGiftReminder(reminder: GiftReminderRecord): GiftReminderRecord[] {
  const list = loadGiftReminders();
  const idx = list.findIndex((r) => r.id === reminder.id);
  const updated = { ...reminder, updatedAt: new Date().toISOString() };
  const next = idx >= 0 ? list.map((r) => (r.id === reminder.id ? updated : r)) : [updated, ...list];
  writeJson(KEY_REMINDERS, next);
  return next;
}

export function deleteGiftReminder(id: string): GiftReminderRecord[] {
  const next = loadGiftReminders().filter((r) => r.id !== id);
  writeJson(KEY_REMINDERS, next);
  return next;
}

export function loadReminderDeliveries(): GiftReminderDelivery[] {
  return readJson<GiftReminderDelivery[]>(KEY_DELIVERIES, []);
}

export function syncDueReminderDeliveries(now = new Date()): GiftReminderDelivery[] {
  const reminders = loadGiftReminders();
  const existing = loadReminderDeliveries();
  const fresh = evaluateDueReminders(reminders, existing, now);
  if (fresh.length === 0) return existing;
  const merged = [...fresh, ...existing].slice(0, 200);
  writeJson(KEY_DELIVERIES, merged);
  return merged;
}

export function markDeliveryRead(idempotencyKey: string): GiftReminderDelivery[] {
  const next = loadReminderDeliveries().map((d) =>
    d.idempotencyKey === idempotencyKey ? { ...d, read: true } : d
  );
  writeJson(KEY_DELIVERIES, next);
  return next;
}

// Admin configuration
export function loadAdminConfig(): GiftAdminConfig {
  const saved = readJson<Partial<GiftAdminConfig> | null>(KEY_ADMIN_CONFIG, null);
  if (!saved) return DEFAULT_ADMIN_CONFIG;
  return {
    ...DEFAULT_ADMIN_CONFIG,
    ...saved,
    weights: { ...DEFAULT_ADMIN_CONFIG.weights, ...(saved.weights || {}) },
    reminderTemplates: {
      ...DEFAULT_ADMIN_CONFIG.reminderTemplates,
      ...(saved.reminderTemplates || {}),
    },
  };
}

export function saveAdminConfig(config: GiftAdminConfig): GiftAdminConfig {
  writeJson(KEY_ADMIN_CONFIG, config);
  return config;
}

// Corporate gifting enquiries
export function loadCorporateEnquiries(): CorporateGiftEnquiry[] {
  return readJson<CorporateGiftEnquiry[]>(KEY_CORPORATE, []);
}

export function saveCorporateEnquiry(enquiry: CorporateGiftEnquiry): CorporateGiftEnquiry[] {
  const next = [enquiry, ...loadCorporateEnquiries()].slice(0, 100);
  writeJson(KEY_CORPORATE, next);
  return next;
}

export function updateCorporateEnquiryStatus(
  id: string,
  status: CorporateGiftEnquiry['status']
): CorporateGiftEnquiry[] {
  const next = loadCorporateEnquiries().map((e) => (e.id === id ? { ...e, status } : e));
  writeJson(KEY_CORPORATE, next);
  return next;
}

// Strictly scrubbed gifting analytics (never logs private messages or recipient personal info)
export function trackGiftEvent(
  name: GiftAnalyticsEventName,
  meta?: GiftAnalyticsEvent['meta']
): void {
  const current = readJson<GiftAnalyticsEvent[]>(KEY_EVENTS, []);
  const cleanMeta: GiftAnalyticsEvent['meta'] = meta
    ? {
        occasion: meta.occasion,
        tier: meta.tier,
        currency: meta.currency,
        budgetBandUgx: meta.budgetBandUgx,
        itemCount: meta.itemCount,
        department: meta.department,
      }
    : undefined;
  const next: GiftAnalyticsEvent[] = [
    { name, timestamp: new Date().toISOString(), meta: cleanMeta },
    ...current,
  ].slice(0, 300);
  writeJson(KEY_EVENTS, next);
}

export function loadGiftEvents(): GiftAnalyticsEvent[] {
  return readJson<GiftAnalyticsEvent[]>(KEY_EVENTS, []);
}

export function encodeSharePayloadInHash(share: PublicShareRecord): string {
  // Compact portable share token link (also falls back cleanly on same origin via localStorage)
  return `${window.location.origin}${window.location.pathname}#/gifts/shared/${encodeURIComponent(
    share.token
  )}`;
}
