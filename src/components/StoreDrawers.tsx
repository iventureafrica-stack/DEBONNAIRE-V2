import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Link2,
  Minus,
  Plus,
  Ruler,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  formatPrice,
  type CurrencyCode,
  type JournalArticle,
  type StoreProduct,
} from '../data/storeData';
import {
  generateReference,
  recordEvent,
  saveOrder,
  type PaymentMethod,
  type StoredOrder,
} from '../lib/commerceStore';
import { AssetImage } from './AssetImage';
import { FragranceMonogramPlate } from './FragranceMonogramPlate';
import { HeroFilmBanner } from './HeroFilmBanner';

export interface BagItem {
  product: StoreProduct;
  quantity: number;
}

const DELIVERY_OPTIONS: Array<{
  id: StoredOrder['deliveryMethod'];
  label: string;
  eta: string;
  feeUgx: number;
}> = [
  { id: 'Kampala Courier', label: 'Kampala Courier', eta: '1–2 business days', feeUgx: 15000 },
  { id: 'Uganda Regional', label: 'Uganda Regional Dispatch', eta: '2–4 business days', feeUgx: 35000 },
  { id: 'East Africa Dispatch', label: 'East Africa (Kigali / Nairobi)', eta: '3–6 business days', feeUgx: 95000 },
  { id: 'Showroom Pickup', label: 'Showroom Collection', eta: 'Ready on confirmation', feeUgx: 0 },
];

const PAYMENT_OPTIONS: Array<{ id: PaymentMethod; label: string; note: string }> = [
  {
    id: 'MTN MoMo',
    label: 'MTN Mobile Money',
    note: 'Pay via MoMo Pay instructions sent after concierge stock confirmation.',
  },
  {
    id: 'Airtel Money',
    label: 'Airtel Money',
    note: 'Manual merchant reference verified before dispatch.',
  },
  {
    id: 'Bank Transfer',
    label: 'Bank Transfer',
    note: 'Pro-forma invoice issued with bank details.',
  },
  {
    id: 'Card on Request',
    label: 'Card Payment Link',
    note: 'Secure payment link issued once availability is confirmed.',
  },
];

