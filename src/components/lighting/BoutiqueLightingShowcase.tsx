import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  CalendarPlus,
  Check,
  Gift,
  Heart,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../../data/storeData';
import {
  MONTHS,
  downloadBirthdayIcs,
  formatBirthdayLabel,
  formatCountdownLabel,
  getDaysInMonth,
  getDaysUntilBirthday,
  getTurningAge,
  getUpcomingReminders,
  sortBirthdaysByUpcoming,
  type LovedOneBirthday,
  type SavedGiftSet,
} from '../../lib/giftReminders';
import { AssetImage } from '../AssetImage';
import { FragranceAtmosphere } from './FragranceAtmosphere';
import { IlluminatedProductDisplay } from './IlluminatedProductDisplay';

interface BoutiqueLightingShowcaseProps {
  products: StoreProduct[];
  allProducts?: StoreProduct[];
  extraFragrances?: StoreProduct[];
  currency: CurrencyCode;
  onSelectProduct: (product: StoreProduct) => void;
  onAddToBag?: (product: StoreProduct) => void;
  onAddItemsToBag: (products: StoreProduct[]) => void;
  onEnquire: (subject: string, message?: string) => void;
}

type GalleryFilter =
  | 'All'
  | 'Apparel'
  | 'Fragrance'
  | 'Footwear'
  | 'Travel'
  | 'Leather'
  | 'African Apparel';
type StudioTab = 'curate' | 'birthdays';
type BoxFinish = SavedGiftSet['boxFinish'];

const STORAGE_BIRTHDAYS = 'debonnaire_birthdays_v1';
const STORAGE_GIFT_SETS = 'debonnaire_gift_sets_v1';
const STORAGE_NOTIFIED = 'debonnaire_bday_notified_v1';
const MAX_SET_ITEMS = 4;

const OCCASIONS = ['Birthday', 'Anniversary', 'Wedding', 'Thank You', 'Just Because'];
const RELATIONSHIPS: LovedOneBirthday['relationship'][] = [
  'Partner',
  'Friend',
  'Family',
  'Colleague',
  'Client',
];
const BOX_FINISHES: BoxFinish[] = ['Burgundy Reserve', 'Ivory Linen', 'Obsidian Keepsake'];

