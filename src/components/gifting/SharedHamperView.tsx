import { useEffect, useMemo } from 'react';
import { AlertCircle, ShoppingBag, Sparkles } from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type StoreProduct,
} from '../../data/storeData';
import { isShareAccessible, revalidateHamperItems } from '../../lib/giftingEngine';
import { findShareByToken, trackGiftEvent } from '../../lib/giftingStore';
import { AssetImage } from '../AssetImage';
import { FragranceMonogramPlate } from '../FragranceMonogramPlate';
import type { AppRoute } from '../../lib/router';

interface SharedHamperViewProps {
  shareToken: string;
  catalogue: StoreProduct[];
  currency: CurrencyCode;
  onAddProductsToBag: (products: StoreProduct[]) => void;
  onNavigate: (route: AppRoute, params?: Record<string, string>) => void;
}

export function SharedHamperView({
  shareToken,
  catalogue,
  currency,
  onAddProductsToBag,
  onNavigate,
}: SharedHamperViewProps) {
  const share = useMemo(() => findShareByToken(shareToken), [shareToken]);
  const access = useMemo(() => isShareAccessible(share), [share]);

  useEffect(() => {
    if (access.valid && share) {
      trackGiftEvent('gift_share_opened', {
        occasion: share.occasion,
        itemCount: share.items.length,
      });
    }
  }, [access.valid, share]);

  const revalidation = useMemo(() => {
    if (!share) return null;
    return revalidateHamperItems(
      share.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        quantity: item.quantity,
        priceSnapshotUgx: item.priceSnapshotUgx,
      })),
      catalogue
    );
  }, [share, catalogue]);

  if (!access.valid || !share || !revalidation) {
    return (
      <section className="max-w-[720px] mx-auto px-6 py-20 text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-[#4d1128] mx-auto" strokeWidth={1.5} />
        <h1 className="text-[24px] font-medium text-[#4d1128]">Link unavailable</h1>
        <p className="text-[13.5px] font-light text-[#5c4f4c]">
          {access.reason || 'This shared hamper link could not be loaded.'}
        </p>
        <p className="text-[11.5px] font-light text-[#756764]">
          Note: Share links generated on this storefront currently resolve via browser storage on the same origin until a hosted database backend is connected.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('gifts-build')}
          className="mt-2 px-6 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
        >
          Build Your Own Hamper
        </button>
      </section>
    );
  }

  const validProducts = revalidation.refreshedItems
    .map((item) => catalogue.find((p) => p.id === item.productId))
    .filter((p): p is StoreProduct => Boolean(p && p.department !== 'Residences'));

  const liveProductsSubtotal = revalidation.refreshedItems.reduce(
    (sum, item) => sum + item.unitPriceUgx * item.quantity,
    0
  );
  const liveTotal =
    liveProductsSubtotal + share.packagingCostUgx + share.personalisationCostUgx;

  return (
    <section className="max-w-[1120px] mx-auto px-4 sm:px-6 md:px-10 py-12 md:py-16 space-y-8">
      <div className="border-b border-[#e5ddd0] pb-6 text-center max-w-2xl mx-auto">
        <p className="text-[10.5px] font-medium tracking-[0.22em] uppercase text-[#756764]">
          Curated DÉBONNAIRE Gift · {share.occasion}
        </p>
        <h1 className="mt-2 text-[clamp(1.9rem,3.4vw,2.6rem)] font-medium text-[#4d1128]">
          {share.title}
        </h1>
        {share.message && (
          <blockquote className="mt-4 px-6 py-4 border-y border-[#e2d9c9] bg-[#f8f4ed] text-[14px] font-light italic text-[#3d2c30]">
            &ldquo;{share.message}&rdquo;
          </blockquote>
        )}
        <p className="mt-3 text-[11.5px] font-light text-[#756764]">
          Presented in {share.packagingName} · {share.seasonTheme}
        </p>
      </div>

      {revalidation.issues.length > 0 && (
        <div className="border border-[#c8ae7d] bg-[#f8f4ed] p-4 space-y-1.5">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4d1128]">
            Live Catalogue Update
          </p>
          {revalidation.issues.map((issue) => (
            <p key={`${issue.productId}-${issue.type}`} className="text-[12.5px] font-light text-[#4f4143]">
              {issue.detail}
            </p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {share.items.map((item) => {
          const live = revalidation.refreshedItems.find((r) => r.productId === item.productId);
          const unavailable = !live;
          return (
            <article
              key={item.productId}
              className={`border border-[#e5ddd0] bg-[#fbf9f5] p-4 flex flex-col ${
                unavailable ? 'opacity-65' : ''
              }`}
            >
              <div className="aspect-[4/5] w-full bg-[#f2ece2] overflow-hidden flex items-center justify-center">
                {item.imageFit === 'monogram' || !item.image ? (
                  <FragranceMonogramPlate brand={item.brand} name={item.name} compact />
                ) : (
                  <AssetImage
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    fit={item.imageFit === 'cover' ? 'cover' : 'contain'}
                    className={`w-full h-full ${
                      item.imageFit === 'multiply-contain' ? 'p-3 mix-blend-multiply' : ''
                    }`}
                  />
                )}
              </div>
              <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-[#756764]">
                {item.brand} · {item.department}
              </p>
              <h2 className="text-[14.5px] font-medium text-[#231117]">{item.name}</h2>
              <p className="text-[12px] font-light text-[#5c4f4c]">{item.subtitle}</p>
              {unavailable ? (
                <p className="mt-2 text-[11.5px] font-medium text-[#4d1128]">
                  Currently unavailable
                </p>
              ) : share.showPrices ? (
                <p className="mt-2 text-[13px] font-semibold text-[#4d1128] tabular-nums">
                  {formatPrice(live.unitPriceUgx, currency)}
                </p>
              ) : null}
            </article>
          );
        })}
      </div>

      <div className="border border-[#dfd6c7] bg-[#f8f4ed] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          {share.showPrices ? (
            <>
              <p className="text-[10.5px] uppercase tracking-[0.16em] text-[#756764]">
                Live Revalidated Total (incl. packaging)
              </p>
              <p className="text-[20px] font-semibold text-[#4d1128] tabular-nums">
                {formatPrice(liveTotal, currency)}
              </p>
            </>
          ) : (
            <p className="text-[13px] font-light text-[#3d2c30]">
              Prices are hidden by the curator. Ready to shop available items directly into your bag.
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={validProducts.length === 0}
            onClick={() => onAddProductsToBag(validProducts)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#4d1128] hover:bg-[#631834] disabled:opacity-40 text-[#fbf9f5] text-[11.5px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
            <span>Shop This Hamper</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('gifts-build')}
            className="inline-flex items-center gap-2 px-6 py-3 border border-[#4d1128] text-[#4d1128] hover:bg-[#fbf9f5] text-[11.5px] font-medium tracking-[0.14em] uppercase cursor-pointer"
          >
            <Sparkles className="w-4 h-4" strokeWidth={1.6} />
            <span>Customise Your Own</span>
          </button>
        </div>
      </div>
    </section>
  );
}