export function ProductDetailModal({
  product,
  currency,
  isWishlisted,
  relatedProducts = [],
  recentlyViewedProducts = [],
  onSelectProduct,
  onToggleWishlist,
  onAddToBag,
  onEnquire,
  onRequestStay,
  onOpenSizingGuide,
  onClose,
}: {
  product: StoreProduct | null;
  currency: CurrencyCode;
  isWishlisted: boolean;
  relatedProducts?: StoreProduct[];
  recentlyViewedProducts?: StoreProduct[];
  onSelectProduct?: (product: StoreProduct) => void;
  onToggleWishlist: (id: string) => void;
  onAddToBag: (product: StoreProduct) => void;
  onEnquire: (subject: string) => void;
  onRequestStay?: (product: StoreProduct) => void;
  onOpenSizingGuide: (tab: 'tailoring' | 'footwear', productName: string) => void;
  onClose: () => void;
}) {
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setActiveMediaIndex(0);
    setCopiedLink(false);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const isResidence = product.department === 'Residences';
  const mediaSlides: Array<{ src: string; fit: StoreProduct['imageFit'] }> =
    product.image
      ? [
          { src: product.image, fit: product.imageFit },
          ...(product.gallery || [])
            .map((g, idx) => ({
              src: g,
              fit: product.galleryFits?.[idx] || 'cover',
            }))
            .filter((slide) => slide.src !== product.image),
        ]
      : [];
  const activeSlide = mediaSlides[activeMediaIndex] || mediaSlides[0];

  const categoryNote =
    product.department === 'Fragrance'
      ? 'Authentic house supply · Stored climate-controlled · Sealed presentation'
      : product.department === 'Apparel' || product.department === 'African Apparel' || product.department === 'Couture'
      ? 'Sizing guidance available · Exchange eligible before alteration'
      : product.department === 'Footwear' || product.department === 'Travel' || product.department === 'Leather'
      ? 'Protective dust bag included · Inspection on delivery available'
      : 'Stay enquiry handled separately from physical product checkout';

  const handleCopyLink = () => {
    const baseRoute = isResidence
      ? 'residences'
      : product.department === 'Fragrance'
      ? 'fragrances'
      : product.department === 'Apparel' || product.department === 'African Apparel' || product.department === 'Couture'
      ? 'apparel'
      : 'accessories';
    const url = `${window.location.origin}${window.location.pathname}#/${baseRoute}?product=${encodeURIComponent(product.id)}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[960px] max-h-[92vh] overflow-y-auto bg-[#fbf9f5] border border-[#e2d9c9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="sticky top-3 float-right mr-3 mt-3 z-20 w-9 h-9 flex items-center justify-center bg-[#fbf9f5]/95 border border-[#e2d9c9] text-[#231117] hover:text-[#4d1128] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 clear-both -mt-12">
          <div className="md:col-span-6 bg-[#f2ece2] flex flex-col justify-between min-h-[340px]">
            <div className="flex-1 flex items-center justify-center min-h-[340px]">
              {activeSlide?.fit === 'multiply-contain' ? (
                <div className="p-8 sm:p-10 w-full h-full flex items-center justify-center overflow-hidden">
                  <AssetImage
                    src={activeSlide.src}
                    alt={product.name}
                    fit="contain"
                    className="w-[84%] h-[84%] max-w-full max-h-full mix-blend-multiply"
                  />
                </div>
              ) : !activeSlide || activeSlide.fit === 'monogram' ? (
                <div className="w-full h-full min-h-[340px]">
                  <FragranceMonogramPlate
                    brand={product.brand}
                    name={product.name}
                    subtitle={product.subtitle}
                  />
                </div>
              ) : activeSlide.fit === 'card' ? (
                <div className="p-4 w-full h-full flex items-center justify-center bg-[#231017]">
                  <AssetImage
                    src={activeSlide.src}
                    alt={product.name}
                    fit="contain"
                    className="w-full max-w-[420px] h-auto rounded-lg shadow-xl"
                  />
                </div>
              ) : (
                <AssetImage
                  src={activeSlide.src}
                  alt={product.name}
                  objectPosition={product.objectPosition || 'center center'}
                  className="w-full h-full min-h-[340px]"
                />
              )}
            </div>

            {mediaSlides.length > 1 && (
              <div className="flex items-center gap-2 p-3 bg-[#ebe4d7]/80 border-t border-[#ded5c5] overflow-x-auto">
                {mediaSlides.map((slide, idx) => (
                  <button
                    key={`${slide.src}-${idx}`}
                    type="button"
                    onClick={() => setActiveMediaIndex(idx)}
                    aria-label={`View image ${idx + 1} of ${product.name}`}
                    className={`w-14 h-14 shrink-0 overflow-hidden border transition-all cursor-pointer ${
                      idx === activeMediaIndex
                        ? 'border-[#4d1128] ring-1 ring-[#4d1128]'
                        : 'border-[#d6cab7] opacity-75 hover:opacity-100'
                    } ${slide.fit === 'multiply-contain' ? 'bg-[#fbf9f5] p-1.5' : 'bg-[#1c0c12]'}`}
                  >
                    <AssetImage
                      src={slide.src}
                      alt={`${product.name} view ${idx + 1}`}
                      fit={slide.fit === 'multiply-contain' ? 'contain' : 'cover'}
                      objectPosition={product.objectPosition || 'center center'}
                      className={`w-full h-full ${slide.fit === 'multiply-contain' ? 'mix-blend-multiply' : ''}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-6 p-6 sm:p-9 pt-8 md:pt-12 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                  {product.brand} · {isResidence ? 'Stay' : product.department}
                </p>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[#5c4f4c] hover:text-[#4d1128] cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>{copiedLink ? 'Link copied' : 'Share'}</span>
                </button>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 text-[clamp(1.45rem,2.4vw,1.9rem)] font-medium leading-tight text-[#231117]"
              >
                {product.name}
              </h2>
              <p className="mt-1 text-[12.5px] text-[#756764]">{product.subtitle}</p>

              <div className="mt-4 pb-4 border-b border-[#e5ddd0]">
                {isResidence ? (
                  <p className="text-[13.5px] font-medium text-[#4d1128]">
                    Rates &amp; availability confirmed via stay enquiry
                  </p>
                ) : product.priceUgx !== null ? (
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <p className="text-[18px] font-semibold text-[#4d1128] tabular-nums">
                      {product.pricePrefix ? `${product.pricePrefix} ` : ''}
                      {formatPrice(product.priceUgx, currency)}
                    </p>
                    {product.multibuyPriceUgx && (
                      <p className="text-[12px] font-medium text-[#756764] tabular-nums">
                        · {formatPrice(product.multibuyPriceUgx, currency)} each in 4-shirt pack
                      </p>
                    )}
                    <span className="text-[10.5px] tracking-[0.08em] uppercase text-[#5c4f4c]">
                      Available to order
                    </span>
                  </div>
                ) : (
                  <p className="text-[13.5px] font-medium text-[#4d1128]">
                    Available by private enquiry
                  </p>
                )}
              </div>

              <p className="mt-5 text-[13px] font-light leading-[1.7] text-[#4f4143]">
                {product.description}
              </p>

              <div className="mt-5 space-y-2">
                <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#756764]">
                  {isResidence ? 'Property Highlights' : 'Specifications'}
                </p>
                <ul className="space-y-1.5 text-[12px] text-[#4f4143]">
                  {product.details.map((d) => (
                    <li key={d} className="flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-[#4d1128]" aria-hidden="true" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 p-3.5 bg-[#f6f2ea] border border-[#e5ddd0] space-y-1.5 text-[11.5px] font-light text-[#4f4143]">
                <div className="flex items-center gap-2 font-medium text-[#231117]">
                  {isResidence ? (
                    <Calendar className="w-3.5 h-3.5 text-[#4d1128]" strokeWidth={1.6} />
                  ) : (
                    <Truck className="w-3.5 h-3.5 text-[#4d1128]" strokeWidth={1.6} />
                  )}
                  <span>{isResidence ? 'Separate Hospitality Journey' : 'Delivery & Returns'}</span>
                </div>
                <p>{categoryNote}</p>
              </div>

              {(product.department === 'Footwear' ||
                product.department === 'Couture' ||
                product.department === 'Apparel' ||
                product.department === 'African Apparel') && (
                <button
                  type="button"
                  onClick={() => {
                    const targetTab = product.department === 'Footwear' ? 'footwear' : 'tailoring';
                    const pName = product.name;
                    onClose();
                    onOpenSizingGuide(targetTab, pName);
                  }}
                  className="mt-4 inline-flex items-center gap-2 text-[11.5px] font-medium text-[#4d1128] underline underline-offset-4 hover:text-[#231117] transition-colors cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Sizing &amp; measurements guide
                </button>
              )}
            </div>

            <div className="space-y-2.5 pt-4 border-t border-[#e5ddd0]">
              {isResidence ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onRequestStay) {
                      onRequestStay(product);
                    } else {
                      onEnquire(`Stay Enquiry: ${product.name}`);
                    }
                  }}
                  className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
                >
                  Request Stay Dates
                </button>
              ) : product.priceUgx !== null ? (
                <button
                  type="button"
                  onClick={() => {
                    onAddToBag(product);
                    onClose();
                  }}
                  className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
                >
                  Add to Bag
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const subj = `${product.name} (${product.brand})`;
                    onClose();
                    onEnquire(subj);
                  }}
                  className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
                >
                  Enquire Privately
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="w-full py-3 border border-[#d6cab7] hover:border-[#4d1128] text-[#231117] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                {isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}
              </button>
            </div>
          </div>
        </div>

        {/* Related & Recently Viewed */}
        {(relatedProducts.length > 0 || recentlyViewedProducts.length > 0) && onSelectProduct && (
          <div className="border-t border-[#e5ddd0] bg-[#f6f2ea] px-6 sm:px-9 py-6 space-y-6">
            {relatedProducts.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#756764] mb-3">
                  Related Pieces
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {relatedProducts.slice(0, 4).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="text-left group bg-[#fbf9f5] border border-[#e5ddd0] hover:border-[#4d1128] p-2.5 transition-colors cursor-pointer"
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
                            className={`w-full h-full ${item.imageFit === 'multiply-contain' ? 'p-2 mix-blend-multiply' : ''}`}
                          />
                        )}
                      </div>
                      <p className="mt-2 text-[9.5px] uppercase tracking-[0.12em] text-[#756764] truncate">
                        {item.brand}
                      </p>
                      <p className="text-[12px] font-medium text-[#231117] truncate group-hover:text-[#4d1128]">
                        {item.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {recentlyViewedProducts.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#756764] mb-3">
                  Recently Viewed
                </p>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                  {recentlyViewedProducts.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className="shrink-0 w-[132px] text-left bg-[#fbf9f5] border border-[#e5ddd0] hover:border-[#4d1128] p-2 transition-colors cursor-pointer"
                    >
                      <div className="h-20 w-full bg-[#f2ece2] flex items-center justify-center overflow-hidden">
                        {item.imageFit === 'monogram' || !item.image ? (
                          <FragranceMonogramPlate brand={item.brand} name={item.name} compact />
                        ) : (
                          <AssetImage
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            fit={item.imageFit === 'cover' ? 'cover' : 'contain'}
                            className={`w-full h-full ${item.imageFit === 'multiply-contain' ? 'p-1.5 mix-blend-multiply' : ''}`}
                          />
                        )}
                      </div>
                      <p className="mt-1.5 text-[11px] font-medium text-[#231117] truncate">
                        {item.name}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ShoppingBagDrawer({
  open,
  items,
  currency,
  onUpdateQty,
  onRemove,
  onClear,
  onOrderCreated,
  onClose,
}: {
  open: boolean;
  items: BagItem[];
  currency: CurrencyCode;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onOrderCreated?: (order: StoredOrder) => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState<'bag' | 'details' | 'payment' | 'done'>('bag');
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Kampala');
  const [country, setCountry] = useState('Uganda');
  const [notes, setNotes] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<StoredOrder['deliveryMethod']>('Kampala Courier');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MTN MoMo');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) {
      setStep('bag');
      setOrderRef(null);
      setFormError('');
    }
  }, [open]);

  if (!open) return null;

  // Guard: physical bag never contains hospitality stays
  const physicalItems = items.filter((item) => item.product.department !== 'Residences');
  const subtotalUgx = physicalItems.reduce(
    (sum, item) => sum + (item.product.priceUgx || 0) * item.quantity,
    0
  );
  const deliveryCfg =
    DELIVERY_OPTIONS.find((d) => d.id === deliveryMethod) || DELIVERY_OPTIONS[0];
  const totalUgx = subtotalUgx + (physicalItems.length > 0 ? deliveryCfg.feeUgx : 0);

  const handleDetailsContinue = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      setFormError('Please provide your full name, phone number, and delivery address.');
      return;
    }
    setFormError('');
    setStep('payment');
  };

  const handleSubmitOrder = () => {
    const ref = generateReference('DBN');
    const selectedPayment = PAYMENT_OPTIONS.find((p) => p.id === paymentMethod) || PAYMENT_OPTIONS[0];
    const order: StoredOrder = {
      reference: ref,
      createdAt: new Date().toISOString(),
      status: 'Pending Verification',
      currency,
      subtotalUgx,
      deliveryFeeUgx: deliveryCfg.feeUgx,
      totalUgx,
      deliveryMethod,
      paymentMethod,
      paymentNote: selectedPayment.note,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        country: country.trim(),
        notes: notes.trim() || undefined,
      },
      items: physicalItems.map((i) => ({
        productId: i.product.id,
        brand: i.product.brand,
        name: i.product.name,
        subtitle: i.product.subtitle,
        image: i.product.image,
        quantity: i.quantity,
        unitPriceUgx: i.product.priceUgx || 0,
      })),
    };
    saveOrder(order);
    recordEvent('order_request_submit', `${ref} · ${paymentMethod}`);
    onOrderCreated?.(order);
    setOrderRef(ref);
    setStep('done');
    onClear();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-[75] flex justify-end bg-[#1c0c12]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] h-full bg-[#fbf9f5] border-l border-[#e2d9c9] flex flex-col p-6 sm:p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#e5ddd0]">
          <div className="flex items-center gap-2.5">
            {(step === 'details' || step === 'payment') && (
              <button
                type="button"
                onClick={() => setStep(step === 'payment' ? 'details' : 'bag')}
                aria-label="Back to previous checkout step"
                className="w-7 h-7 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
              </button>
            )}
            <h2 className="text-[20px] font-medium text-[#231117]">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'details'
                ? 'Delivery Details'
                : step === 'payment'
                ? 'Settlement Method'
                : 'Request Received'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Step Indicator */}
        {step !== 'done' && physicalItems.length > 0 && (
          <div className="flex items-center gap-2 pt-3 pb-2 text-[10px] tracking-[0.14em] uppercase">
            <span className={step === 'bag' ? 'text-[#4d1128] font-semibold' : 'text-[#8b7e79]'}>
              1. Bag
            </span>
            <span className="text-[#c9bda8]">/</span>
            <span className={step === 'details' ? 'text-[#4d1128] font-semibold' : 'text-[#8b7e79]'}>
              2. Delivery
            </span>
            <span className="text-[#c9bda8]">/</span>
            <span className={step === 'payment' ? 'text-[#4d1128] font-semibold' : 'text-[#8b7e79]'}>
              3. Verify
            </span>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-4">
          {step === 'done' && orderRef ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#4d1128]/10 text-[#4d1128] flex items-center justify-center mx-auto">
                <Check className="w-5 h-5" strokeWidth={1.7} />
              </div>
              <h3 className="text-[20px] font-medium text-[#231117]">
                Order Request Submitted
              </h3>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4d1128] tabular-nums">
                Reference · {orderRef}
              </p>
              <div className="text-left bg-[#f6f2ea] border border-[#e5ddd0] p-4 space-y-1.5 text-[12px] text-[#4f4143]">
                <p className="font-semibold text-[#231117]">Status: Pending Verification</p>
                <p className="font-light leading-relaxed">
                  No payment has been charged yet. Our team will confirm availability, final delivery timing, and share {paymentMethod} instructions to verify payment before dispatch.
                </p>
              </div>
              <p className="text-[11.5px] font-light text-[#756764]">
                Saved in your Account order history on this device.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 px-6 py-3 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : physicalItems.length === 0 ? (
            <p className="py-16 text-center text-[13.5px] font-light text-[#756764]">
              Your shopping bag is currently empty.
            </p>
          ) : step === 'bag' ? (
            <div className="space-y-5">
              {physicalItems.map(({ product, quantity }) => (
                <div key={product.id} className="flex gap-4 pb-5 border-b border-[#ece5d9]">
                  <div className="w-20 h-24 bg-[#f2ece2] shrink-0 flex items-center justify-center overflow-hidden">
                    {product.imageFit === 'monogram' || !product.image ? (
                      <FragranceMonogramPlate brand={product.brand} name={product.name} compact />
                    ) : (
                      <AssetImage
                        src={product.image}
                        alt={product.name}
                        fit={product.imageFit === 'cover' ? 'cover' : 'contain'}
                        objectPosition={product.objectPosition || 'center center'}
                        className={`w-full h-full ${
                          product.imageFit === 'multiply-contain' ? 'p-2 mix-blend-multiply' : ''
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#756764]">
                      {product.brand}
                    </p>
                    <p className="text-[14px] font-medium text-[#231117] truncate">
                      {product.name}
                    </p>
                    <p className="text-[12px] font-semibold text-[#4d1128] mt-1 tabular-nums">
                      {formatPrice((product.priceUgx || 0) * quantity, currency)}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#d9cebc]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#231117] hover:bg-[#efe9de] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center text-[12px] tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(product.id, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#231117] hover:bg-[#efe9de] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#756764] hover:text-[#4d1128] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : step === 'details' ? (
            <form id="checkout-details-form" onSubmit={handleDetailsContinue} className="space-y-4">
              {formError && (
                <p className="text-[12px] text-[#7e1934] bg-[#7e1934]/8 border border-[#7e1934]/25 px-3 py-2">
                  {formError}
                </p>
              )}
              <div>
                <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+256..."
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                  Delivery Address *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street, building, or neighbourhood"
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    Country
                  </label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2.5 text-[13px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[#5c4f4c]">
                  Delivery Option
                </p>
                {DELIVERY_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start justify-between gap-3 p-3 border cursor-pointer transition-colors ${
                      deliveryMethod === opt.id
                        ? 'border-[#4d1128] bg-[#f4efe6]'
                        : 'border-[#e2d9c9] bg-[#fbf9f5]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        checked={deliveryMethod === opt.id}
                        onChange={() => setDeliveryMethod(opt.id)}
                        className="mt-1 accent-[#4d1128]"
                      />
                      <div>
                        <p className="text-[12.5px] font-medium text-[#231117]">{opt.label}</p>
                        <p className="text-[11px] font-light text-[#5c4f4c]">{opt.eta}</p>
                      </div>
                    </div>
                    <span className="text-[12px] font-medium text-[#4d1128] tabular-nums shrink-0">
                      {opt.feeUgx === 0 ? 'Free' : formatPrice(opt.feeUgx, currency)}
                    </span>
                  </label>
                ))}
              </div>

              <div>
                <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                  Order or Gift Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3.5 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
                />
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 p-3.5 bg-[#f6f2ea] border border-[#e5ddd0] text-[12px] font-light text-[#4f4143]">
                <ShieldCheck className="w-4 h-4 text-[#4d1128] shrink-0 mt-0.5" strokeWidth={1.6} />
                <p>
                  For your security, we do not collect or store card numbers or Mobile Money PINs on this screen. Orders remain <strong className="font-medium text-[#231117]">Pending Verification</strong> until payment is confirmed.
                </p>
              </div>

              <div className="space-y-2.5">
                {PAYMENT_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`block p-3.5 border cursor-pointer transition-colors ${
                      paymentMethod === opt.id
                        ? 'border-[#4d1128] bg-[#f4efe6]'
                        : 'border-[#e2d9c9] bg-[#fbf9f5]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="accent-[#4d1128]"
                      />
                      <span className="text-[13px] font-medium text-[#231117]">{opt.label}</span>
                    </div>
                    <p className="mt-1 pl-6 text-[11.5px] font-light text-[#5c4f4c]">{opt.note}</p>
                  </label>
                ))}
              </div>

              <div className="border-t border-[#e5ddd0] pt-4 text-[12px] space-y-1.5 text-[#4f4143]">
                <p className="font-medium text-[#231117]">Delivering to</p>
                <p>{fullName} · {phone}</p>
                <p>{address}, {city}, {country}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals & Action */}
        {physicalItems.length > 0 && step !== 'done' && (
          <div className="pt-4 border-t border-[#e5ddd0] space-y-3">
            <div className="space-y-1 text-[12.5px]">
              <div className="flex items-center justify-between text-[#5c4f4c]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotalUgx, currency)}</span>
              </div>
              {step !== 'bag' && (
                <div className="flex items-center justify-between text-[#5c4f4c]">
                  <span>Delivery ({deliveryMethod})</span>
                  <span className="tabular-nums">
                    {deliveryCfg.feeUgx === 0 ? 'Free' : formatPrice(deliveryCfg.feeUgx, currency)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-[13.5px] font-semibold text-[#231117] pt-1">
                <span>{step === 'bag' ? 'Estimated Subtotal' : 'Estimated Total'}</span>
                <span className="tabular-nums">
                  {formatPrice(step === 'bag' ? subtotalUgx : totalUgx, currency)}
                </span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => {
                  recordEvent('checkout_start', `${physicalItems.length} items`);
                  setStep('details');
                }}
                className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                Continue to Delivery
              </button>
            ) : step === 'details' ? (
              <button
                type="submit"
                form="checkout-details-form"
                className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                Continue to Settlement
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitOrder}
                className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer"
              >
                Submit Order Request
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function WishlistDrawer({
  open,
  products,
  currency,
  onSelect,
  onRemove,
  onClose,
}: {
  open: boolean;
  products: StoreProduct[];
  currency: CurrencyCode;
  onSelect: (product: StoreProduct) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Wishlist"
      className="fixed inset-0 z-[75] flex justify-end bg-[#1c0c12]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] h-full bg-[#fbf9f5] border-l border-[#e2d9c9] flex flex-col p-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-5 border-b border-[#e5ddd0]">
          <h2 className="font-serif text-[26px] font-medium text-[#231117]">Saved Pieces</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6">
          {products.length === 0 ? (
            <p className="py-16 text-center text-[13.5px] font-light text-[#756764]">
              Save your preferred fragrances, footwear, travel pieces, and suites here.
            </p>
          ) : (
            <div className="space-y-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-4 pb-4 border-b border-[#ece5d9] items-center"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelect(product);
                    }}
                    className="w-16 h-20 bg-[#f2ece2] shrink-0 flex items-center justify-center overflow-hidden cursor-pointer"
                  >
                    {product.imageFit === 'monogram' || !product.image ? (
                      <FragranceMonogramPlate
                        brand={product.brand}
                        name={product.name}
                        compact
                      />
                    ) : (
                      <AssetImage
                        src={product.image}
                        alt={product.name}
                        fit={product.imageFit === 'cover' ? 'cover' : 'contain'}
                        objectPosition={product.objectPosition || 'center center'}
                        className={`w-full h-full ${
                          product.imageFit === 'multiply-contain' ? 'p-2 mix-blend-multiply' : ''
                        }`}
                      />
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#756764] truncate">
                      {product.brand}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelect(product);
                      }}
                      className="font-serif text-[16px] font-medium text-[#231117] hover:text-[#4d1128] truncate block cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="text-[11.5px] text-[#4d1128] mt-0.5 tabular-nums">
                      {product.priceUgx !== null ? formatPrice(product.priceUgx, currency) : 'Enquire'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="text-[#756764] hover:text-[#4d1128] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function SearchOverlay({
  open,
  products,
  currency,
  onSelect,
  onClose,
}: {
  open: boolean;
  products: StoreProduct[];
  currency: CurrencyCode;
  onSelect: (p: StoreProduct) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.brand.toLowerCase().includes(trimmed) ||
          p.department.toLowerCase().includes(trimmed)
      )
    : products.slice(0, 6);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search collection"
      className="fixed inset-0 z-[75] flex items-start justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-4 sm:p-10"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[680px] bg-[#fbf9f5] border border-[#e2d9c9] p-6 sm:p-8 shadow-2xl mt-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#d9cebc] pb-3">
          <Search className="w-4 h-4 text-[#756764]" strokeWidth={1.5} />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search fragrance, Oxford, carry-on, residence..."
            className="flex-1 bg-transparent text-[14px] text-[#231117] placeholder:text-[#928580] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto">
          {matches.length === 0 ? (
            <p className="col-span-2 py-8 text-center text-[13px] text-[#756764]">
              No matches found for “{query}”.
            </p>
          ) : (
            matches.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelect(p);
                }}
                className="flex items-center gap-3.5 text-left p-2 hover:bg-[#f2ece2] transition-colors cursor-pointer"
              >
                <div className="w-14 h-16 bg-[#f2ece2] shrink-0 flex items-center justify-center overflow-hidden">
                  {p.imageFit === 'monogram' || !p.image ? (
                    <FragranceMonogramPlate brand={p.brand} name={p.name} compact />
                  ) : (
                    <AssetImage
                      src={p.image}
                      alt={p.name}
                      fit={p.imageFit === 'cover' ? 'cover' : 'contain'}
                      objectPosition={p.objectPosition || 'center center'}
                      className={`w-full h-full ${
                        p.imageFit === 'multiply-contain' ? 'p-1.5 mix-blend-multiply' : ''
                      }`}
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#756764] truncate">
                    {p.brand}
                  </p>
                  <p className="font-serif text-[15px] font-medium text-[#231117] truncate">
                    {p.name}
                  </p>
                  <p className="text-[11px] font-medium text-[#4d1128] tabular-nums">
                    {p.department === 'Residences'
                      ? 'Stay · Enquiry'
                      : p.priceUgx !== null
                      ? formatPrice(p.priceUgx, currency)
                      : 'Private Enquiry'}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function JournalModal({
  article,
  onClose,
}: {
  article: JournalArticle | null;
  onClose: () => void;
}) {
  if (!article) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-modal-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[700px] max-h-[88vh] overflow-y-auto bg-[#fbf9f5] border border-[#e2d9c9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close article"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-[#fbf9f5]/90 border border-[#e2d9c9] text-[#231117] hover:text-[#4d1128] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="h-[320px] sm:h-[400px] w-full bg-[#e8e1d5] overflow-hidden">
          <AssetImage
            src={article.image}
            alt={article.title}
            objectPosition={article.objectPosition || 'center 12%'}
            className="w-full h-full"
          />
        </div>

        <div className="p-7 sm:p-10 bg-[#f6f1e7]">
          <div className="border-t-2 border-b border-[#231117] py-1.5 mb-5 flex flex-wrap items-center justify-between gap-2 text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#4f4143]">
            <span>The DÉBONNAIRE Gazette · {article.edition}</span>
            <span>{article.date}</span>
          </div>

          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#4d1128]">
            {article.category} · {article.location}
          </p>
          <h2
            id="journal-modal-title"
            className="mt-1.5 font-serif text-[32px] font-medium leading-[1.08] text-[#231117]"
          >
            {article.title}
          </h2>
          {article.subtitle && (
            <p className="mt-2 font-serif italic text-[17px] leading-snug text-[#4f4143]">
              {article.subtitle}
            </p>
          )}
          <p className="mt-2.5 text-[10.5px] tracking-[0.14em] uppercase text-[#756764]">
            {article.byline} · {article.readTime}
          </p>

          {article.pullQuote && (
            <blockquote className="mt-6 border-t border-b border-[#cfc3ae] py-3.5 font-serif italic text-[18px] leading-snug text-[#4d1128]">
              &ldquo;{article.pullQuote}&rdquo;
            </blockquote>
          )}

          <div className="mt-6 space-y-4 text-[14px] font-light leading-[1.82] text-[#2f2326]">
            {article.paragraphs.map((para, idx) => (
              <p
                key={`intro-${idx}`}
                className={
                  idx === 0
                    ? 'first-letter:float-left first-letter:font-serif first-letter:text-[3.5rem] first-letter:leading-[0.82] first-letter:pr-2.5 first-letter:pt-0.5 first-letter:font-medium first-letter:text-[#4d1128]'
                    : ''
                }
              >
                {para}
              </p>
            ))}
          </div>

          {article.sections && article.sections.length > 0 && (
            <div className="mt-8 space-y-8">
              {article.sections.map((section) => (
                <section key={section.heading} className="space-y-3.5">
                  <h3 className="font-serif text-[23px] font-medium leading-snug text-[#231117] pt-4 border-t border-[#d8cdba]">
                    {section.heading}
                  </h3>

                  {section.list && (
                    <ul className="space-y-2.5 py-2 pl-4 border-l-2 border-[#4d1128]/60 text-[13.5px] font-light leading-[1.7] text-[#2f2326]">
                      {section.list.map((entry) => (
                        <li key={entry.label}>
                          <strong className="font-semibold text-[#231117]">{entry.label}:</strong>{' '}
                          {entry.text}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.items && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-1">
                      {section.items.map((item) => (
                        <div
                          key={item.title}
                          className="border border-[#d8cdba] bg-[#fbf9f5] p-4"
                        >
                          <p className="font-serif text-[16.5px] font-medium text-[#4d1128]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-[12.5px] font-light leading-[1.68] text-[#3a2c2f]">
                            {item.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.paragraphs &&
                    section.paragraphs.map((para, pIdx) => (
                      <p
                        key={`${section.heading}-${pIdx}`}
                        className="text-[14px] font-light leading-[1.82] text-[#2f2326]"
                      >
                        {para}
                      </p>
                    ))}

                  {section.subsections && section.subsections.length > 0 && (
                    <div className="mt-5 space-y-5 pl-4 sm:pl-5 border-l border-[#cfc3ae]">
                      {section.subsections.map((sub) => (
                        <div key={sub.heading} className="space-y-2.5">
                          <h4 className="font-serif text-[19px] font-medium leading-snug text-[#4d1128]">
                            {sub.heading}
                          </h4>
                          {sub.paragraphs.map((para, spIdx) => (
                            <p
                              key={`${sub.heading}-${spIdx}`}
                              className="text-[14px] font-light leading-[1.82] text-[#2f2326]"
                            >
                              {para}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}

          {article.closingLine && (
            <div className="mt-8 pt-5 border-t-[2px] border-[#231117] text-center space-y-2">
              <p className="font-serif text-[17px] font-medium leading-snug text-[#231117]">
                {article.closingLine}
              </p>
              {article.closingTagline && (
                <p className="font-serif italic text-[14.5px] text-[#4d1128]">
                  {article.closingTagline}
                </p>
              )}
            </div>
          )}

          {article.editorialNote && (
            <p className="mt-6 pt-4 border-t border-[#d8cdba] text-[11.5px] font-serif italic leading-relaxed text-[#6b5d5a]">
              {article.editorialNote}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function BrandFilmModal({
  open,
  onClose,
  onOpenConcierge,
}: {
  open: boolean;
  onClose: () => void;
  onOpenConcierge: (subject?: string) => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DÉBONNAIRE Brand Film"
      className="fixed inset-0 z-[90] bg-[#08120e] overflow-y-auto"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close brand film"
        className="fixed top-5 right-5 z-[95] px-4 py-2 bg-[#08120e]/85 border border-[#c8ae7d]/45 text-[#f5f0e6] hover:border-[#e8d9bb] text-[11px] tracking-[0.2em] uppercase inline-flex items-center gap-2 cursor-pointer"
      >
        <X className="w-4 h-4" strokeWidth={1.5} />
        Close Film
      </button>
      <HeroFilmBanner
        onOpenConcierge={(subject) => {
          onClose();
          onOpenConcierge(subject);
        }}
      />
    </div>
  );
}
