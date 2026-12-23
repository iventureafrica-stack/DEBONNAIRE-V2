import { Heart, Share2, Check } from 'lucide-react';
import { useState } from 'react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../data/storeData';
import { AssetImage } from './AssetImage';
import { FragranceMonogramPlate } from './FragranceMonogramPlate';

interface ProductCardProps {
  product: StoreProduct;
  currency: CurrencyCode;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onSelect: (product: StoreProduct) => void;
  onEnquire?: (subject: string) => void;
}

export function ProductCard({
  product,
  currency,
  isWishlisted,
  onToggleWishlist,
  onSelect,
  onEnquire,
}: ProductCardProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `${product.brand} — ${product.name} | DÉBONNAIRE`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleHeart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product.id);
  };

  return (
    <article className="group flex flex-col h-full">
      {/* Warm Sand-Ivory Product Image Frame */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(product);
          }
        }}
        className="relative aspect-[4/4.3] w-full bg-[#f2ece2] overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4d1128]"
      >
        {product.imageFit === 'multiply-contain' ? (
          <div className="w-full h-full flex items-center justify-center p-7 sm:p-8 overflow-hidden">
            <AssetImage
              src={product.image}
              alt={`${product.brand} ${product.name}`}
              fit="contain"
              objectPosition="center center"
              loading="lazy"
              className="w-[82%] h-[82%] max-w-full max-h-full mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
        ) : product.imageFit === 'monogram' || !product.image ? (
          <FragranceMonogramPlate
            brand={product.brand}
            name={product.name}
            subtitle={product.subtitle}
          />
        ) : product.imageFit === 'card' ? (
          <div className="w-full h-full flex items-center justify-center p-2.5 bg-[#221017]">
            <AssetImage
              src={product.image}
              alt={product.name}
              fit="contain"
              loading="lazy"
              className="w-full h-auto rounded-md shadow-lg transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </div>
        ) : (
          <AssetImage
            src={product.image}
            alt={product.name}
            objectPosition={product.objectPosition || 'center center'}
            loading="lazy"
            className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}

        {/* Top-right Share & Wishlist circular icons matching screenshot */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={handleShare}
            aria-label={copied ? 'Copied product details' : `Share ${product.name}`}
            className="w-7 h-7 rounded-full bg-[#fbf9f5]/92 border border-[#e2d9c9] flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-[#4d1128]" strokeWidth={1.75} />
            ) : (
              <Share2 className="w-3.5 h-3.5" strokeWidth={1.4} />
            )}
          </button>
          <button
            type="button"
            onClick={handleHeart}
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={isWishlisted}
            className="w-7 h-7 rounded-full bg-[#fbf9f5]/92 border border-[#e2d9c9] flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <Heart
              className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#4d1128] text-[#4d1128]' : ''}`}
              strokeWidth={1.4}
            />
          </button>
        </div>
      </div>

      {/* Clean Unboxed Card Metadata */}
      <div className="pt-3.5 flex flex-col flex-1">
        <p className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#756764] truncate">
          {product.brand}
        </p>
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left font-serif text-[16px] font-medium leading-snug text-[#231117] hover:text-[#4d1128] transition-colors cursor-pointer"
        >
          {product.name}
        </button>
        <p className="mt-0.5 text-[11px] font-light text-[#756764] truncate">
          {product.subtitle}
        </p>

        <div className="mt-auto pt-2.5">
          {product.priceUgx !== null ? (
            <p className="text-[12px] font-semibold tracking-[0.02em] text-[#231117] tabular-nums">
              {product.pricePrefix ? `${product.pricePrefix} ` : ''}
              {formatPrice(product.priceUgx, currency)}
            </p>
          ) : (
            <button
              type="button"
              onClick={() =>
                onEnquire
                  ? onEnquire(`${product.name} (${product.brand})`)
                  : onSelect(product)
              }
              className="text-[11px] font-medium tracking-[0.06em] text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
            >
              Enquire
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
