import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Compass,
  Droplets,
  Moon,
  Pause,
  Play,
  ShoppingBag,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react';
import { formatPrice, type CurrencyCode, type StoreProduct } from '../../data/storeData';
import {
  CONCENTRATION_LEVELS,
  PERFORMANCE_TERMS,
  SCENT_MOODS,
  SIMILAR_FRAGRANCE_GROUPS,
  WEATHER_GUIDES,
  type AtmospherePaletteId,
} from '../../data/fragranceWorldData';
import { AssetImage } from '../AssetImage';

export interface AtmosphereScene {
  id: AtmospherePaletteId;
  label: string;
  title: string;
  subtitle: string;
  evokes: string;
  product: StoreProduct;
  glowVar: string;
  deepVar: string;
  accentHex: string;
  bgGradient: string;
}

type GuideTab = 'moods' | 'weather' | 'performance' | 'similar';

interface FragranceAtmosphereProps {
  products: StoreProduct[];
  allProducts?: StoreProduct[];
  currency: CurrencyCode;
  durationMs?: number;
  onSelectProduct: (product: StoreProduct) => void;
  onAddToBag?: (product: StoreProduct) => void;
  onEnquire?: (subject: string, message?: string) => void;
}

// 7 asymmetrical soft-focus bokeh lights behind the product stage
const BOKEH_LIGHTS = [
  { top: '12%', left: '52%', size: 170, anim: 'dbn-bokeh-a', delay: '0s', blur: 42 },
  { top: '62%', left: '46%', size: 120, anim: 'dbn-bokeh-b', delay: '-3s', blur: 34 },
  { top: '20%', left: '78%', size: 220, anim: 'dbn-bokeh-c', delay: '-6s', blur: 52 },
  { top: '68%', left: '82%', size: 150, anim: 'dbn-bokeh-a', delay: '-4.5s', blur: 40 },
  { top: '38%', left: '64%', size: 110, anim: 'dbn-bokeh-b', delay: '-1.5s', blur: 30 },
  { top: '8%', left: '22%', size: 140, anim: 'dbn-bokeh-c', delay: '-7.2s', blur: 46 },
  { top: '76%', left: '16%', size: 165, anim: 'dbn-bokeh-b', delay: '-2.2s', blur: 48 },
];

function ProductMiniThumb({
  product,
  paddingClassName = 'p-5',
}: {
  product: StoreProduct;
  paddingClassName?: string;
}) {
  if (product.image) {
    if (product.imageFit === 'cover') {
      return (
        <div className="w-full h-full bg-[#e8e7e4] flex items-center justify-center overflow-hidden">
          <AssetImage
            src={product.image}
            alt={`${product.brand} ${product.name}`}
            fit="cover"
            objectPosition={product.objectPosition || 'center center'}
            loading="lazy"
            className="w-full h-full"
          />
        </div>
      );
    }
    return (
      <div
        className={`w-full h-full bg-[#faf8f4] flex items-center justify-center ${paddingClassName} overflow-hidden`}
      >
        <AssetImage
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          fit="contain"
          objectPosition="center center"
          loading="lazy"
          className="w-[86%] h-[86%] max-w-full max-h-full mix-blend-multiply"
        />
      </div>
    );
  }
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#231419] to-[#120d0e] border border-[#c8ae7d]/25 flex flex-col items-center justify-center px-2 text-center">
      <span className="text-[9px] tracking-[0.2em] uppercase text-[#c8ae7d]/80">
        {product.brand}
      </span>
      <span className="mt-1 font-serif text-[13px] leading-tight text-[#f5f0e6]">
        {product.name.slice(0, 26)}
      </span>
    </div>
  );
}

function MeterBar({
  label,
  valueLabel,
  fill,
  accentHex,
}: {
  label: string;
  valueLabel: string;
  fill: number;
  accentHex: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-[11px] mb-1.5">
        <span className="tracking-[0.12em] uppercase text-[#bfb6a4]">{label}</span>
        <span className="text-[#f5f0e6] tabular-nums">{valueLabel}</span>
      </div>
      <div className="h-[3px] w-full bg-white/10 overflow-hidden">
        <div
          className="h-full transition-all duration-500"
          style={{ width: `${Math.max(4, Math.min(100, fill))}%`, backgroundColor: accentHex }}
        />
      </div>
    </div>
  );
}

