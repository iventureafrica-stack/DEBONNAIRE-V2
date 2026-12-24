import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  Bookmark,
  CalendarPlus,
  Check,
  Download,
  RefreshCw,
  ShoppingBag,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type StoreProduct,
} from '../../data/storeData';
import {
  downloadBirthdayIcs,
  getDaysInMonth,
  MONTHS,
  type LovedOneBirthday,
} from '../../lib/giftReminders';
import {
  RELATIONSHIP_OPTIONS,
  type GiftHamper,
  type GiftOccasion,
  type GiftRecipientProfile,
  type GiftReminderDelivery,
  type GiftReminderRecord,
  type RelationshipType,
} from '../../lib/giftingTypes';
import { computeNextOccurrence, revalidateHamperItems } from '../../lib/giftingEngine';
import {
  deleteGiftReminder,
  deleteHamper,
  deleteRecipient,
  generateGiftId,
  loadGiftReminders,
  loadHampers,
  loadRecipients,
  markDeliveryRead,
  saveGiftReminder,
  saveRecipient,
  syncDueReminderDeliveries,
  trackGiftEvent,
} from '../../lib/giftingStore';
import type { AppRoute } from '../../lib/router';

interface GiftRemindersViewProps {
  initialTab: 'reminders' | 'saved' | 'recipients';
  catalogue: StoreProduct[];
  currency: CurrencyCode;
  onOpenHamper: (hamper: GiftHamper) => void;
  onReorderProducts: (products: StoreProduct[]) => void;
  onStartBuilder: (preset?: { occasion?: GiftOccasion; budgetUgx?: number }) => void;
  onNavigate: (route: AppRoute) => void;
}

const INTERVAL_CHOICES = [30, 14, 7, 1];

