import { useMemo, useState } from 'react';
import { BarChart3, Check, ShieldAlert, Sliders } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../../data/storeData';
import {
  GIFT_OCCASIONS,
  type CorporateGiftEnquiry,
  type GiftAdminConfig,
  type GiftOccasion,
} from '../../lib/giftingTypes';
import {
  loadAdminConfig,
  loadCorporateEnquiries,
  loadGiftEvents,
  saveAdminConfig,
  updateCorporateEnquiryStatus,
} from '../../lib/giftingStore';
import type { StoredOrder } from '../../lib/commerceStore';

interface GiftAdminViewProps {
  currency: CurrencyCode;
  orders: StoredOrder[];
}

export function GiftAdminView({ currency, orders }: GiftAdminViewProps) {
  const [config, setConfig] = useState<GiftAdminConfig>(() => loadAdminConfig());
  const [savedFlag, setSavedFlag] = useState(false);
  const [enquiries, setEnquiries] = useState<CorporateGiftEnquiry[]>(() =>
    loadCorporateEnquiries()
  );
  const events = useMemo(() => loadGiftEvents(), []);

  const funnelCounts = useMemo(() => {
    const map = new Map<string, number>();
    events.forEach((e) => map.set(e.name, (map.get(e.name) || 0) + 1));
    return map;
  }, [events]);

  const weightSum =
    config.weights.occasion +
    config.weights.recipient +
    config.weights.compatibility +
    config.weights.budgetFit +
    config.weights.seasonal +
    config.weights.diversity;

  const toggleOccasion = (occ: GiftOccasion) => {
    setConfig((prev) => ({
      ...prev,
      activeOccasions: prev.activeOccasions.includes(occ)
        ? prev.activeOccasions.filter((x) => x !== occ)
        : [...prev.activeOccasions, occ],
    }));
  };

  const handleSaveConfig = () => {
    saveAdminConfig(config);
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 2400);
  };

  const handleStatusChange = (id: string, status: CorporateGiftEnquiry['status']) => {
    setEnquiries(updateCorporateEnquiryStatus(id, status));
  };

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 md:py-14 space-y-10">
      <div className="border-b border-[#e5ddd0] pb-6 space-y-3">
        <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
          Internal Merchandising Console
        </p>
        <h1 className="text-[clamp(1.8rem,3.4vw,2.6rem)] font-medium text-[#4d1128]">
          Smart Gifting Administration
        </h1>
        <div className="border border-[#c8ae7d] bg-[#f8f4ed] px-4 py-3 flex items-start gap-2.5 text-[12px] text-[#3d2c30]">
          <ShieldAlert className="w-4 h-4 text-[#4d1128] shrink-0 mt-0.5" strokeWidth={1.6} />
          <p className="font-light">
            <strong className="font-semibold">Production Auth Boundary:</strong> This console currently saves settings to browser storage for preview purposes. Before production launch, restrict <code className="text-[11px]">/admin/gifting</code> behind server-side role-based access control backed by the <code className="text-[11px]">001_smart_gifting.sql</code> schema.
          </p>
        </div>
      </div>

      {/* Anonymised Funnel Analytics */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-[#4d1128]">
          <BarChart3 className="w-4 h-4" strokeWidth={1.6} />
          <h2 className="text-[14px] font-semibold tracking-[0.12em] uppercase">
            PII-Free Gifting Funnel ({events.length} recorded events)
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {[
            ['gift_builder_started', 'Builder Started'],
            ['gift_recommendations_generated', 'Proposals Built'],
            ['gift_hamper_customised', 'Customised'],
            ['gift_hamper_saved', 'Saved'],
            ['gift_hamper_shared', 'Shared'],
            ['gift_share_opened', 'Shares Opened'],
            ['gift_hamper_added_to_bag', 'Added to Bag'],
            ['gift_checkout_started', 'Checkout Started'],
            ['gift_reminder_created', 'Reminders Created'],
            ['gift_reorder_completed', 'Reorders'],
          ].map(([key, label]) => (
            <div key={key} className="border border-[#e5ddd0] bg-[#fbf9f5] p-4">
              <p className="text-[10px] uppercase tracking-[0.12em] text-[#756764]">{label}</p>
              <p className="mt-1 text-[22px] font-semibold text-[#4d1128] tabular-nums">
                {funnelCounts.get(key) || 0}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Configuration */}
      <div className="border border-[#e5ddd0] bg-[#fbf9f5] p-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ece5d9] pb-4">
          <div className="flex items-center gap-2 text-[#4d1128]">
            <Sliders className="w-4 h-4" strokeWidth={1.6} />
            <h2 className="text-[16px] font-medium">Engine Configuration</h2>
          </div>
          <button
            type="button"
            onClick={handleSaveConfig}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            {savedFlag && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
            <span>{savedFlag ? 'Saved Locally' : 'Save Settings'}</span>
          </button>
        </div>

        {/* Occasions */}
        <div>
          <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764] mb-2.5">
            Active Occasions
          </p>
          <div className="flex flex-wrap gap-2">
            {GIFT_OCCASIONS.map((occ) => {
              const active = config.activeOccasions.includes(occ);
              return (
                <button
                  key={occ}
                  type="button"
                  onClick={() => toggleOccasion(occ)}
                  className={`px-3 py-1.5 text-[11.5px] border cursor-pointer ${
                    active
                      ? 'bg-[#13261d] border-[#13261d] text-[#fbf9f5]'
                      : 'border-[#d6cab7] text-[#756764]'
                  }`}
                >
                  {occ}
                </button>
              );
            })}
          </div>
        </div>

        {/* Weights */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
              Recommendation Scoring Weights
            </p>
            <span className="text-[11.5px] font-medium text-[#4d1128] tabular-nums">
              Total: {Math.round(weightSum * 100)}%
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(Object.keys(config.weights) as Array<keyof GiftAdminConfig['weights']>).map((k) => (
              <label key={k} className="block space-y-1 text-[12px] text-[#3d2c30]">
                <div className="flex justify-between">
                  <span className="capitalize">{k}</span>
                  <span className="tabular-nums font-medium">
                    {Math.round(config.weights[k] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.5}
                  step={0.05}
                  value={config.weights[k]}
                  onChange={(e) =>
                    setConfig((prev) => ({
                      ...prev,
                      weights: { ...prev.weights, [k]: Number(e.target.value) },
                    }))
                  }
                  className="w-full accent-[#4d1128]"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Packaging */}
        <div className="space-y-3">
          <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
            Packaging Options &amp; Fees (UGX)
          </p>
          <div className="space-y-2.5">
            {config.packagingOptions.map((pkg, idx) => (
              <div
                key={pkg.id}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center border border-[#ece5d9] p-3"
              >
                <p className="text-[13px] font-medium text-[#231117]">{pkg.name}</p>
                <label className="text-[11px] text-[#756764]">
                  Box fee
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={pkg.costUgx}
                    onChange={(e) => {
                      const next = [...config.packagingOptions];
                      next[idx] = { ...pkg, costUgx: Math.max(0, Number(e.target.value)) };
                      setConfig({ ...config, packagingOptions: next });
                    }}
                    className="mt-0.5 w-full bg-[#f8f4ed] border border-[#d6cab7] px-2.5 py-1 text-[12px] text-[#231117] tabular-nums"
                  />
                </label>
                <label className="text-[11px] text-[#756764]">
                  Card fee
                  <input
                    type="number"
                    min={0}
                    step={5000}
                    value={pkg.personalisationCostUgx}
                    onChange={(e) => {
                      const next = [...config.packagingOptions];
                      next[idx] = {
                        ...pkg,
                        personalisationCostUgx: Math.max(0, Number(e.target.value)),
                      };
                      setConfig({ ...config, packagingOptions: next });
                    }}
                    className="mt-0.5 w-full bg-[#f8f4ed] border border-[#d6cab7] px-2.5 py-1 text-[12px] text-[#231117] tabular-nums"
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-[12px] text-[#3d2c30] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pkg.available}
                    onChange={(e) => {
                      const next = [...config.packagingOptions];
                      next[idx] = { ...pkg, available: e.target.checked };
                      setConfig({ ...config, packagingOptions: next });
                    }}
                    className="accent-[#4d1128]"
                  />
                  <span>Active</span>
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Reminder Template */}
        <div className="space-y-2.5">
          <p className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#756764]">
            Reminder Copy Template
          </p>
          <input
            type="text"
            value={config.reminderTemplates.defaultHeadline}
            onChange={(e) =>
              setConfig({
                ...config,
                reminderTemplates: {
                  ...config.reminderTemplates,
                  defaultHeadline: e.target.value,
                },
              })
            }
            className="w-full bg-[#f8f4ed] border border-[#d6cab7] px-3.5 py-2 text-[13px]"
          />
          <textarea
            rows={2}
            value={config.reminderTemplates.defaultBody}
            onChange={(e) =>
              setConfig({
                ...config,
                reminderTemplates: { ...config.reminderTemplates, defaultBody: e.target.value },
              })
            }
            className="w-full bg-[#f8f4ed] border border-[#d6cab7] px-3.5 py-2 text-[13px]"
          />
        </div>
      </div>

      {/* Corporate Gifting Enquiries */}
      <div className="space-y-3">
        <h2 className="text-[16px] font-medium text-[#231117]">
          Corporate Gifting Enquiries ({enquiries.length})
        </h2>
        {enquiries.length === 0 ? (
          <p className="border border-[#e5ddd0] bg-[#fbf9f5] p-6 text-[13px] font-light text-[#5c4f4c]">
            No corporate gifting enquiries submitted from this browser yet.
          </p>
        ) : (
          <div className="space-y-3">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="border border-[#e5ddd0] bg-[#fbf9f5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#756764]">
                    {enq.id} · {enq.occasion}
                  </p>
                  <h3 className="text-[15px] font-medium text-[#231117]">
                    {enq.companyName} — {enq.contactName}
                  </h3>
                  <p className="text-[12px] font-light text-[#4f4143] tabular-nums">
                    {enq.quantity} units × {formatPrice(enq.budgetPerGiftUgx, currency)} · {enq.email}
                  </p>
                </div>
                <select
                  value={enq.status}
                  onChange={(e) =>
                    handleStatusChange(enq.id, e.target.value as CorporateGiftEnquiry['status'])
                  }
                  aria-label={`Status for ${enq.companyName}`}
                  className="bg-[#f8f4ed] border border-[#d6cab7] px-3 py-1.5 text-[12px]"
                >
                  <option value="New">New</option>
                  <option value="Reviewed">Reviewed</option>
                  <option value="Quoted">Quoted</option>
                </select>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Orders Snapshot */}
      <div className="space-y-3">
        <h2 className="text-[16px] font-medium text-[#231117]">
          Recent Retail Orders ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="border border-[#e5ddd0] bg-[#fbf9f5] p-6 text-[13px] font-light text-[#5c4f4c]">
            No retail orders logged from this browser yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {orders.slice(0, 8).map((o) => (
              <div
                key={o.reference}
                className="border border-[#e5ddd0] bg-[#fbf9f5] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
              >
                <span className="font-medium text-[#4d1128] tabular-nums">{o.reference}</span>
                <span className="text-[#5c4f4c]">{o.items.length} line item(s)</span>
                <span className="font-semibold text-[#231117] tabular-nums">
                  {formatPrice(o.totalUgx, currency)}
                </span>
                <span className="text-[11px] uppercase tracking-[0.1em] text-[#756764]">
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
