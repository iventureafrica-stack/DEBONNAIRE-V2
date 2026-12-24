import { useState } from 'react';
import { Calendar, Heart, Package, Clock } from 'lucide-react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../data/storeData';
import type { StoredEnquiry, StoredOrder } from '../lib/commerceStore';
import { AssetImage } from './AssetImage';
import { FragranceMonogramPlate } from './FragranceMonogramPlate';

import type { AppRoute } from '../lib/router';

interface AccountViewProps {
  currency: CurrencyCode;
  orders: StoredOrder[];
  enquiries: StoredEnquiry[];
  wishlistedProducts: StoreProduct[];
  recentlyViewedProducts: StoreProduct[];
  onSelectProduct: (product: StoreProduct) => void;
  onRemoveWishlist: (id: string) => void;
  onNavigate?: (route: AppRoute) => void;
}

type AccountTab = 'orders' | 'enquiries' | 'wishlist' | 'recent';

export function AccountView({
  currency,
  orders,
  enquiries,
  wishlistedProducts,
  recentlyViewedProducts,
  onSelectProduct,
  onRemoveWishlist,
  onNavigate,
}: AccountViewProps) {
  const [tab, setTab] = useState<AccountTab>('orders');

  const tabs: Array<{ id: AccountTab; label: string; count: number; icon: typeof Package }> = [
    { id: 'orders', label: 'Orders', count: orders.length, icon: Package },
    { id: 'enquiries', label: 'Enquiries', count: enquiries.length, icon: Calendar },
    { id: 'wishlist', label: 'Saved Items', count: wishlistedProducts.length, icon: Heart },
    { id: 'recent', label: 'Recently Viewed', count: recentlyViewedProducts.length, icon: Clock },
  ];

  return (
    <section className="max-w-[1360px] mx-auto px-6 md:px-10 py-12 md:py-16">
      <div className="max-w-2xl mb-8">
        <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
          Client Portal
        </p>
        <h1 className="mt-2 text-[clamp(2rem,3.4vw,2.75rem)] font-medium tracking-[-0.015em] text-[#4d1128]">
          Your Account Activity
        </h1>
        <p className="mt-2 text-[13px] font-light leading-relaxed text-[#4f4143]">
          Records shown below are saved directly in this browser for your convenience. Order payments remain Pending Verification until confirmed by our desk.
        </p>
        {onNavigate && (
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('account-gift-reminders')}
              className="px-4 py-2 bg-[#13261d] text-[#fbf9f5] text-[10.5px] font-medium tracking-[0.12em] uppercase cursor-pointer"
            >
              Gift Reminders
            </button>
            <button
              type="button"
              onClick={() => onNavigate('account-saved-gifts')}
              className="px-4 py-2 border border-[#4d1128] text-[#4d1128] text-[10.5px] font-medium tracking-[0.12em] uppercase cursor-pointer"
            >
              Saved Hampers
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-[#e5ddd0] pb-4 mb-8">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                active
                  ? 'bg-[#4d1128] text-[#fbf9f5]'
                  : 'border border-[#d9cebc] text-[#4f4143] hover:border-[#4d1128]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
              <span>{item.label}</span>
              <span className="tabular-nums opacity-80">({item.count})</span>
            </button>
          );
        })}
      </div>

      {tab === 'orders' && (
        orders.length === 0 ? (
          <div className="border border-[#e5ddd0] bg-[#f6f2ea] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
            You have not submitted any retail order requests from this device yet.
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.reference} className="border border-[#e5ddd0] bg-[#fbf9f5] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ece5d9]">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4d1128] tabular-nums">
                      {order.reference}
                    </p>
                    <p className="text-[11.5px] font-light text-[#756764]">
                      {new Date(order.createdAt).toLocaleString()} · {order.deliveryMethod} · {order.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-medium tracking-[0.1em] uppercase text-[#231117]">
                      {order.status}
                    </p>
                    <p className="text-[14px] font-semibold text-[#4d1128] tabular-nums">
                      {formatPrice(order.totalUgx, currency)}
                    </p>
                  </div>
                </div>
                <div className="space-y-1.5 text-[12.5px] text-[#4f4143]">
                  {order.items.map((i) => (
                    <div key={`${order.reference}-${i.productId}`} className="flex justify-between gap-4">
                      <span className="truncate">
                        {i.quantity} × {i.brand} — {i.name}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatPrice(i.unitPriceUgx * i.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'enquiries' && (
        enquiries.length === 0 ? (
          <div className="border border-[#e5ddd0] bg-[#f6f2ea] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
            No stay or private concierge enquiries have been submitted from this device yet.
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div key={enq.reference} className="border border-[#e5ddd0] bg-[#fbf9f5] p-5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#4d1128] tabular-nums">
                    {enq.reference} · {enq.type}
                  </p>
                  <span className="text-[11px] text-[#756764]">
                    {new Date(enq.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-[14.5px] font-medium text-[#231117]">{enq.subject}</p>
                {enq.checkIn && enq.checkOut && (
                  <p className="text-[12px] text-[#4f4143]">
                    Dates: {enq.checkIn} → {enq.checkOut} · {enq.guests || 2} guests
                  </p>
                )}
                {enq.message && (
                  <p className="text-[12.5px] font-light text-[#5c4f4c]">{enq.message}</p>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'wishlist' && (
        wishlistedProducts.length === 0 ? (
          <div className="border border-[#e5ddd0] bg-[#f6f2ea] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
            No saved pieces yet. Tap the heart icon on any item to keep it here.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {wishlistedProducts.map((p) => (
              <div key={p.id} className="border border-[#e5ddd0] bg-[#fbf9f5] p-3 flex flex-col">
                <button
                  type="button"
                  onClick={() => onSelectProduct(p)}
                  className="aspect-[4/5] w-full bg-[#f2ece2] overflow-hidden flex items-center justify-center cursor-pointer"
                >
                  {p.imageFit === 'monogram' || !p.image ? (
                    <FragranceMonogramPlate brand={p.brand} name={p.name} compact />
                  ) : (
                    <AssetImage
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      fit={p.imageFit === 'cover' ? 'cover' : 'contain'}
                      className={`w-full h-full ${p.imageFit === 'multiply-contain' ? 'p-3 mix-blend-multiply' : ''}`}
                    />
                  )}
                </button>
                <p className="mt-2.5 text-[10px] uppercase tracking-[0.14em] text-[#756764] truncate">
                  {p.brand}
                </p>
                <button
                  type="button"
                  onClick={() => onSelectProduct(p)}
                  className="text-left text-[13.5px] font-medium text-[#231117] hover:text-[#4d1128] truncate cursor-pointer"
                >
                  {p.name}
                </button>
                <p className="text-[12px] font-semibold text-[#4d1128] mt-1 tabular-nums">
                  {p.department === 'Residences'
                    ? 'Stay Enquiry'
                    : p.priceUgx !== null
                    ? formatPrice(p.priceUgx, currency)
                    : 'Private Enquiry'}
                </p>
                <button
                  type="button"
                  onClick={() => onRemoveWishlist(p.id)}
                  className="mt-2 text-left text-[11px] text-[#756764] hover:text-[#4d1128] underline underline-offset-4 cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'recent' && (
        recentlyViewedProducts.length === 0 ? (
          <div className="border border-[#e5ddd0] bg-[#f6f2ea] p-10 text-center text-[13px] font-light text-[#5c4f4c]">
            Items you open will appear here for quick reference.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewedProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProduct(p)}
                className="text-left border border-[#e5ddd0] hover:border-[#4d1128] bg-[#fbf9f5] p-3 flex flex-col cursor-pointer transition-colors"
              >
                <div className="aspect-[4/5] w-full bg-[#f2ece2] overflow-hidden flex items-center justify-center">
                  {p.imageFit === 'monogram' || !p.image ? (
                    <FragranceMonogramPlate brand={p.brand} name={p.name} compact />
                  ) : (
                    <AssetImage
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      fit={p.imageFit === 'cover' ? 'cover' : 'contain'}
                      className={`w-full h-full ${p.imageFit === 'multiply-contain' ? 'p-3 mix-blend-multiply' : ''}`}
                    />
                  )}
                </div>
                <p className="mt-2.5 text-[10px] uppercase tracking-[0.14em] text-[#756764] truncate">
                  {p.brand}
                </p>
                <p className="text-[13.5px] font-medium text-[#231117] truncate">{p.name}</p>
              </button>
            ))}
          </div>
        )
      )}
    </section>
  );
}