export function BoutiqueLightingShowcase({
  products,
  allProducts = [],
  extraFragrances = [],
  currency,
  onSelectProduct,
  onAddToBag,
  onAddItemsToBag,
  onEnquire,
}: BoutiqueLightingShowcaseProps) {
  const [studioTab, setStudioTab] = useState<StudioTab>('curate');
  const [filter, setFilter] = useState<GalleryFilter>('All');
  const [productQuery, setProductQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(9);

  // Persisted loved ones' birthdays
  const [birthdays, setBirthdays] = useState<LovedOneBirthday[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_BIRTHDAYS);
      return saved ? (JSON.parse(saved) as LovedOneBirthday[]) : [];
    } catch {
      return [];
    }
  });

  // Persisted saved curated gift sets
  const [savedSets, setSavedSets] = useState<SavedGiftSet[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_GIFT_SETS);
      return saved ? (JSON.parse(saved) as SavedGiftSet[]) : [];
    } catch {
      return [];
    }
  });

  // Active curator state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [linkedBirthdayId, setLinkedBirthdayId] = useState<string>('');
  const [recipientName, setRecipientName] = useState('');
  const [quickBdayMonth, setQuickBdayMonth] = useState<string>('');
  const [quickBdayDay, setQuickBdayDay] = useState<string>('');
  const [quickReminderDays, setQuickReminderDays] = useState<number>(14);
  const [occasion, setOccasion] = useState('Birthday');
  const [boxFinish, setBoxFinish] = useState<BoxFinish>('Burgundy Reserve');
  const [giftMessage, setGiftMessage] = useState('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Add Birthday form state
  const [newName, setNewName] = useState('');
  const [newRelationship, setNewRelationship] =
    useState<LovedOneBirthday['relationship']>('Friend');
  const [newMonth, setNewMonth] = useState<number>(new Date().getMonth() + 1);
  const [newDay, setNewDay] = useState<number>(new Date().getDate());
  const [newYear, setNewYear] = useState<string>('');
  const [newReminderDays, setNewReminderDays] = useState<number>(14);
  const [newNotes, setNewNotes] = useState('');

  // Optional browser notification permission
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(
    () => {
      if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
      return Notification.permission;
    }
  );

  // Save birthdays & gift sets to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BIRTHDAYS, JSON.stringify(birthdays));
    } catch {
      // Ignore storage errors
    }
  }, [birthdays]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_GIFT_SETS, JSON.stringify(savedSets));
    } catch {
      // Ignore storage errors
    }
  }, [savedSets]);

  // Automated birthday reminders check (in-app + optional browser Notification once per day/person)
  const sortedBirthdays = useMemo(() => sortBirthdaysByUpcoming(birthdays), [birthdays]);
  const upcomingReminders = useMemo(() => getUpcomingReminders(birthdays), [birthdays]);

  useEffect(() => {
    if (notifPermission !== 'granted' || upcomingReminders.length === 0) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const todayKey = new Date().toISOString().slice(0, 10);
    let log: Record<string, string> = {};
    try {
      log = JSON.parse(window.localStorage.getItem(STORAGE_NOTIFIED) || '{}') as Record<
        string,
        string
      >;
    } catch {
      log = {};
    }
    let changed = false;
    for (const entry of upcomingReminders) {
      if (log[entry.id] === todayKey) continue;
      const days = getDaysUntilBirthday(entry.month, entry.day);
      try {
        new Notification(`DÉBONNAIRE · ${entry.name}'s Birthday`, {
          body: `${formatCountdownLabel(days)} (${formatBirthdayLabel(entry.month, entry.day)}). Open Curate a Gift Set to finish their box.`,
        });
        log[entry.id] = todayKey;
        changed = true;
      } catch {
        // Ignore browser notification errors in restricted frames
      }
    }
    if (changed) {
      try {
        window.localStorage.setItem(STORAGE_NOTIFIED, JSON.stringify(log));
      } catch {
        // Ignore storage errors
      }
    }
  }, [notifPermission, upcomingReminders]);

  const requestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setNotifPermission(result);
    } catch {
      // Ignore permission rejection
    }
  };

  // Combine store products with iconic photographed fragrance highlights (Creed, YSL, Penhaligon's)
  const fragranceProducts = useMemo(
    () => products.filter((p) => p.department === 'Fragrance'),
    [products]
  );

  const displayPool = useMemo(() => {
    const combined = [...products, ...extraFragrances, ...allProducts].filter(
      (p) => p.department !== 'Residences'
    );
    const seen = new Set<string>();
    const unique: StoreProduct[] = [];
    for (const item of combined) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      unique.push(item);
    }
    return unique;
  }, [products, extraFragrances, allProducts]);

  const filteredDisplays = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    return displayPool.filter((p) => {
      if (filter !== 'All' && p.department !== filter) return false;
      if (q) {
        const hay = `${p.brand} ${p.name} ${p.subtitle} ${p.department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [displayPool, filter, productQuery]);

  const visibleDisplays = useMemo(
    () => filteredDisplays.slice(0, visibleCount),
    [filteredDisplays, visibleCount]
  );

  const selectedProducts = useMemo(
    () =>
      selectedIds
        .map((id) => displayPool.find((p) => p.id === id))
        .filter((p): p is StoreProduct => Boolean(p)),
    [selectedIds, displayPool]
  );

  const pricedTotalUgx = useMemo(
    () => selectedProducts.reduce((sum, p) => sum + (p.priceUgx ?? 0), 0),
    [selectedProducts]
  );

  const hasEnquireOnly = selectedProducts.some((p) => p.priceUgx === null);

  const toggleGiftItem = (product: StoreProduct) => {
    setSaveFeedback(null);
    setSelectedIds((prev) => {
      if (prev.includes(product.id)) return prev.filter((id) => id !== product.id);
      if (prev.length >= MAX_SET_ITEMS) return prev;
      return [...prev, product.id];
    });
  };

  const handleLinkBirthday = (id: string) => {
    setLinkedBirthdayId(id);
    const found = birthdays.find((b) => b.id === id);
    if (found) {
      setRecipientName(found.name);
      setQuickBdayMonth(String(found.month));
      setQuickBdayDay(String(found.day));
      setQuickReminderDays(found.reminderDaysBefore);
      setOccasion('Birthday');
    }
  };

  const startCurateFor = (entry: LovedOneBirthday) => {
    handleLinkBirthday(entry.id);
    setStudioTab('curate');
    if (entry.preferredGiftSetId) {
      const linkedSet = savedSets.find((s) => s.id === entry.preferredGiftSetId);
      if (linkedSet) {
        setSelectedIds(linkedSet.productIds.slice(0, MAX_SET_ITEMS));
        setBoxFinish(linkedSet.boxFinish);
        setGiftMessage(linkedSet.message);
      }
    }
  };

  const handleAddBirthday = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    if (!cleanName) return;
    const maxDay = getDaysInMonth(newMonth, newYear ? Number(newYear) : 2024);
    const entry: LovedOneBirthday = {
      id: `bday-${Date.now()}`,
      name: cleanName,
      relationship: newRelationship,
      month: newMonth,
      day: Math.min(newDay, maxDay),
      birthYear: newYear.trim() ? Number(newYear) : undefined,
      reminderDaysBefore: newReminderDays,
      notes: newNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setBirthdays((prev) => [...prev, entry]);
    setNewName('');
    setNewYear('');
    setNewNotes('');
  };

  const removeBirthday = (id: string) => {
    setBirthdays((prev) => prev.filter((b) => b.id !== id));
    if (linkedBirthdayId === id) setLinkedBirthdayId('');
  };

  const removeSavedSet = (id: string) => {
    setSavedSets((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSaveGiftSet = () => {
    if (selectedProducts.length === 0) return;
    const targetName = recipientName.trim() || 'Private Recipient';
    let birthdayId = linkedBirthdayId || undefined;

    // Auto-create a birthday reminder if user marked a birthday right in the curator
    if (!birthdayId && quickBdayMonth && quickBdayDay && recipientName.trim()) {
      const monthNum = Number(quickBdayMonth);
      const dayNum = Math.min(Number(quickBdayDay), getDaysInMonth(monthNum));
      const newEntry: LovedOneBirthday = {
        id: `bday-${Date.now()}`,
        name: targetName,
        relationship: 'Friend',
        month: monthNum,
        day: dayNum,
        reminderDaysBefore: quickReminderDays,
        notes: `Linked from Curated Gift Set (${boxFinish})`,
        createdAt: new Date().toISOString(),
      };
      setBirthdays((prev) => [...prev, newEntry]);
      birthdayId = newEntry.id;
      setLinkedBirthdayId(newEntry.id);
    }

    const setRecord: SavedGiftSet = {
      id: `gset-${Date.now()}`,
      title: `${targetName} · ${occasion}`,
      recipientName: targetName,
      occasion,
      boxFinish,
      message: giftMessage.trim(),
      productIds: selectedProducts.map((p) => p.id),
      totalUgx: pricedTotalUgx,
      linkedBirthdayId: birthdayId,
      createdAt: new Date().toISOString(),
    };

    setSavedSets((prev) => [setRecord, ...prev]);

    if (birthdayId) {
      setBirthdays((prev) =>
        prev.map((b) => (b.id === birthdayId ? { ...b, preferredGiftSetId: setRecord.id } : b))
      );
    }

    setSaveFeedback(
      birthdayId
        ? `Saved gift set & automated birthday reminder for ${targetName}.`
        : `Saved gift set for ${targetName}.`
    );
  };

  const handleAddSetToBag = () => {
    const purchasable = selectedProducts.filter((p) => p.priceUgx !== null);
    if (purchasable.length > 0) {
      onAddItemsToBag(purchasable);
    } else if (selectedProducts.length > 0) {
      handleSendToConcierge();
    }
  };

  const handleSendToConcierge = () => {
    const itemLines = selectedProducts
      .map(
        (p) =>
          `- ${p.brand} ${p.name} (${p.priceUgx !== null ? formatPrice(p.priceUgx, currency) : 'Enquire'})`
      )
      .join('\n');
    const bdayText =
      quickBdayMonth && quickBdayDay
        ? `Birthday: ${formatBirthdayLabel(Number(quickBdayMonth), Number(quickBdayDay))}`
        : '';
    const msg = [
      `Curated Gift Set Request`,
      `Recipient: ${recipientName.trim() || 'To be confirmed'}`,
      `Occasion: ${occasion}`,
      bdayText,
      `Box Finish: ${boxFinish} (Complimentary gift wrapping)`,
      giftMessage.trim() ? `Card Note: "${giftMessage.trim()}"` : '',
      '',
      `Selected Pieces:`,
      itemLines || '(Please recommend a bespoke selection)',
    ]
      .filter(Boolean)
      .join('\n');
    onEnquire(`Curate a Gift Set · ${recipientName.trim() || occasion}`, msg);
  };

  const maxQuickDays = quickBdayMonth ? getDaysInMonth(Number(quickBdayMonth)) : 31;
  const maxNewDays = getDaysInMonth(newMonth, newYear ? Number(newYear) : 2024);

  return (
    <section
      id="boutique-lighting"
      aria-label="Curate a Gift Set and Automated Birthday Reminders"
      className="w-full bg-[#0c0a09] text-[#f5f0e6]"
    >
      {/* A. Entry to Fragrance World (Moods, Weather, Projection/Sillage, Similar for Less) */}
      <FragranceAtmosphere
        products={fragranceProducts}
        allProducts={allProducts}
        currency={currency}
        durationMs={5200}
        onSelectProduct={onSelectProduct}
        onAddToBag={onAddToBag}
        onEnquire={onEnquire}
      />


      {/* C. Curate a Gift Set & Automated Birthday Reminders */}
      <div
        id="gift-curator"
        className="max-w-[1360px] mx-auto px-6 md:px-10 py-16 md:py-22"
      >
        {/* Header & Primary Mode Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-[10.5px] font-medium tracking-[0.26em] uppercase text-[#c8ae7d]">
              Private Gift Chambers · Automated Reminders
            </p>
            <h2 className="mt-2 font-serif text-[clamp(2rem,3.2vw,2.85rem)] font-medium text-[#f5f0e6]">
              Curate a Gift Set
            </h2>
            <p className="mt-2 text-[13px] font-light text-[#bfb6a4] max-w-[58ch]">
              Compose a bespoke gift box from our illuminated chambers, mark loved ones’
              birthdays, and receive automated reminders ahead of every celebration.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Gift curator views"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === 'curate'}
              onClick={() => setStudioTab('curate')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                studioTab === 'curate'
                  ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#120d0c]'
                  : 'border-[#c8ae7d]/30 text-[#e2dacb]/85 hover:border-[#c8ae7d]/70 hover:text-[#f5f0e6]'
              }`}
            >
              <Gift className="w-3.5 h-3.5" strokeWidth={1.6} />
              Curate Set
              {selectedIds.length > 0 && (
                <span className="tabular-nums">({selectedIds.length})</span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={studioTab === 'birthdays'}
              onClick={() => setStudioTab('birthdays')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                studioTab === 'birthdays'
                  ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#120d0c]'
                  : 'border-[#c8ae7d]/30 text-[#e2dacb]/85 hover:border-[#c8ae7d]/70 hover:text-[#f5f0e6]'
              }`}
            >
              <Bell className="w-3.5 h-3.5" strokeWidth={1.6} />
              Loved Ones’ Birthdays
              {birthdays.length > 0 && (
                <span className="tabular-nums">({birthdays.length})</span>
              )}
            </button>
          </div>
        </div>

        {/* Live Automated Birthday Reminder Banner */}
        {upcomingReminders.length > 0 && (
          <div className="mb-8 border border-[#c8ae7d]/50 bg-[#1a140f] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Bell className="w-4 h-4 text-[#e8d9bb] mt-0.5 shrink-0" strokeWidth={1.7} />
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#e8d9bb]">
                  Automated Birthday Reminder
                </p>
                <p className="mt-1 text-[13px] font-light text-[#f5f0e6]">
                  {upcomingReminders.map((r, idx) => (
                    <span key={r.id}>
                      {idx > 0 && ' · '}
                      <strong className="font-medium text-[#f5f0e6]">{r.name}</strong> (
                      {formatBirthdayLabel(r.month, r.day)},{' '}
                      {formatCountdownLabel(getDaysUntilBirthday(r.month, r.day))})
                    </span>
                  ))}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => startCurateFor(upcomingReminders[0])}
                className="px-3.5 py-2 bg-[#c8ae7d] hover:bg-[#dac59b] text-[#120d0c] text-[10.5px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                Curate for {upcomingReminders[0].name}
              </button>
              <button
                type="button"
                onClick={() => downloadBirthdayIcs(upcomingReminders[0])}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#c8ae7d]/40 hover:border-[#c8ae7d] text-[#f5f0e6] text-[10.5px] tracking-[0.1em] uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
                .ics Alert
              </button>
            </div>
          </div>
        )}

        {/* TAB 1: CURATE GIFT SET */}
        {studioTab === 'curate' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
            {/* Left: Illuminated Chambers Picker */}
            <div className="xl:col-span-8">
              <div className="space-y-4 mb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#bfb6a4]"
                      strokeWidth={1.6}
                    />
                    <input
                      type="search"
                      value={productQuery}
                      onChange={(e) => {
                        setProductQuery(e.target.value);
                        setVisibleCount(9);
                      }}
                      placeholder="Search any shirt, shoe, bag, couture, or fragrance..."
                      aria-label="Search gift products"
                      className="w-full bg-[#15110e] border border-[#c8ae7d]/30 pl-9 pr-3 py-2 text-[12px] text-[#f5f0e6] placeholder:text-[#8f8578] focus:border-[#c8ae7d] focus:outline-none"
                    />
                  </div>
                  <p className="text-[11px] font-light text-[#bfb6a4] tabular-nums">
                    {filteredDisplays.length} product{filteredDisplays.length === 1 ? '' : 's'} · {selectedIds.length}/{MAX_SET_ITEMS} chosen
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter gift pieces"
                  className="flex flex-wrap items-center gap-2"
                >
                  {(
                    [
                      'All',
                      'Apparel',
                      'Fragrance',
                      'Footwear',
                      'Travel',
                      'Leather',
                      'African Apparel',
                    ] as GalleryFilter[]
                  ).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={filter === tab}
                      onClick={() => {
                        setFilter(tab);
                        setVisibleCount(9);
                      }}
                      className={`px-3.5 py-1.5 text-[10.5px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                        filter === tab
                          ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#120d0c]'
                          : 'border-[#c8ae7d]/25 text-[#e2dacb]/80 hover:border-[#c8ae7d]/60 hover:text-[#f5f0e6]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {visibleDisplays.length === 0 ? (
                <div className="border border-dashed border-[#c8ae7d]/30 bg-[#120e0c] p-10 text-center">
                  <p className="text-[13px] font-light text-[#bfb6a4]">
                    No products match &ldquo;{productQuery}&rdquo; in {filter}. Try another category or clear your search.
                  </p>
                </div>
              ) : (
                <div className="dbn-gallery-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {visibleDisplays.map((product) => (
                    <IlluminatedProductDisplay
                      key={product.id}
                      product={product}
                      currency={currency}
                      selected={selectedIds.includes(product.id)}
                      selectionDisabled={selectedIds.length >= MAX_SET_ITEMS}
                      onToggleGift={toggleGiftItem}
                      onSelect={onSelectProduct}
                    />
                  ))}
                </div>
              )}

              {filteredDisplays.length > visibleCount && (
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 12)}
                    className="px-6 py-2.5 border border-[#c8ae7d]/45 hover:border-[#c8ae7d] text-[#e8d9bb] text-[11px] font-medium tracking-[0.16em] uppercase transition-colors cursor-pointer"
                  >
                    Load More Products ({filteredDisplays.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>

            {/* Right: Docked Bespoke Gift Box Composer */}
            <aside className="xl:col-span-4 xl:sticky xl:top-24 border border-[#c8ae7d]/25 bg-[#120e0c] p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#c8ae7d]">
                    Your Curated Box
                  </p>
                  <h3 className="mt-1 font-serif text-[24px] font-medium text-[#f5f0e6]">
                    {recipientName.trim() ? `For ${recipientName.trim()}` : 'Bespoke Gift Set'}
                  </h3>
                </div>
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedIds([]);
                      setSaveFeedback(null);
                    }}
                    className="text-[10.5px] text-[#bfb6a4] hover:text-[#f5f0e6] underline underline-offset-4 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Selected Pieces */}
              {selectedProducts.length === 0 ? (
                <div className="border border-dashed border-[#c8ae7d]/25 bg-[#0e0b09] px-4 py-7 text-center">
                  <Gift className="w-5 h-5 text-[#c8ae7d]/70 mx-auto mb-2" strokeWidth={1.4} />
                  <p className="text-[12px] font-light text-[#bfb6a4]">
                    Tap any illuminated chamber on the left to add up to {MAX_SET_ITEMS} pieces
                    to your gift box.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {selectedProducts.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center gap-3 border border-white/10 bg-[#171210] p-2.5"
                    >
                      <div className="w-12 h-12 shrink-0 bg-[#f6f2ea] overflow-hidden flex items-center justify-center">
                        <AssetImage
                          src={item.image}
                          alt={item.name}
                          fit={item.imageFit === 'cover' ? 'cover' : 'contain'}
                          className={`w-full h-full ${
                            item.imageFit === 'multiply-contain' ? 'p-0.5 mix-blend-multiply' : ''
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] tracking-[0.14em] uppercase text-[#c8ae7d]/80 truncate">
                          {item.brand}
                        </p>
                        <p className="text-[12.5px] text-[#f5f0e6] truncate">{item.name}</p>
                        <p className="text-[11px] text-[#bfb6a4] tabular-nums">
                          {item.priceUgx !== null ? formatPrice(item.priceUgx, currency) : 'Enquire'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleGiftItem(item)}
                        aria-label={`Remove ${item.name}`}
                        className="w-7 h-7 flex items-center justify-center text-[#bfb6a4] hover:text-[#f5f0e6] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.6} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {/* Recipient & Optional Birthday Reminder Fields */}
              <div className="space-y-3 pt-1">
                {birthdays.length > 0 && (
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                      Link Saved Loved One
                    </label>
                    <select
                      value={linkedBirthdayId}
                      onChange={(e) => handleLinkBirthday(e.target.value)}
                      className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                    >
                      <option value="">New / Custom recipient</option>
                      {sortedBirthdays.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} — {formatBirthdayLabel(b.month, b.day)} (
                          {formatCountdownLabel(getDaysUntilBirthday(b.month, b.day))})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                      Recipient Name
                    </label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="e.g. Sarah"
                      className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12px] text-[#f5f0e6] placeholder:text-[#7c7268] focus:border-[#c8ae7d] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                      Occasion
                    </label>
                    <select
                      value={occasion}
                      onChange={(e) => setOccasion(e.target.value)}
                      className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                    >
                      {OCCASIONS.map((occ) => (
                        <option key={occ} value={occ}>
                          {occ}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Inline Birthday Marker (auto-adds to reminder tracker on Save!) */}
                {!linkedBirthdayId && (
                  <div className="border border-[#c8ae7d]/20 bg-[#171210] p-3 space-y-2">
                    <p className="text-[10px] font-medium tracking-[0.16em] uppercase text-[#c8ae7d]">
                      Mark Birthday for Automated Reminder
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <select
                        value={quickBdayMonth}
                        onChange={(e) => setQuickBdayMonth(e.target.value)}
                        aria-label="Birthday month"
                        className="bg-[#120e0c] border border-white/15 px-2 py-1.5 text-[11.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                      >
                        <option value="">Month</option>
                        {MONTHS.map((m, idx) => (
                          <option key={m} value={idx + 1}>
                            {m.slice(0, 3)}
                          </option>
                        ))}
                      </select>
                      <select
                        value={quickBdayDay}
                        onChange={(e) => setQuickBdayDay(e.target.value)}
                        aria-label="Birthday day"
                        className="bg-[#120e0c] border border-white/15 px-2 py-1.5 text-[11.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                      >
                        <option value="">Day</option>
                        {Array.from({ length: maxQuickDays }, (_, i) => i + 1).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                      <select
                        value={quickReminderDays}
                        onChange={(e) => setQuickReminderDays(Number(e.target.value))}
                        aria-label="Reminder lead time"
                        className="bg-[#120e0c] border border-white/15 px-2 py-1.5 text-[11.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                      >
                        <option value={30}>30d prior</option>
                        <option value={14}>14d prior</option>
                        <option value={7}>7d prior</option>
                        <option value={3}>3d prior</option>
                        <option value={1}>1d prior</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1.5">
                    Presentation Box Finish
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {BOX_FINISHES.map((finish) => (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => setBoxFinish(finish)}
                        className={`px-2 py-2 text-[10px] font-medium border transition-colors text-center cursor-pointer ${
                          boxFinish === finish
                            ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#120d0c]'
                            : 'border-white/15 text-[#bfb6a4] hover:border-[#c8ae7d]/60 hover:text-[#f5f0e6]'
                        }`}
                      >
                        {finish.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                    Personal Note Card
                  </label>
                  <textarea
                    rows={2}
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="Write a warm note for the handwritten ribbon card..."
                    className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12px] text-[#f5f0e6] placeholder:text-[#7c7268] focus:border-[#c8ae7d] focus:outline-none resize-none"
                  />
                </div>
              </div>

              {/* Subtotal & Actions */}
              <div className="border-t border-white/10 pt-4 space-y-2 text-[12px]">
                <div className="flex items-center justify-between text-[#bfb6a4]">
                  <span>Gift Wrapping & Card</span>
                  <span className="text-[#e8d9bb]">Complimentary</span>
                </div>
                <div className="flex items-center justify-between text-[14px] font-medium text-[#f5f0e6]">
                  <span>Curated Subtotal</span>
                  <span className="tabular-nums text-[#e8d9bb]">
                    {pricedTotalUgx > 0
                      ? `${formatPrice(pricedTotalUgx, currency)}${hasEnquireOnly ? ' + Enquire' : ''}`
                      : hasEnquireOnly
                      ? 'By Enquiry'
                      : formatPrice(0, currency)}
                  </span>
                </div>
              </div>

              {saveFeedback && (
                <div className="flex items-center gap-2 text-[11.5px] text-[#e8d9bb] border border-[#c8ae7d]/35 bg-[#1b150e] px-3 py-2">
                  <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                  <span>{saveFeedback}</span>
                </div>
              )}

              <div className="space-y-2">
                <button
                  type="button"
                  disabled={selectedProducts.length === 0}
                  onClick={handleAddSetToBag}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#c8ae7d] hover:bg-[#dac59b] disabled:bg-white/10 disabled:text-[#7c7268] text-[#120d0c] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
                  Add Gift Set to Bag
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={selectedProducts.length === 0}
                    onClick={handleSaveGiftSet}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[#c8ae7d]/40 hover:border-[#c8ae7d] disabled:border-white/10 disabled:text-[#7c7268] text-[#f5f0e6] text-[10.5px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Heart className="w-3.5 h-3.5" strokeWidth={1.6} />
                    Save Set
                  </button>
                  <button
                    type="button"
                    onClick={handleSendToConcierge}
                    className="inline-flex items-center justify-center px-3 py-2.5 border border-white/20 hover:border-[#c8ae7d]/70 text-[#f5f0e6] text-[10.5px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer"
                  >
                    Concierge
                  </button>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* TAB 2: AUTOMATED LOVED ONES' BIRTHDAYS */}
        {studioTab === 'birthdays' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Add Loved One Form */}
            <form
              onSubmit={handleAddBirthday}
              className="lg:col-span-5 border border-[#c8ae7d]/25 bg-[#120e0c] p-6 space-y-4"
            >
              <div>
                <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#c8ae7d]">
                  Automated Reminder List
                </p>
                <h3 className="mt-1 font-serif text-[24px] font-medium text-[#f5f0e6]">
                  Add a Loved One
                </h3>
                <p className="mt-1 text-[12px] font-light text-[#bfb6a4]">
                  Mark birthdays once — the app tracks every countdown automatically and exports
                  annual calendar alarms.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. David"
                    className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12.5px] text-[#f5f0e6] placeholder:text-[#7c7268] focus:border-[#c8ae7d] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                    Relationship
                  </label>
                  <select
                    value={newRelationship}
                    onChange={(e) =>
                      setNewRelationship(e.target.value as LovedOneBirthday['relationship'])
                    }
                    className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                  >
                    {RELATIONSHIPS.map((rel) => (
                      <option key={rel} value={rel}>
                        {rel}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                    Month
                  </label>
                  <select
                    value={newMonth}
                    onChange={(e) => setNewMonth(Number(e.target.value))}
                    className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-2.5 py-2 text-[12.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                  >
                    {MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                    Day
                  </label>
                  <select
                    value={Math.min(newDay, maxNewDays)}
                    onChange={(e) => setNewDay(Number(e.target.value))}
                    className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-2.5 py-2 text-[12.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                  >
                    {Array.from({ length: maxNewDays }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                    Year (Opt.)
                  </label>
                  <input
                    type="number"
                    min={1920}
                    max={new Date().getFullYear()}
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    placeholder="1992"
                    className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-2.5 py-2 text-[12.5px] text-[#f5f0e6] placeholder:text-[#7c7268] focus:border-[#c8ae7d] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                  Remind Me Automatically
                </label>
                <select
                  value={newReminderDays}
                  onChange={(e) => setNewReminderDays(Number(e.target.value))}
                  className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12.5px] text-[#f5f0e6] focus:border-[#c8ae7d] focus:outline-none"
                >
                  <option value={30}>30 days before birthday</option>
                  <option value={14}>14 days before birthday</option>
                  <option value={7}>7 days before birthday</option>
                  <option value={3}>3 days before birthday</option>
                  <option value={1}>1 day before birthday</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] tracking-[0.16em] uppercase text-[#bfb6a4] mb-1">
                  Scent or Style Notes (Optional)
                </label>
                <input
                  type="text"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Loves oud, leather accessories, EU 42"
                  className="w-full bg-[#191411] border border-[#c8ae7d]/25 px-3 py-2 text-[12.5px] text-[#f5f0e6] placeholder:text-[#7c7268] focus:border-[#c8ae7d] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full px-4 py-3 bg-[#c8ae7d] hover:bg-[#dac59b] text-[#120d0c] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                Save Birthday Reminder
              </button>

              {/* Browser Alerts Control */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <p className="text-[11px] font-light text-[#bfb6a4]">
                  {notifPermission === 'granted'
                    ? 'Browser birthday alerts enabled.'
                    : notifPermission === 'denied'
                    ? 'Browser alerts blocked in settings.'
                    : notifPermission === 'unsupported'
                    ? 'In-app & .ics reminders active.'
                    : 'Enable alerts when birthdays approach.'}
                </p>
                {notifPermission !== 'unsupported' && notifPermission !== 'denied' && (
                  <button
                    type="button"
                    onClick={requestNotifications}
                    disabled={notifPermission === 'granted'}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#c8ae7d]/35 hover:border-[#c8ae7d] disabled:opacity-60 text-[10px] font-medium tracking-[0.12em] uppercase text-[#e8d9bb] cursor-pointer whitespace-nowrap"
                  >
                    {notifPermission === 'granted' ? (
                      <>
                        <Bell className="w-3 h-3" strokeWidth={1.7} />
                        Active
                      </>
                    ) : (
                      <>
                        <BellOff className="w-3 h-3" strokeWidth={1.7} />
                        Enable Alerts
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>

            {/* Right: Sorted Upcoming Birthdays & Saved Gift Sets */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h3 className="font-serif text-[24px] font-medium text-[#f5f0e6] mb-3">
                  Upcoming Celebrations
                </h3>

                {sortedBirthdays.length === 0 ? (
                  <div className="border border-dashed border-[#c8ae7d]/25 bg-[#120e0c] px-6 py-10 text-center">
                    <Bell className="w-5 h-5 text-[#c8ae7d]/65 mx-auto mb-2" strokeWidth={1.4} />
                    <p className="text-[13px] text-[#e2dacb]">
                      No loved ones’ birthdays saved yet.
                    </p>
                    <p className="mt-1 text-[12px] font-light text-[#bfb6a4]">
                      Add your partner, friends, family, or clients on the left to start automatic
                      countdown reminders and gift pairing.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sortedBirthdays.map((entry) => {
                      const days = getDaysUntilBirthday(entry.month, entry.day);
                      const isSoon = days <= entry.reminderDaysBefore;
                      const age = getTurningAge(entry);
                      const linkedSet = entry.preferredGiftSetId
                        ? savedSets.find((s) => s.id === entry.preferredGiftSetId)
                        : undefined;
                      return (
                        <div
                          key={entry.id}
                          className={`border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            isSoon
                              ? 'border-[#c8ae7d]/60 bg-[#1a140f]'
                              : 'border-white/10 bg-[#120e0c]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <p className="font-serif text-[21px] font-medium text-[#f5f0e6]">
                                {entry.name}
                              </p>
                              <span className="text-[10.5px] tracking-[0.14em] uppercase text-[#c8ae7d]">
                                {entry.relationship}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12px] font-light text-[#bfb6a4] tabular-nums">
                              {formatBirthdayLabel(entry.month, entry.day)}
                              {age ? ` · Turning ${age}` : ''}
                              {' · '}
                              <span className={isSoon ? 'text-[#e8d9bb] font-medium' : ''}>
                                {formatCountdownLabel(days)}
                              </span>
                              {' · '}
                              Alert {entry.reminderDaysBefore}d before
                            </p>
                            {entry.notes && (
                              <p className="mt-1 text-[11.5px] font-light text-[#9c9286]">
                                {entry.notes}
                              </p>
                            )}
                            {linkedSet && (
                              <p className="mt-1 text-[11.5px] text-[#e8d9bb]">
                                Linked box: {linkedSet.title} ({linkedSet.productIds.length}{' '}
                                piece{linkedSet.productIds.length === 1 ? '' : 's'})
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => startCurateFor(entry)}
                              className="px-3 py-2 bg-[#c8ae7d] hover:bg-[#dac59b] text-[#120d0c] text-[10.5px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Curate Gift
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadBirthdayIcs(entry, linkedSet?.title)}
                              title="Download annual recurring calendar reminder"
                              className="inline-flex items-center gap-1 px-2.5 py-2 border border-[#c8ae7d]/35 hover:border-[#c8ae7d] text-[#f5f0e6] text-[10.5px] tracking-[0.08em] uppercase cursor-pointer whitespace-nowrap"
                            >
                              <CalendarPlus className="w-3.5 h-3.5" strokeWidth={1.6} />
                              .ics
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBirthday(entry.id)}
                              aria-label={`Remove ${entry.name}'s birthday`}
                              className="w-8 h-[34px] flex items-center justify-center border border-white/15 text-[#bfb6a4] hover:text-[#f5f0e6] hover:border-white/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Saved Gift Sets Archive */}
              {savedSets.length > 0 && (
                <div className="pt-4 border-t border-white/10">
                  <h3 className="font-serif text-[22px] font-medium text-[#f5f0e6] mb-3">
                    Saved Gift Sets
                  </h3>
                  <div className="space-y-2.5">
                    {savedSets.map((set) => {
                      const setProducts = set.productIds
                        .map((id) => displayPool.find((p) => p.id === id))
                        .filter((p): p is StoreProduct => Boolean(p));
                      return (
                        <div
                          key={set.id}
                          className="border border-white/10 bg-[#120e0c] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="font-serif text-[18px] text-[#f5f0e6]">{set.title}</p>
                            <p className="text-[11.5px] font-light text-[#bfb6a4] tabular-nums">
                              {set.boxFinish} · {set.productIds.length} piece
                              {set.productIds.length === 1 ? '' : 's'}
                              {set.totalUgx > 0
                                ? ` · ${formatPrice(set.totalUgx, currency)}`
                                : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const purchasable = setProducts.filter((p) => p.priceUgx !== null);
                                if (purchasable.length > 0) onAddItemsToBag(purchasable);
                              }}
                              className="px-3 py-1.5 border border-[#c8ae7d]/40 hover:border-[#c8ae7d] text-[#e8d9bb] text-[10.5px] tracking-[0.1em] uppercase cursor-pointer"
                            >
                              Add to Bag
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSavedSet(set.id)}
                              aria-label={`Delete saved gift set ${set.title}`}
                              className="w-8 h-[30px] flex items-center justify-center border border-white/15 text-[#bfb6a4] hover:text-[#f5f0e6] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