export function FragranceAtmosphere({
  products,
  allProducts = [],
  currency,
  durationMs = 5200,
  onSelectProduct,
  onAddToBag,
  onEnquire,
}: FragranceAtmosphereProps) {
  const catalog = useMemo(
    () => (allProducts.length > 0 ? allProducts : products),
    [allProducts, products]
  );

  const byId = useMemo(() => {
    const map = new Map<string, StoreProduct>();
    for (const p of catalog) {
      map.set(p.id, p);
    }
    return map;
  }, [catalog]);

  const scenes: AtmosphereScene[] = useMemo(
    () =>
      [
        {
          id: 'amber' as AtmospherePaletteId,
          label: 'Amber & Cedar',
          title: 'Warm Amber & Cedar',
          subtitle: 'Quiet authority, resinous warmth, and evening composure.',
          evokes: 'Evokes assurance, composure & timeless depth',
          product:
            byId.get('imp-penhaligon-s-halfeti-185') ||
            byId.get('azzaro-wanted-gold') ||
            products[0],
          glowVar: 'var(--dbn-atmo-amber-glow)',
          deepVar: 'var(--dbn-atmo-amber-deep)',
          accentHex: '#e0b978',
          bgGradient:
            'radial-gradient(circle at 72% 46%, rgba(196,140,62,0.34), rgba(64,38,14,0.48) 38%, rgba(10,9,8,1) 78%)',
        },
        {
          id: 'midnight' as AtmospherePaletteId,
          label: 'Citrus & Spice',
          title: 'Cool Citrus & Spice',
          subtitle: 'Crisp bergamot, cardamom lift, and nocturnal cobalt depth.',
          evokes: 'Evokes clarity, energy & magnetic poise',
          product:
            byId.get('azzaro-wanted') ||
            byId.get('imp-azzaro-the-most-wanted-61') ||
            products[1] ||
            products[0],
          glowVar: 'var(--dbn-atmo-blue-glow)',
          deepVar: 'var(--dbn-atmo-blue-deep)',
          accentHex: '#8fb4e2',
          bgGradient:
            'radial-gradient(circle at 72% 46%, rgba(54,104,168,0.36), rgba(14,30,56,0.52) 38%, rgba(8,10,13,1) 78%)',
        },
        {
          id: 'rose' as AtmospherePaletteId,
          label: 'Rose & Iris',
          title: 'Deep Rose & Iris',
          subtitle: 'Velvet florals, powdery iris, and smoked vanilla presence.',
          evokes: 'Evokes opulence, grace & unforgettable trail',
          product:
            byId.get('imp-creed-iris-debonair-93') ||
            byId.get('azzaro-wanted-gold') ||
            products[2] ||
            products[0],
          glowVar: 'var(--dbn-atmo-rose-glow)',
          deepVar: 'var(--dbn-atmo-rose-deep)',
          accentHex: '#df8ea8',
          bgGradient:
            'radial-gradient(circle at 72% 46%, rgba(164,54,96,0.36), rgba(64,14,34,0.52) 38%, rgba(11,7,9,1) 78%)',
        },
      ].filter((s) => Boolean(s.product)),
    [byId, products]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  // Interactive Entry to Fragrance World Studio state
  const [activeTab, setActiveTab] = useState<GuideTab>('moods');
  const [selectedMoodId, setSelectedMoodId] = useState(SCENT_MOODS[0].id);
  const [selectedWeatherId, setSelectedWeatherId] = useState(WEATHER_GUIDES[0].id);
  const [selectedGroupId, setSelectedGroupId] = useState(SIMILAR_FRAGRANCE_GROUPS[0].id);
  const [crossHouseOnly, setCrossHouseOnly] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion || tabHidden || scenes.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % scenes.length);
    }, durationMs);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, tabHidden, durationMs, scenes.length]);

  const current = scenes[activeIndex] || scenes[0];
  if (!current) return null;

  const activeMood = SCENT_MOODS.find((m) => m.id === selectedMoodId) || SCENT_MOODS[0];
  const activeWeather =
    WEATHER_GUIDES.find((w) => w.id === selectedWeatherId) || WEATHER_GUIDES[0];
  const activeGroup =
    SIMILAR_FRAGRANCE_GROUPS.find((g) => g.id === selectedGroupId) || SIMILAR_FRAGRANCE_GROUPS[0];

  const referenceProduct = byId.get(activeGroup.referenceId) || null;

  const filteredAlternatives = useMemo(() => {
    const resolved = activeGroup.alternatives
      .map((alt) => {
        const product = byId.get(alt.productId);
        if (!product) return null;
        return { alt, product };
      })
      .filter((item): item is { alt: typeof activeGroup.alternatives[number]; product: StoreProduct } => item !== null);

    if (!crossHouseOnly || !referenceProduct) return resolved;
    const cross = resolved.filter(
      (item) => item.product.brand.toLowerCase() !== referenceProduct.brand.toLowerCase()
    );
    return cross.length > 0 ? cross : resolved;
  }, [activeGroup, byId, crossHouseOnly, referenceProduct]);

  const goTo = (idx: number) => {
    setActiveIndex((idx + scenes.length) % scenes.length);
  };

  const syncPalette = (paletteId: AtmospherePaletteId) => {
    const idx = scenes.findIndex((s) => s.id === paletteId);
    if (idx >= 0) {
      setActiveIndex(idx);
      setPaused(true);
    }
  };

  const jumpToGuide = (tab: GuideTab) => {
    setActiveTab(tab);
    const el = document.getElementById('fragrance-world-guide');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderWeatherIcon = (id: string) => {
    if (id === 'warm-humid') return <Droplets className="w-4 h-4" strokeWidth={1.5} />;
    if (id === 'dry-heat') return <Sun className="w-4 h-4" strokeWidth={1.5} />;
    if (id === 'cool-rainy') return <CloudRain className="w-4 h-4" strokeWidth={1.5} />;
    return <Moon className="w-4 h-4" strokeWidth={1.5} />;
  };

  return (
    <div id="fragrance-world" className="w-full bg-[#090909] text-[#f5f0e6]">
      {/* 1. Atmospheric Spotlight Hero Stage */}
      <div
        aria-label="Entry to Fragrance World Atmosphere Stage"
        className="relative w-full min-h-[540px] lg:min-h-[580px] overflow-hidden bg-[#090909]"
      >
        {/* Synchronized layered scene gradients */}
        {scenes.map((scene, idx) => (
          <div
            key={scene.id}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 dbn-atmo-transition"
            style={{
              opacity: idx === activeIndex ? 1 : 0,
              background: scene.bgGradient,
            }}
          />
        ))}

        {/* Wispy slow atmospheric haze layer strictly behind products */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-12 top-1/4 h-[340px] dbn-haze"
          style={{
            background:
              'radial-gradient(ellipse at 65% 50%, rgba(255,248,236,0.12), rgba(255,248,236,0.03) 45%, transparent 72%)',
            filter: 'blur(38px)',
          }}
        />

        {/* 7 Asymmetrical Soft-Focus Bokeh Lights */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {BOKEH_LIGHTS.map((b, i) => (
            <span
              key={i}
              className={`absolute rounded-full ${b.anim} dbn-atmo-transition`}
              style={{
                top: b.top,
                left: b.left,
                width: b.size,
                height: b.size,
                animationDelay: b.delay,
                filter: `blur(${b.blur}px)`,
                background: `radial-gradient(circle, ${current.glowVar} 0%, ${current.deepVar} 48%, transparent 75%)`,
              }}
            />
          ))}
        </div>

        {/* Subtle cinema vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_60%_50%,transparent_40%,rgba(6,6,6,0.75)_100%)]"
        />

        {/* Content Layout */}
        <div className="relative z-10 max-w-[1360px] mx-auto px-6 md:px-10 py-14 lg:py-18 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center min-h-[540px] lg:min-h-[580px]">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 flex flex-col items-start">
            <p
              className="text-[10.5px] font-medium tracking-[0.26em] uppercase dbn-atmo-transition mb-4"
              style={{ color: current.accentHex }}
            >
              Entry to Fragrance World · 0{activeIndex + 1} / 0{scenes.length}
            </p>

            <div key={current.id} className="animate-caption">
              <h2 className="font-serif text-[clamp(2.25rem,4vw,3.4rem)] font-medium leading-[1.08] text-[#f5f0e6]">
                {current.title}
              </h2>
              <p
                className="mt-2.5 text-[12px] tracking-[0.14em] uppercase dbn-atmo-transition"
                style={{ color: current.accentHex }}
              >
                {current.evokes}
              </p>
              <p className="mt-3 text-[14px] font-light leading-relaxed text-[#e2dacb]/85 max-w-[46ch]">
                Learn what each scent family evokes, match bottles to climate and occasion, master
                projection and sillage, and discover lower-cost alternatives sharing the same DNA.
              </p>

              <div className="mt-6 pt-5 border-t border-white/12 flex items-baseline gap-4 flex-wrap">
                <div>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#e2dacb]/65">
                    Spotlight · {current.product.brand}
                  </p>
                  <p className="mt-0.5 font-serif text-[21px] text-[#f5f0e6]">
                    {current.product.name}
                  </p>
                </div>
                {current.product.priceUgx !== null && (
                  <p
                    className="text-[13px] font-medium tabular-nums dbn-atmo-transition"
                    style={{ color: current.accentHex }}
                  >
                    {current.product.pricePrefix ? `${current.product.pricePrefix} ` : ''}
                    {formatPrice(current.product.priceUgx, currency)}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => jumpToGuide('moods')}
                className="px-5 py-3 text-[11px] font-medium tracking-[0.16em] uppercase text-[#100d0c] bg-[#f5f0e6] hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Start Fragrance Guide
              </button>
              <button
                type="button"
                onClick={() => jumpToGuide('similar')}
                className="inline-flex items-center gap-2 px-5 py-3 text-[11px] font-medium tracking-[0.16em] uppercase text-[#f5f0e6] border border-[#c8ae7d]/60 hover:bg-[#c8ae7d]/15 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Similar for Less</span>
                <ArrowDownRight className="w-3.5 h-3.5" strokeWidth={1.6} />
              </button>

              <div className="flex items-center gap-1.5 ml-0.5">
                <button
                  type="button"
                  onClick={() => goTo(activeIndex - 1)}
                  aria-label="Previous fragrance atmosphere"
                  className="w-9 h-9 flex items-center justify-center border border-white/25 text-[#f5f0e6] hover:border-white/60 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? 'Resume atmosphere rotation' : 'Pause atmosphere rotation'}
                  aria-pressed={paused}
                  className="w-9 h-9 flex items-center justify-center border border-white/25 text-[#f5f0e6] hover:border-white/60 transition-colors cursor-pointer"
                >
                  {paused ? (
                    <Play className="w-3.5 h-3.5 ml-0.5" strokeWidth={1.5} />
                  ) : (
                    <Pause className="w-3.5 h-3.5" strokeWidth={1.5} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIndex + 1)}
                  aria-label="Next fragrance atmosphere"
                  className="w-9 h-9 flex items-center justify-center border border-white/25 text-[#f5f0e6] hover:border-white/60 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>

            {/* Scene Indicators */}
            <div className="mt-8 flex items-center gap-5 flex-wrap" role="tablist" aria-label="Atmosphere palettes">
              {scenes.map((scene, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => goTo(idx)}
                    className={`pb-1.5 text-[10.5px] tracking-[0.16em] uppercase border-b transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'text-[#f5f0e6] font-medium'
                        : 'border-transparent text-[#e2dacb]/55 hover:text-[#f5f0e6]'
                    }`}
                    style={{ borderColor: active ? scene.accentHex : 'transparent' }}
                  >
                    {scene.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Sharply Focused Foreground Product */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-[260px] sm:w-[300px] lg:w-[340px] aspect-[4/4.5] flex flex-col items-center justify-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-full dbn-atmo-transition"
                style={{
                  background: `radial-gradient(circle, ${current.glowVar} 0%, transparent 70%)`,
                  filter: 'blur(26px)',
                }}
              />

              {scenes.map((scene, idx) => (
                <div
                  key={`bottle-${scene.id}`}
                  className="absolute inset-0 flex flex-col items-center justify-center dbn-atmo-transition"
                  style={{
                    opacity: idx === activeIndex ? 1 : 0,
                    pointerEvents: idx === activeIndex ? 'auto' : 'none',
                  }}
                >
                  <div
                    onClick={() => onSelectProduct(scene.product)}
                    role="button"
                    tabIndex={idx === activeIndex ? 0 : -1}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectProduct(scene.product);
                      }
                    }}
                    aria-label={`Inspect ${scene.product.brand} ${scene.product.name}`}
                    className={`relative w-full flex-1 min-h-0 overflow-hidden bg-[#faf8f4] border border-white/60 shadow-[0_32px_80px_rgba(0,0,0,0.68)] flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8d9bb] ${
                      scene.product.imageFit === 'cover' ? '' : 'p-8 sm:p-10'
                    }`}
                  >
                    <AssetImage
                      src={scene.product.image}
                      alt={`${scene.product.brand} ${scene.product.name}`}
                      fit={scene.product.imageFit === 'cover' ? 'cover' : 'contain'}
                      objectPosition={scene.product.objectPosition || 'center center'}
                      className={
                        scene.product.imageFit === 'cover'
                          ? 'w-full h-full'
                          : 'w-[82%] h-[82%] max-w-full max-h-full mix-blend-multiply'
                      }
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="w-[84%] h-3 mt-2 shrink-0 rounded-full opacity-55"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(0,0,0,0.85), transparent 72%)',
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Entry to Fragrance World Learning Studio */}
      <div
        id="fragrance-world-guide"
        className="border-t border-white/10 bg-[#0d0b0a] scroll-mt-16"
      >
        <div className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-18">
          {/* Studio Nav Bar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
            <div>
              <p className="text-[10.5px] font-medium tracking-[0.24em] uppercase text-[#c8ae7d]">
                The Olfactive Primer
              </p>
              <h3 className="mt-1.5 font-serif text-[clamp(1.75rem,2.8vw,2.45rem)] font-medium text-[#f5f0e6]">
                Understand Every Note Before You Invest
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Fragrance world learning sections"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'moods', label: 'What Scents Evoke', icon: Sparkles },
                  { id: 'weather', label: 'Weather & Climate', icon: Sun },
                  { id: 'performance', label: 'Projection & Sillage', icon: Wind },
                  { id: 'similar', label: 'Similar for Less', icon: Compass },
                ] as Array<{ id: GuideTab; label: string; icon: typeof Sparkles }>
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium tracking-[0.12em] uppercase border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#100d0c]'
                        : 'bg-transparent border-white/20 text-[#e2dacb]/80 hover:border-[#c8ae7d]/60 hover:text-[#f5f0e6]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TAB 1: WHAT DIFFERENT SCENTS EVOKE */}
          {activeTab === 'moods' && (
            <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Selector Grid */}
              <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                {SCENT_MOODS.map((mood) => {
                  const active = mood.id === activeMood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => {
                        setSelectedMoodId(mood.id);
                        syncPalette(mood.paletteId);
                      }}
                      className={`text-left px-4 py-3.5 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/[0.06] border-[#c8ae7d]'
                          : 'bg-transparent border-white/12 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-serif text-[19px] text-[#f5f0e6]">{mood.title}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: mood.accentHex }}
                        />
                      </div>
                      <p className="mt-1 text-[11.5px] font-light text-[#bfb6a4]">{mood.evokes}</p>
                    </button>
                  );
                })}
              </div>

              {/* Detail Panel */}
              <div className="lg:col-span-7 border border-white/12 bg-[#120f0e] p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-white/10">
                  <div>
                    <p
                      className="text-[10px] tracking-[0.22em] uppercase font-medium"
                      style={{ color: activeMood.accentHex }}
                    >
                      Scent Family Psychology
                    </p>
                    <h4 className="mt-1 font-serif text-[28px] text-[#f5f0e6]">
                      {activeMood.title}
                    </h4>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#bfb6a4]">
                      Emotional Signal
                    </p>
                    <p className="mt-0.5 text-[12.5px] text-[#f5f0e6]">{activeMood.evokes}</p>
                  </div>
                </div>

                <p className="mt-5 text-[13.5px] font-light leading-relaxed text-[#e2dacb]/88 max-w-[65ch]">
                  {activeMood.impression}
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <MeterBar
                    label="Energy & Brightness"
                    valueLabel={`${activeMood.energyLevel} / 5`}
                    fill={activeMood.energyLevel * 20}
                    accentHex={activeMood.accentHex}
                  />
                  <MeterBar
                    label="Warmth & Depth"
                    valueLabel={`${activeMood.warmthLevel} / 5`}
                    fill={activeMood.warmthLevel * 20}
                    accentHex={activeMood.accentHex}
                  />
                </div>

                <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#c8ae7d] mb-2">
                      Signature Notes
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {activeMood.keyNotes.map((note) => (
                        <span
                          key={note}
                          className="px-2.5 py-1 text-[11px] border border-white/15 text-[#e2dacb]"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#c8ae7d] mb-2">
                      Best Wearing Moments
                    </p>
                    <p className="text-[12.5px] font-light text-[#e2dacb]/85 leading-relaxed">
                      {activeMood.bestSetting}
                    </p>
                  </div>
                </div>

                {/* Real Store Examples */}
                <div className="mt-7 pt-6 border-t border-white/10">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#bfb6a4] mb-4">
                    Explore This Mood in Our Boutique
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {activeMood.sampleProductIds.map((id) => {
                      const prod = byId.get(id);
                      if (!prod) return null;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => onSelectProduct(prod)}
                          className="group text-left border border-white/12 hover:border-[#c8ae7d] bg-[#0c0a09] transition-colors cursor-pointer flex flex-col"
                        >
                          <div className="h-[130px] w-full overflow-hidden">
                            <ProductMiniThumb product={prod} />
                          </div>
                          <div className="p-3">
                            <p className="text-[9.5px] tracking-[0.16em] uppercase text-[#c8ae7d] truncate">
                              {prod.brand}
                            </p>
                            <p className="mt-0.5 font-serif text-[15px] leading-snug text-[#f5f0e6] line-clamp-1 group-hover:text-[#e8d9bb]">
                              {prod.name}
                            </p>
                            <p className="mt-1 text-[11px] tabular-nums text-[#bfb6a4]">
                              {prod.priceUgx !== null
                                ? formatPrice(prod.priceUgx, currency)
                                : 'Price on request'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DIFFERENT WEATHER & CLIMATE SCENTS */}
          {activeTab === 'weather' && (
            <div className="pt-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {WEATHER_GUIDES.map((w) => {
                  const active = w.id === activeWeather.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => setSelectedWeatherId(w.id)}
                      className={`text-left p-4 border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white/[0.06] border-[#c8ae7d]'
                          : 'bg-transparent border-white/12 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span style={{ color: w.accentHex }}>{renderWeatherIcon(w.id)}</span>
                        <span className="text-[10px] tracking-[0.14em] uppercase text-[#bfb6a4]">
                          {w.tempRange.split('·')[0].trim()}
                        </span>
                      </div>
                      <p className="mt-2.5 font-serif text-[20px] text-[#f5f0e6]">{w.climate}</p>
                    </button>
                  );
                })}
              </div>

              <div className="border border-white/12 bg-[#120f0e] p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <div>
                    <p
                      className="text-[10.5px] tracking-[0.22em] uppercase font-medium"
                      style={{ color: activeWeather.accentHex }}
                    >
                      {activeWeather.tempRange}
                    </p>
                    <h4 className="mt-1 font-serif text-[28px] text-[#f5f0e6]">
                      {activeWeather.climate}
                    </h4>
                    <p className="mt-2.5 text-[13.5px] font-light leading-relaxed text-[#e2dacb]/88">
                      {activeWeather.summary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-white/10">
                    <div>
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#c8ae7d] mb-2">
                        Reach For
                      </p>
                      <ul className="space-y-1.5 text-[12.5px] font-light text-[#e2dacb]">
                        {activeWeather.wearFamilies.map((f) => (
                          <li key={f}>· {f}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#df8ea8] mb-2">
                        Go Easy / Skip
                      </p>
                      <ul className="space-y-1.5 text-[12.5px] font-light text-[#bfb6a4]">
                        {activeWeather.avoidFamilies.map((f) => (
                          <li key={f}>· {f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[12px]">
                    <div>
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#bfb6a4]">
                        Application Tip
                      </p>
                      <p className="mt-1 text-[#f5f0e6] font-light leading-relaxed">
                        {activeWeather.sprayTip}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#bfb6a4]">
                        Best Concentration
                      </p>
                      <p className="mt-1 text-[#f5f0e6] font-light leading-relaxed">
                        {activeWeather.concentrationTip}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#c8ae7d] mb-4">
                    Matched Bottles for {activeWeather.climate}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {activeWeather.recommendedIds.map((id) => {
                      const prod = byId.get(id);
                      if (!prod) return null;
                      return (
                        <div
                          key={prod.id}
                          className="border border-white/12 bg-[#0c0a09] flex flex-col justify-between"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectProduct(prod)}
                            className="text-left group cursor-pointer"
                          >
                            <div className="h-[140px] w-full overflow-hidden">
                              <ProductMiniThumb product={prod} />
                            </div>
                            <div className="p-3">
                              <p className="text-[9.5px] tracking-[0.16em] uppercase text-[#c8ae7d] truncate">
                                {prod.brand}
                              </p>
                              <p className="mt-0.5 font-serif text-[15px] leading-snug text-[#f5f0e6] line-clamp-2 group-hover:text-[#e8d9bb]">
                                {prod.name}
                              </p>
                            </div>
                          </button>
                          <div className="px-3 pb-3 flex items-center justify-between gap-2">
                            <span className="text-[11px] tabular-nums text-[#bfb6a4]">
                              {prod.priceUgx !== null
                                ? formatPrice(prod.priceUgx, currency)
                                : 'On request'}
                            </span>
                            {onAddToBag && prod.priceUgx !== null && (
                              <button
                                type="button"
                                onClick={() => onAddToBag(prod)}
                                aria-label={`Add ${prod.name} to bag`}
                                className="p-1.5 border border-white/20 text-[#f5f0e6] hover:border-[#c8ae7d] hover:text-[#c8ae7d] transition-colors cursor-pointer"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: PROJECTION, SILLAGE, LONGEVITY & CONCENTRATIONS */}
          {activeTab === 'performance' && (
            <div className="pt-8 space-y-8">
              {/* 4 Concentration Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {CONCENTRATION_LEVELS.map((lvl) => (
                  <div
                    key={lvl.id}
                    className="border border-white/12 bg-[#120f0e] p-5 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10.5px] font-semibold tracking-[0.22em] text-[#c8ae7d]">
                          {lvl.code}
                        </span>
                        <span className="text-[11px] text-[#bfb6a4] tabular-nums">
                          {lvl.oilPercent}
                        </span>
                      </div>
                      <h4 className="mt-1 font-serif text-[22px] text-[#f5f0e6]">{lvl.name}</h4>
                      <p className="mt-2 text-[12px] font-light leading-relaxed text-[#e2dacb]/82">
                        {lvl.summary}
                      </p>
                    </div>

                    <div className="space-y-3 pt-4 border-t border-white/10">
                      <MeterBar
                        label="Oil Strength"
                        valueLabel={lvl.oilPercent}
                        fill={lvl.oilFill}
                        accentHex="#c8ae7d"
                      />
                      <MeterBar
                        label="Longevity"
                        valueLabel={lvl.longevityLabel}
                        fill={lvl.longevityFill}
                        accentHex="#e0b978"
                      />
                      <MeterBar
                        label="Projection"
                        valueLabel={lvl.projectionLabel}
                        fill={lvl.projectionFill}
                        accentHex="#8fb4e2"
                      />
                      <MeterBar
                        label="Sillage Trail"
                        valueLabel={lvl.sillageLabel}
                        fill={lvl.sillageFill}
                        accentHex="#df8ea8"
                      />
                    </div>

                    <p className="text-[11px] text-[#bfb6a4] pt-3 border-t border-white/10">
                      <span className="text-[#c8ae7d] uppercase tracking-[0.12em] mr-1">
                        Best for:
                      </span>
                      {lvl.bestFor}
                    </p>
                  </div>
                ))}
              </div>

              {/* Plain-English 4-Term Guide */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {PERFORMANCE_TERMS.map((item, idx) => (
                  <div key={item.id} className="border-t border-[#c8ae7d]/50 pt-4">
                    <p className="text-[10px] tracking-[0.2em] uppercase text-[#c8ae7d] tabular-nums">
                      0{idx + 1} · Vocabulary
                    </p>
                    <h4 className="mt-1 font-serif text-[22px] text-[#f5f0e6]">{item.term}</h4>
                    <p className="mt-1 text-[12px] font-medium text-[#e8d9bb]">{item.shortRule}</p>
                    <p className="mt-2 text-[12px] font-light leading-relaxed text-[#bfb6a4]">
                      {item.explanation}
                    </p>
                    <p className="mt-3 text-[11.5px] font-light text-[#e2dacb] border-l border-[#c8ae7d]/50 pl-3">
                      {item.tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: SIMILAR FRAGRANCES FOR LESS */}
          {activeTab === 'similar' && (
            <div className="pt-8 space-y-6">
              {/* Filter Bar & Reference Picker */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-[12.5px] font-light text-[#bfb6a4]">
                    Pick an iconic bottle below to compare similar scent DNA, performance, and lower-priced options from our boutique.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-[11px] tracking-[0.1em] uppercase text-[#e2dacb] cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={crossHouseOnly}
                    onChange={(e) => setCrossHouseOnly(e.target.checked)}
                    className="accent-[#c8ae7d]"
                  />
                  <span>Different house only</span>
                </label>
              </div>

              {/* Scrollable Reference Icons Row */}
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                {SIMILAR_FRAGRANCE_GROUPS.map((group) => {
                  const active = group.id === activeGroup.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => setSelectedGroupId(group.id)}
                      className={`px-3.5 py-2 text-[11px] tracking-[0.06em] border whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#f5f0e6] border-[#f5f0e6] text-[#100d0c] font-medium'
                          : 'bg-transparent border-white/18 text-[#e2dacb]/80 hover:border-[#c8ae7d]/70 hover:text-[#f5f0e6]'
                      }`}
                    >
                      {group.referenceLabel}
                    </button>
                  );
                })}
              </div>

              {/* Reference Card */}
              <div className="border border-[#c8ae7d]/45 bg-[#14100d] p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-6">
                <div className="w-[108px] h-[120px] shrink-0 overflow-hidden border border-white/15">
                  {referenceProduct ? (
                    <ProductMiniThumb product={referenceProduct} paddingClassName="p-3.5" />
                  ) : (
                    <div className="w-full h-full bg-[#1f1619] flex items-center justify-center text-[10px] text-[#c8ae7d] p-2 text-center">
                      {activeGroup.referenceLabel}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-[#c8ae7d]">
                    Reference Icon · {activeGroup.family}
                  </p>
                  <h4 className="mt-1 font-serif text-[26px] text-[#f5f0e6]">
                    {activeGroup.referenceLabel}
                  </h4>
                  <p className="mt-0.5 text-[12px] font-medium text-[#e8d9bb]">
                    {activeGroup.dnaTitle}
                  </p>
                  <p className="mt-1.5 text-[12.5px] font-light text-[#bfb6a4] max-w-[68ch]">
                    {activeGroup.profileSummary}
                  </p>
                </div>

                <div className="md:text-right shrink-0 space-y-2">
                  <div>
                    <p className="text-[10px] tracking-[0.18em] uppercase text-[#bfb6a4]">
                      Reference Price
                    </p>
                    <p className="font-serif text-[22px] text-[#f5f0e6] tabular-nums">
                      {referenceProduct && referenceProduct.priceUgx !== null
                        ? formatPrice(referenceProduct.priceUgx, currency)
                        : 'Price on request'}
                    </p>
                  </div>
                  {referenceProduct && (
                    <button
                      type="button"
                      onClick={() => onSelectProduct(referenceProduct)}
                      className="text-[11px] tracking-[0.12em] uppercase text-[#c8ae7d] underline underline-offset-4 hover:text-[#f5f0e6] cursor-pointer"
                    >
                      Inspect original
                    </button>
                  )}
                </div>
              </div>

              {/* Lower-Cost Similar Alternatives Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {filteredAlternatives.map(({ alt, product }) => {
                  const refPrice = referenceProduct?.priceUgx ?? null;
                  const altPrice = product.priceUgx;
                  const canCompare = refPrice !== null && altPrice !== null && altPrice < refPrice;
                  const savingsAmount = canCompare ? refPrice - altPrice : null;
                  const savingsPct = canCompare ? Math.round((savingsAmount! / refPrice) * 100) : null;

                  return (
                    <div
                      key={`${activeGroup.id}-${product.id}`}
                      className="border border-white/14 bg-[#110e0d] flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="relative w-full h-[196px] overflow-hidden block cursor-pointer group"
                        >
                          <ProductMiniThumb product={product} paddingClassName="pt-12 pb-5 px-6" />
                          <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#100d0c]/88 border border-[#c8ae7d]/60 text-[10px] font-medium tracking-[0.12em] uppercase text-[#e8d9bb] tabular-nums">
                            {alt.similarity}% Match
                          </span>
                          {savingsPct !== null && (
                            <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#4d1128] text-[10px] font-medium tracking-[0.1em] uppercase text-[#fbf9f5] tabular-nums">
                              Save {savingsPct}%
                            </span>
                          )}
                        </button>

                        <div className="p-5">
                          <p className="text-[10px] tracking-[0.18em] uppercase text-[#c8ae7d]">
                            {product.brand} · {alt.vibeTag}
                          </p>
                          <h5 className="mt-1 font-serif text-[20px] leading-snug text-[#f5f0e6]">
                            {product.name}
                          </h5>

                          <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
                            <span className="text-[14px] font-medium text-[#f5f0e6] tabular-nums">
                              {altPrice !== null ? formatPrice(altPrice, currency) : 'On request'}
                            </span>
                            {savingsAmount !== null && (
                              <span className="text-[11px] text-[#9ec9b0] tabular-nums">
                                Save {formatPrice(savingsAmount, currency)}
                              </span>
                            )}
                          </div>

                          <p className="mt-2.5 text-[11px] tracking-[0.08em] uppercase text-[#bfb6a4]">
                            {alt.performanceNote}
                          </p>
                          <p className="mt-2 text-[12px] font-light leading-relaxed text-[#e2dacb]/85">
                            {alt.whyItWorks}
                          </p>

                          <div className="mt-3.5 flex flex-wrap gap-1.5">
                            {alt.sharedNotes.map((note) => (
                              <span
                                key={note}
                                className="px-2 py-0.5 text-[10px] border border-white/15 text-[#bfb6a4]"
                              >
                                {note}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="px-5 pb-5 pt-2 flex items-center gap-2">
                        {onAddToBag && altPrice !== null ? (
                          <button
                            type="button"
                            onClick={() => onAddToBag(product)}
                            className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#c8ae7d] hover:bg-[#d8be8e] text-[#100d0c] text-[10.5px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.6} />
                            <span>Add to Bag</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onEnquire
                                ? onEnquire(
                                    `Similar Scent Inquiry · ${product.brand} ${product.name}`,
                                    `Comparing as a lower-cost alternative to ${activeGroup.referenceLabel}.`
                                  )
                                : onSelectProduct(product)
                            }
                            className="flex-1 px-3 py-2.5 bg-[#c8ae7d] hover:bg-[#d8be8e] text-[#100d0c] text-[10.5px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
                          >
                            Inquire
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="px-3.5 py-2.5 border border-white/22 hover:border-[#c8ae7d] text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#f5f0e6] transition-colors cursor-pointer"
                        >
                          Inspect
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] font-light text-[#9c9282]">
                Olfactory comparisons reflect shared note families and style impressions — every bottle listed is an authentic house release stocked or sourced by DÉBONNAIRE. Savings compare listed store prices when both reference and alternative are priced.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
