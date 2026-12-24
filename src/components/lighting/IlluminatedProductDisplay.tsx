import { useState } from 'react';
import { Check, Eye, Gift, Plus } from 'lucide-react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../../data/storeData';
import { AssetImage } from '../AssetImage';
import { FragranceMonogramPlate } from '../FragranceMonogramPlate';

interface IlluminatedProductDisplayProps {
  product: StoreProduct;
  currency: CurrencyCode;
  selected?: boolean;
  selectionDisabled?: boolean;
  onToggleGift?: (product: StoreProduct) => void;
  onSelect: (product: StoreProduct) => void;
}

export function IlluminatedProductDisplay({
  product,
  currency,
  selected = false,
  selectionDisabled = false,
  onToggleGift,
  onSelect,
}: IlluminatedProductDisplayProps) {
  const [tappedLit, setTappedLit] = useState(false);

  const handlePrimaryClick = () => {
    if (onToggleGift) {
      if (!selected && selectionDisabled) return;
      onToggleGift(product);
      return;
    }
    onSelect(product);
  };

  return (
    <div
      data-lit={tappedLit || selected ? 'true' : 'false'}
      onTouchStart={() => setTappedLit(true)}
      onMouseLeave={() => setTappedLit(false)}
      className={`dbn-chamber group relative w-full text-left flex flex-col overflow-hidden transition-colors ${
        selected ? 'ring-1 ring-[#e8d9bb] bg-[#16110e]' : ''
      }`}
    >
      {/* Display Chamber Interior (fixed aspect ratio prevents CLS) */}
      <button
        type="button"
        onClick={handlePrimaryClick}
        aria-pressed={onToggleGift ? selected : undefined}
        aria-label={
          onToggleGift
            ? selected
              ? `Remove ${product.name} from gift set`
              : `Add ${product.name} to gift set`
            : `Inspect ${product.brand} ${product.name}`
        }
        className={`relative aspect-[4/4.5] w-full flex flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-[#171210] via-[#1f1814] to-[#0f0c0a] pt-9 px-5 pb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] ${
          !selected && selectionDisabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
        }`}
      >
        {/* Physical Trim Recess Shadows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_24px_45px_rgba(0,0,0,0.75),inset_12px_0_26px_rgba(0,0,0,0.55),inset_-12px_0_26px_rgba(0,0,0,0.55)]"
        />

        {/* Small Overhead Lamp Source & Halo */}
        <div
          aria-hidden="true"
          className="dbn-chamber-lamp pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 flex flex-col items-center z-20"
        >
          <span className="block w-14 h-[3px] rounded-b-full bg-[#f8e7c2] shadow-[0_0_18px_rgba(244,223,180,0.9)]" />
          <span
            className="block w-36 h-12 -mt-2 rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at top, rgba(244,223,180,0.52), rgba(200,174,125,0.14) 52%, transparent 78%)',
              filter: 'blur(6px)',
            }}
          />
        </div>

        {/* Elliptical Spotlight Pool & Subtle Beam */}
        <div
          aria-hidden="true"
          className="dbn-chamber-beam pointer-events-none absolute inset-0 z-10"
          style={{
            background: selected
              ? 'radial-gradient(ellipse 72% 76% at 50% 6%, rgba(244,220,164,0.62) 0%, rgba(200,162,102,0.26) 40%, transparent 78%)'
              : 'radial-gradient(ellipse 68% 72% at 50% 6%, rgba(240,210,152,0.46) 0%, rgba(200,162,102,0.18) 38%, transparent 76%)',
          }}
        />

        {/* Top-right selection state indicator */}
        {onToggleGift && selected && (
          <span className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 bg-[#c8ae7d] text-[#120d0c] px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.12em] uppercase">
            <Check className="w-3 h-3" strokeWidth={2.2} />
            In Set
          </span>
        )}

        {/* Actual Unmodified Product Artwork on Luminous Pedestal */}
        <div className="dbn-chamber-object relative z-10 w-[86%] flex-1 min-h-0 max-h-full bg-[#f7f4ee] border border-[#e8d9bb]/35 shadow-[0_18px_36px_rgba(0,0,0,0.62)] flex items-center justify-center overflow-hidden mb-2.5">
          {product.imageFit === 'monogram' || !product.image ? (
            <FragranceMonogramPlate brand={product.brand} name={product.name} compact />
          ) : product.imageFit === 'cover' ? (
            <AssetImage
              src={product.image}
              alt={`${product.brand} ${product.name}`}
              fit="cover"
              objectPosition={product.objectPosition || 'center center'}
              loading="lazy"
              className="w-full h-full"
            />
          ) : (
            <div className="w-full h-full p-6 sm:p-7 flex items-center justify-center overflow-hidden">
              <AssetImage
                src={product.image}
                alt={`${product.brand} ${product.name}`}
                fit="contain"
                objectPosition="center center"
                loading="lazy"
                className={`w-[82%] h-[82%] max-w-full max-h-full ${
                  product.imageFit === 'multiply-contain' ? 'mix-blend-multiply' : ''
                }`}
              />
            </div>
          )}
        </div>

        {/* Shelf & Contact Shadow Plane */}
        <div
          aria-hidden="true"
          className="relative z-10 w-full h-3 shrink-0 rounded-sm"
          style={{ background: 'var(--dbn-shelf-bg)' }}
        >
          <span className="block mx-auto w-[72%] h-[1px] bg-[#c8ae7d]/35" />
        </div>
      </button>

      {/* Clean Editorial Label Footer + Gift Set / Inspect Actions */}
      <div className="p-4 bg-[#120e0c] border-t border-[#c8ae7d]/15 flex flex-col gap-1 flex-1 justify-between">
        <div>
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#c8ae7d]/85 truncate">
            {product.brand}
          </p>
          <h3 className="font-serif text-[18px] font-medium text-[#f5f0e6] truncate">
            {product.name}
          </h3>
          <div className="flex items-center justify-between gap-2 mt-0.5">
            <p className="text-[11px] font-light text-[#bfb6a4]/80 truncate">
              {product.subtitle}
            </p>
            <p className="text-[11.5px] font-medium text-[#e8d9bb] tabular-nums shrink-0">
              {product.priceUgx !== null ? formatPrice(product.priceUgx, currency) : 'Enquire'}
            </p>
          </div>
        </div>

        {onToggleGift && (
          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrimaryClick}
              disabled={!selected && selectionDisabled}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-medium tracking-[0.1em] uppercase border transition-colors whitespace-nowrap ${
                selected
                  ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#120d0c] hover:bg-[#dac59b] cursor-pointer'
                  : selectionDisabled
                  ? 'border-white/10 text-[#8a8175] cursor-not-allowed'
                  : 'border-[#c8ae7d]/35 text-[#f5f0e6] hover:border-[#c8ae7d] hover:text-[#e8d9bb] cursor-pointer'
              }`}
            >
              {selected ? (
                <>
                  <Gift className="w-3 h-3" strokeWidth={1.8} />
                  Remove
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3" strokeWidth={1.8} />
                  Add to Set
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelect(product)}
              aria-label={`Inspect details for ${product.name}`}
              className="w-8 h-[30px] flex items-center justify-center border border-white/15 text-[#bfb6a4] hover:border-[#c8ae7d]/60 hover:text-[#f5f0e6] transition-colors cursor-pointer shrink-0"
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