export function GiftRemindersView({
  initialTab,
  catalogue,
  currency,
  onOpenHamper,
  onReorderProducts,
  onStartBuilder,
  onNavigate,
}: GiftRemindersViewProps) {
  const [tab, setTab] = useState<'reminders' | 'saved' | 'recipients'>(initialTab);
  const [reminders, setReminders] = useState<GiftReminderRecord[]>(() => loadGiftReminders());
  const [deliveries, setDeliveries] = useState<GiftReminderDelivery[]>(() =>
    syncDueReminderDeliveries()
  );
  const [hampers, setHampers] = useState<GiftHamper[]>(() => loadHampers());
  const [recipients, setRecipients] = useState<GiftRecipientProfile[]>(() => loadRecipients());
  const [reorderNotice, setReorderNotice] = useState<{
    hamperTitle: string;
    issues: string[];
    validCount: number;
  } | null>(null);

  // Reminder form
  const [remName, setRemName] = useState('');
  const [remRelationship, setRemRelationship] = useState<RelationshipType>('Partner');
  const [remOccasion, setRemOccasion] = useState<GiftReminderRecord['occasion']>('Birthday');
  const [remMonth, setRemMonth] = useState(1);
  const [remDay, setRemDay] = useState(15);
  const [remYear, setRemYear] = useState('');
  const [remBudget, setRemBudget] = useState(500000);
  const [remIntervals, setRemIntervals] = useState<number[]>([30, 14, 7, 1]);
  const [remTimezone, setRemTimezone] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Kampala';
    } catch {
      return 'Africa/Kampala';
    }
  });
  const [remEmailConsent, setRemEmailConsent] = useState(false);
  const [remWhatsappOptIn, setRemWhatsappOptIn] = useState(false);
  const [remNotes, setRemNotes] = useState('');

  // Recipient CRM form
  const [recName, setRecName] = useState('');
  const [recRel, setRecRel] = useState<RelationshipType>('Friend');
  const [recBudget, setRecBudget] = useState(350000);
  const [recBrands, setRecBrands] = useState('');
  const [recNotes, setRecNotes] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    trackGiftEvent('gift_reminder_opened');
  }, []);

  const unreadDeliveries = useMemo(
    () => deliveries.filter((d) => !d.read),
    [deliveries]
  );

  const toggleInterval = (days: number) => {
    setRemIntervals((prev) =>
      prev.includes(days) ? prev.filter((x) => x !== days) : [...prev, days].sort((a, b) => b - a)
    );
  };

  const handleAddReminder = (e: FormEvent) => {
    e.preventDefault();
    if (!remName.trim()) return;
    const now = new Date().toISOString();
    // Allow Feb 29 even if current year isn't leap year (2024 is leap year)
    const maxDay = getDaysInMonth(remMonth, 2024);
    const safeDay = Math.min(Math.max(1, remDay), maxDay);

    const record: GiftReminderRecord = {
      id: generateGiftId('rem'),
      ownerId: 'local-client',
      recipientName: remName.trim(),
      relationship: remRelationship,
      occasion: remOccasion,
      month: remMonth,
      day: safeDay,
      year: remYear.trim() ? Number(remYear) : undefined,
      preferredBudgetUgx: Math.max(0, Math.round(remBudget)),
      intervalsDays: remIntervals.length ? remIntervals : [14, 7, 1],
      timezone: remTimezone,
      inAppEnabled: true,
      emailConsent: remEmailConsent,
      whatsappOptIn: remWhatsappOptIn,
      notes: remNotes.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const next = saveGiftReminder(record);
    setReminders(next);
    setDeliveries(syncDueReminderDeliveries());
    trackGiftEvent('gift_reminder_created', {
      occasion: remOccasion,
      budgetBandUgx: record.preferredBudgetUgx,
    });
    setRemName('');
    setRemYear('');
    setRemNotes('');
  };

  const handleExportIcs = (rem: GiftReminderRecord) => {
    const mappedRel: LovedOneBirthday['relationship'] =
      rem.relationship === 'Partner' || rem.relationship === 'Spouse'
        ? 'Partner'
        : rem.relationship === 'Colleague'
        ? 'Colleague'
        : rem.relationship === 'Client'
        ? 'Client'
        : rem.relationship === 'Friend'
        ? 'Friend'
        : 'Family';

    downloadBirthdayIcs({
      id: rem.id,
      name: rem.recipientName,
      relationship: mappedRel,
      month: rem.month,
      day: rem.day,
      birthYear: rem.year,
      reminderDaysBefore: Math.max(...(rem.intervalsDays.length ? rem.intervalsDays : [7])),
      notes: rem.notes,
      createdAt: rem.createdAt,
    });
  };

  const handleAddRecipient = (e: FormEvent) => {
    e.preventDefault();
    if (!recName.trim()) return;
    const now = new Date().toISOString();
    const profile: GiftRecipientProfile = {
      id: generateGiftId('rcp'),
      ownerId: 'local-client',
      name: recName.trim(),
      relationship: recRel,
      preferredBudgetUgx: Math.max(0, Math.round(recBudget)),
      favouriteBrands: recBrands
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      notes: recNotes.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    setRecipients(saveRecipient(profile));
    setRecName('');
    setRecBrands('');
    setRecNotes('');
  };

  const handleReorder = (hamper: GiftHamper) => {
    const check = revalidateHamperItems(
      hamper.items.map((i) => ({
        productId: i.productId,
        name: i.name,
        quantity: i.quantity,
        priceSnapshotUgx: i.unitPriceUgx,
      })),
      catalogue
    );

    const validProducts = check.refreshedItems
      .map((i) => catalogue.find((p) => p.id === i.productId))
      .filter((p): p is StoreProduct => Boolean(p && p.department !== 'Residences'));

    setReorderNotice({
      hamperTitle: hamper.title,
      issues: check.issues.map((i) => i.detail),
      validCount: validProducts.length,
    });

    if (validProducts.length > 0) {
      onReorderProducts(validProducts);
      trackGiftEvent('gift_reorder_completed', {
        occasion: hamper.occasion,
        itemCount: validProducts.length,
      });
    }
  };

  const dayMax = getDaysInMonth(remMonth, 2024);

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e5ddd0] pb-6">
        <div>
          <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
            Client Gifting Vault
          </p>
          <h1 className="mt-1.5 text-[clamp(1.8rem,3.4vw,2.6rem)] font-medium text-[#4d1128]">
            Reminders, Saved Hampers &amp; Recipients
          </h1>
          <p className="mt-1.5 text-[13px] font-light text-[#4f4143] max-w-2xl">
            Records are persisted locally in this browser. Durable background email and WhatsApp delivery require a configured backend job scheduler and messaging provider.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onStartBuilder()}
          className="px-6 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer self-start"
        >
          Build New Hamper
        </button>
      </div>

      {/* Due In-App Notifications */}
      {unreadDeliveries.length > 0 && (
        <div className="border border-[#c8ae7d] bg-[#f8f4ed] p-5 space-y-3">
          <div className="flex items-center gap-2 text-[#4d1128] text-[11.5px] font-semibold tracking-[0.14em] uppercase">
            <Bell className="w-4 h-4" strokeWidth={1.6} />
            <span>Upcoming Gift Alerts ({unreadDeliveries.length})</span>
          </div>
          <div className="space-y-2.5">
            {unreadDeliveries.slice(0, 5).map((d) => (
              <div
                key={d.idempotencyKey}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#fbf9f5] border border-[#e5ddd0] px-4 py-3"
              >
                <p className="text-[12.5px] font-light text-[#231117]">{d.message}</p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onStartBuilder()}
                    className="px-3 py-1.5 bg-[#4d1128] text-[#fbf9f5] text-[10.5px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                  >
                    Curate
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveries(markDeliveryRead(d.idempotencyKey))}
                    className="px-3 py-1.5 border border-[#d6cab7] text-[#3d2c30] text-[10.5px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'reminders' as const, label: 'Gift Calendar', count: reminders.length, icon: Bell },
          { id: 'saved' as const, label: 'Saved Hampers', count: hampers.length, icon: Bookmark },
          { id: 'recipients' as const, label: 'Recipients', count: recipients.length, icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                if (t.id === 'saved') onNavigate('account-saved-gifts');
                else if (t.id === 'reminders') onNavigate('account-gift-reminders');
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-medium tracking-[0.1em] uppercase cursor-pointer ${
                active
                  ? 'bg-[#4d1128] text-[#fbf9f5]'
                  : 'border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>{t.label}</span>
              <span className="tabular-nums opacity-80">({t.count})</span>
            </button>
          );
        })}
      </div>

      {tab === 'reminders' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <form
            onSubmit={handleAddReminder}
            className="lg:col-span-2 border border-[#e5ddd0] bg-[#f8f4ed] p-5 space-y-4 self-start"
          >
            <div className="flex items-center gap-2 text-[#4d1128]">
              <CalendarPlus className="w-4 h-4" strokeWidth={1.6} />
              <h2 className="text-[14px] font-semibold tracking-[0.1em] uppercase">
                Add Reminder
              </h2>
            </div>

            <input
              type="text"
              required
              value={remName}
              onChange={(e) => setRemName(e.target.value)}
              placeholder="Recipient name"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-3">
              <select
                value={remRelationship}
                onChange={(e) => setRemRelationship(e.target.value as RelationshipType)}
                aria-label="Relationship"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[12.5px]"
              >
                {RELATIONSHIP_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <select
                value={remOccasion}
                onChange={(e) =>
                  setRemOccasion(e.target.value as GiftReminderRecord['occasion'])
                }
                aria-label="Occasion"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[12.5px]"
              >
                <option value="Birthday">Birthday</option>
                <option value="Anniversary">Anniversary</option>
                <option value="Wedding">Wedding</option>
                <option value="Custom">Custom</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <select
                value={remMonth}
                onChange={(e) => {
                  const m = Number(e.target.value);
                  setRemMonth(m);
                  setRemDay((d) => Math.min(d, getDaysInMonth(m, 2024)));
                }}
                aria-label="Month"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-2.5 py-2 text-[12.5px]"
              >
                {MONTHS.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1}
                max={dayMax}
                value={remDay}
                onChange={(e) => setRemDay(Number(e.target.value))}
                aria-label="Day"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-2.5 py-2 text-[12.5px] tabular-nums"
              />
              <input
                type="number"
                placeholder="Year"
                value={remYear}
                onChange={(e) => setRemYear(e.target.value)}
                aria-label="Optional year"
                className="bg-[#fbf9f5] border border-[#d6cab7] px-2.5 py-2 text-[12.5px] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-[#756764] mb-1">
                Preferred Budget (UGX)
              </label>
              <input
                type="number"
                min={0}
                step={10000}
                value={remBudget}
                onChange={(e) => setRemBudget(Number(e.target.value))}
                className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] tabular-nums"
              />
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#756764] mb-1.5">
                Reminder Intervals (days before)
              </p>
              <div className="flex flex-wrap gap-2">
                {INTERVAL_CHOICES.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => toggleInterval(d)}
                    className={`px-3 py-1 text-[11px] border cursor-pointer tabular-nums ${
                      remIntervals.includes(d)
                        ? 'bg-[#13261d] border-[#13261d] text-[#fbf9f5]'
                        : 'bg-[#fbf9f5] border-[#d6cab7] text-[#4f4143]'
                    }`}
                  >
                    {d}d
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={remTimezone}
              onChange={(e) => setRemTimezone(e.target.value)}
              aria-label="Timezone"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[12px] text-[#5c4f4c]"
            />

            <div className="space-y-2 text-[11.5px] text-[#4f4143]">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remEmailConsent}
                  onChange={(e) => setRemEmailConsent(e.target.checked)}
                  className="mt-0.5 accent-[#4d1128]"
                />
                <span>Opt in to email reminders (queued once email provider is configured)</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remWhatsappOptIn}
                  onChange={(e) => setRemWhatsappOptIn(e.target.checked)}
                  className="mt-0.5 accent-[#4d1128]"
                />
                <span>Opt in to WhatsApp reminders (provider currently unconfigured)</span>
              </label>
            </div>

            <textarea
              rows={2}
              value={remNotes}
              onChange={(e) => setRemNotes(e.target.value)}
              placeholder="Private notes (brands, sizes, scents)"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[12.5px]"
            />

            <button
              type="submit"
              className="w-full py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
            >
              Save Gift Reminder
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {reminders.length === 0 ? (
              <div className="border border-[#e5ddd0] bg-[#fbf9f5] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
                No upcoming occasions saved yet. Add a birthday or anniversary (including Feb 29) to get alerts and download calendar files.
              </div>
            ) : (
              reminders.map((rem) => {
                const occ = computeNextOccurrence(rem.month, rem.day);
                return (
                  <div
                    key={rem.id}
                    className="border border-[#e5ddd0] bg-[#fbf9f5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#756764]">
                        {rem.relationship} · {rem.occasion} · {MONTHS[rem.month - 1]} {rem.day}
                        {rem.month === 2 && rem.day === 29 ? ' (resolves Feb 28 in non-leap years)' : ''}
                      </p>
                      <h3 className="text-[16px] font-medium text-[#231117]">
                        {rem.recipientName}
                      </h3>
                      <p className="text-[12px] font-light text-[#4f4143] tabular-nums">
                        Next: {occ.isoDate} ({occ.daysUntil === 0 ? 'Today' : `In ${occ.daysUntil} days`}) · Budget {formatPrice(rem.preferredBudgetUgx, currency)}
                      </p>
                      <p className="text-[11px] text-[#756764]">
                        Alerts: {rem.intervalsDays.join('/')}d before · {rem.timezone}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onStartBuilder({
                            occasion: rem.occasion === 'Custom' ? 'Custom occasion' : rem.occasion,
                            budgetUgx: rem.preferredBudgetUgx,
                          })
                        }
                        className="px-3.5 py-2 bg-[#4d1128] text-[#fbf9f5] text-[10.5px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                      >
                        Curate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExportIcs(rem)}
                        className="inline-flex items-center gap-1 px-3 py-2 border border-[#d6cab7] text-[10.5px] font-medium tracking-[0.1em] uppercase text-[#3d2c30] hover:border-[#4d1128] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.6} />
                        <span>.ics</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReminders(deleteGiftReminder(rem.id))}
                        aria-label={`Delete reminder for ${rem.recipientName}`}
                        className="px-2.5 py-2 border border-[#e5ddd0] text-[#756764] hover:text-[#4d1128] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === 'saved' && (
        <div className="space-y-4">
          {reorderNotice && (
            <div className="border border-[#c8ae7d] bg-[#f8f4ed] p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-[#4d1128] text-[12px] font-semibold">
                {reorderNotice.issues.length > 0 ? (
                  <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
                ) : (
                  <Check className="w-4 h-4 text-[#13261d]" strokeWidth={2} />
                )}
                <span>
                  Reorder check for &ldquo;{reorderNotice.hamperTitle}&rdquo; — {reorderNotice.validCount} valid item(s) added to bag
                </span>
              </div>
              {reorderNotice.issues.map((msg, i) => (
                <p key={i} className="text-[12px] font-light text-[#4f4143]">
                  {msg}
                </p>
              ))}
            </div>
          )}

          {hampers.length === 0 ? (
            <div className="border border-[#e5ddd0] bg-[#fbf9f5] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
              No saved hampers yet. Build and save a gift hamper to revisit or reorder it later.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {hampers.map((h) => (
                <article
                  key={h.id}
                  className="border border-[#e5ddd0] bg-[#fbf9f5] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em] text-[#756764]">
                      <span>
                        {h.occasion} · {h.tier || 'Custom'}
                      </span>
                      <span>{h.status}</span>
                    </div>
                    <h3 className="text-[17px] font-medium text-[#231117]">{h.title}</h3>
                    <p className="text-[12.5px] font-light text-[#5c4f4c]">
                      {h.items.length} item(s) · Ceiling{' '}
                      <span className="tabular-nums font-medium text-[#4d1128]">
                        {formatPrice(h.budgetUgx, currency)}
                      </span>
                    </p>
                    <p className="text-[11.5px] font-light text-[#756764] truncate">
                      {h.items.map((i) => i.name).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#ece5d9]">
                    <button
                      type="button"
                      onClick={() => onOpenHamper(h)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#4d1128] text-[#4d1128] text-[10.5px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" strokeWidth={1.6} />
                      <span>Open Editor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(h)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#4d1128] text-[#fbf9f5] text-[10.5px] font-medium tracking-[0.1em] uppercase cursor-pointer"
                    >
                      <ShoppingBag className="w-3 h-3" strokeWidth={1.6} />
                      <span>Reorder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setHampers(deleteHamper(h.id))}
                      aria-label={`Delete ${h.title}`}
                      className="ml-auto px-2.5 py-2 border border-[#e5ddd0] text-[#756764] hover:text-[#4d1128] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'recipients' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <form
            onSubmit={handleAddRecipient}
            className="lg:col-span-2 border border-[#e5ddd0] bg-[#f8f4ed] p-5 space-y-4 self-start"
          >
            <div className="flex items-center gap-2 text-[#4d1128]">
              <UserPlus className="w-4 h-4" strokeWidth={1.6} />
              <h2 className="text-[14px] font-semibold tracking-[0.1em] uppercase">
                Add Recipient Profile
              </h2>
            </div>
            <input
              type="text"
              required
              value={recName}
              onChange={(e) => setRecName(e.target.value)}
              placeholder="Name"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px]"
            />
            <select
              value={recRel}
              onChange={(e) => setRecRel(e.target.value as RelationshipType)}
              aria-label="Relationship"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px]"
            >
              {RELATIONSHIP_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              step={10000}
              value={recBudget}
              onChange={(e) => setRecBudget(Number(e.target.value))}
              placeholder="Preferred budget UGX"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] tabular-nums"
            />
            <input
              type="text"
              value={recBrands}
              onChange={(e) => setRecBrands(e.target.value)}
              placeholder="Favourite brands (comma separated)"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px]"
            />
            <textarea
              rows={2}
              value={recNotes}
              onChange={(e) => setRecNotes(e.target.value)}
              placeholder="Sizes, scent preferences, notes (private)"
              className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[12.5px]"
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
            >
              Save Recipient
            </button>
          </form>

          <div className="lg:col-span-3 space-y-3">
            {recipients.length === 0 ? (
              <div className="border border-[#e5ddd0] bg-[#fbf9f5] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
                No recipient profiles saved yet. Keep private gifting preferences organized here.
              </div>
            ) : (
              recipients.map((rec) => (
                <div
                  key={rec.id}
                  className="border border-[#e5ddd0] bg-[#fbf9f5] p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#756764]">
                      {rec.relationship}
                    </p>
                    <h3 className="text-[16px] font-medium text-[#231117]">{rec.name}</h3>
                    <p className="text-[12.5px] font-light text-[#4f4143] tabular-nums">
                      Typical budget: {formatPrice(rec.preferredBudgetUgx, currency)}
                    </p>
                    {rec.favouriteBrands.length > 0 && (
                      <p className="text-[11.5px] text-[#5c4f4c]">
                        Brands: {rec.favouriteBrands.join(', ')}
                      </p>
                    )}
                    {rec.notes && (
                      <p className="text-[11.5px] font-light text-[#756764]">{rec.notes}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setRecipients(deleteRecipient(rec.id))}
                    aria-label={`Delete recipient ${rec.name}`}
                    className="p-2 border border-[#e5ddd0] text-[#756764] hover:text-[#4d1128] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
