import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Subtitles,
  Volume2,
  VolumeX,
  BookOpen,
  X,
} from 'lucide-react';
import { ASSETS, FILM_CHAPTERS, type FilmChapter } from '../data/brandFilmData';
import { soundEngine } from '../lib/soundEngine';
import { AssetImage } from './AssetImage';

interface HeroFilmBannerProps {
  onOpenConcierge: (subject?: string) => void;
}

function getKenBurnsClass(mode: FilmChapter['kenBurns']): string {
  if (mode === 'out') return 'animate-ken-out';
  if (mode === 'drift') return 'animate-ken-drift';
  return 'animate-ken-in';
}

function PedestalFrame({
  src,
  alt,
  className = '',
  innerClassName = '',
  arch = true,
  label,
}: {
  src: string;
  alt: string;
  className?: string;
  innerClassName?: string;
  arch?: boolean;
  label?: string;
}) {
  return (
    <div
      className={`relative p-[1px] bg-gradient-to-b from-[#e8d9bb]/55 via-[#c8ae7d]/20 to-[#c8ae7d]/5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${
        arch ? 'arch-frame' : 'rounded-md'
      } ${className}`}
    >
      <div
        className={`relative w-full h-full overflow-hidden bg-[#f7f5f0] flex flex-col items-center justify-center p-5 ${
          arch ? 'arch-frame' : 'rounded-[5px]'
        } ${innerClassName}`}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.9),rgba(241,236,227,0.75)_72%,rgba(222,213,198,0.88))]" />
        <AssetImage
          src={src}
          alt={alt}
          fit="contain"
          className={`relative z-10 mix-blend-multiply drop-shadow-[0_14px_22px_rgba(18,22,20,0.16)] ${
            label ? 'flex-1 min-h-0 w-[82%]' : 'w-[82%] h-[82%]'
          }`}
        />
        {label && (
          <div className="relative z-10 pt-2 pb-1 text-[10px] tracking-[0.2em] uppercase text-[#2d3430]/75 font-medium truncate max-w-[90%] shrink-0">
            {label}
          </div>
        )}
      </div>
    </div>
  );
}

function ChapterVisualStage({ chapter }: { chapter: FilmChapter }) {
  const kb = getKenBurnsClass(chapter.kenBurns);

  switch (chapter.layout) {
    case 'couple-hero':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          {/* Outer offset gold hairline arch */}
          <div className="relative w-[290px] sm:w-[340px] md:w-[380px] lg:w-[410px] xl:w-[445px] h-[390px] sm:h-[440px] md:h-[500px] lg:h-[550px]">
            <div className="pointer-events-none absolute -top-3 -right-3 w-full h-full arch-frame border border-[#c8ae7d]/30" />
            <div className="relative w-full h-full arch-frame overflow-hidden border border-[#e8d9bb]/30 shadow-[0_30px_90px_rgba(0,0,0,0.65)] bg-[#141a17]">
              <AssetImage
                src={ASSETS.couplePortrait}
                alt="Couple dressed in bespoke black tuxedo and ivory silk bow gown"
                objectPosition="center 12%"
                className={`w-full h-full ${kb}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08120e]/45 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      );

    case 'sartorial-duet':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative w-full max-w-[560px] h-[390px] sm:h-[460px] lg:h-[540px]">
            {/* Primary tall arch portrait */}
            <div className="absolute left-0 sm:left-4 top-2 w-[62%] h-[92%] arch-frame overflow-hidden border border-[#c8ae7d]/35 shadow-[0_28px_70px_rgba(0,0,0,0.62)] bg-[#141a17]">
              <AssetImage
                src={ASSETS.couplePortrait}
                alt="Tailored black-tie tuxedo and champagne silk evening couture"
                objectPosition="center 14%"
                className={`w-full h-full ${kb}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08120e]/40 via-transparent to-transparent" />
            </div>
            {/* Complementary tailored Oxford stride */}
            <PedestalFrame
              src={ASSETS.oxfordStride}
              alt="Mid-brown cap-toe Oxford worn beneath tailored charcoal trousers"
              arch={false}
              label="Cap-Toe Oxford"
              className="absolute right-0 bottom-5 w-[50%] h-[50%]"
              innerClassName="justify-between pt-4"
            />
          </div>
        </div>
      );

    case 'fragrance-trio':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative flex items-end gap-3 sm:gap-5 w-full max-w-[600px] justify-center lg:justify-end pt-8">
            <PedestalFrame
              src={ASSETS.perfumeAzzaroSilver}
              alt="Azzaro Wanted chrome flacon"
              label="Wanted"
              className="w-[30%] h-[230px] sm:h-[285px] lg:h-[315px] mb-4"
              innerClassName="justify-between pt-6"
            />
            <PedestalFrame
              src={ASSETS.perfumeHermes}
              alt="Terre d'Hermès eau de toilette"
              label="Terre d'Hermès"
              className={`w-[36%] h-[290px] sm:h-[365px] lg:h-[420px] z-10 ${kb}`}
              innerClassName="justify-between pt-8"
            />
            <PedestalFrame
              src={ASSETS.perfumeAzzaroGold}
              alt="Azzaro Wanted amber gold flacon"
              label="Amber Elixir"
              className="w-[30%] h-[230px] sm:h-[285px] lg:h-[315px] mb-4"
              innerClassName="justify-between pt-6"
            />
          </div>
        </div>
      );

    case 'footwear-macro':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative grid grid-cols-12 gap-3 sm:gap-4 w-full max-w-[590px] h-[360px] sm:h-[420px] lg:h-[480px] items-center">
            <PedestalFrame
              src={ASSETS.oxfordSide}
              alt="Hand-burnished mid-brown leather cap-toe Oxford profile"
              arch={false}
              label="Burnished Oxford"
              className="col-span-7 h-[56%] self-start"
              innerClassName="justify-between pt-4"
            />
            <PedestalFrame
              src={ASSETS.bootSide}
              alt="ALDO black smooth leather side-zip boot"
              arch={true}
              label="Evening Boot"
              className="col-span-5 row-span-2 h-[82%] self-center"
              innerClassName="justify-between pt-6"
            />
            <PedestalFrame
              src={ASSETS.bootMacroToe}
              alt="Macro leather grain and welt stitch craftsmanship"
              arch={false}
              label="Welt Craft Detail"
              className="col-span-7 h-[40%] self-end"
              innerClassName="justify-between pt-3"
            />
          </div>
        </div>
      );

    case 'heritage-duet':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative w-full max-w-[600px] h-[390px] sm:h-[460px] lg:h-[520px]">
            {/* Warm woven artisan courtyard */}
            <div className="absolute right-0 top-6 w-[74%] h-[68%] rounded-md overflow-hidden border border-[#c8ae7d]/30 shadow-[0_26px_70px_rgba(0,0,0,0.6)]">
              <AssetImage
                src={ASSETS.residencePatio}
                alt="Courtyard lounge with hand-woven African wall discs and teak furniture"
                className={`w-full h-full ${kb}`}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08120e]/35 via-transparent to-transparent" />
            </div>
            {/* Portrait inset */}
            <div className="absolute left-0 bottom-0 w-[44%] h-[76%] arch-frame overflow-hidden border border-[#e8d9bb]/40 shadow-[0_26px_70px_rgba(0,0,0,0.72)] bg-[#141a17]">
              <AssetImage
                src={ASSETS.couplePortrait}
                alt="Couple portrait representing contemporary African distinction"
                objectPosition="center 12%"
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      );

    case 'residence-panorama':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative grid grid-cols-12 gap-4 w-full max-w-[620px] h-[370px] sm:h-[430px] lg:h-[480px]">
            <div className="col-span-7 h-full rounded-md overflow-hidden border border-[#c8ae7d]/30 shadow-[0_28px_70px_rgba(0,0,0,0.6)]">
              <AssetImage
                src={ASSETS.residenceSalon}
                alt="Grand open-plan living salon with marble centerpiece and African sculptures"
                className={`w-full h-full ${kb}`}
              />
            </div>
            <div className="col-span-5 flex flex-col gap-4 h-full">
              <div className="flex-1 rounded-md overflow-hidden border border-[#c8ae7d]/25 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <AssetImage
                  src={ASSETS.residenceCanopy}
                  alt="Canopy master bedroom sanctuary in ivory and camel"
                  className="w-full h-full"
                />
              </div>
              <div className="flex-1 rounded-md overflow-hidden border border-[#c8ae7d]/25 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <AssetImage
                  src={ASSETS.residenceStudy}
                  alt="Private executive study with dark timber shutters"
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      );

    case 'logistics-showcase':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-3 w-full max-w-[620px] items-end">
            <PedestalFrame
              src={ASSETS.luggageCarryBurgundy}
              alt="Burgundy hard-shell cabin spinner"
              arch={false}
              label="Cabin Case"
              className="h-[240px] sm:h-[310px] lg:h-[350px]"
              innerClassName="justify-between pt-5"
            />
            <PedestalFrame
              src={ASSETS.luggageCarryNavy}
              alt="Navy hard-shell cabin spinner"
              arch={false}
              label="Executive Case"
              className="h-[240px] sm:h-[340px] lg:h-[390px]"
              innerClassName="justify-between pt-5"
            />
            <PedestalFrame
              src={ASSETS.luggageDuffle}
              alt="Navy structured weekender duffle bag"
              arch={false}
              label="Weekender"
              className="h-[210px] sm:h-[260px] lg:h-[290px]"
              innerClassName="justify-between pt-4"
            />
            <PedestalFrame
              src={ASSETS.luggageBackpack}
              alt="Navy pebbled leather monogram backpack"
              arch={false}
              label="Travel Pack"
              className="h-[210px] sm:h-[290px] lg:h-[330px]"
              innerClassName="justify-between pt-4"
            />
          </div>
        </div>
      );

    case 'reserve-card':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative w-full max-w-[540px] flex flex-col items-center">
            <div className="pointer-events-none absolute -inset-12 rounded-full bg-[radial-gradient(circle,rgba(130,28,62,0.42),rgba(200,174,125,0.12)_45%,transparent_72%)] blur-2xl" />
            <div className="relative w-full max-w-[490px] animate-float-card">
              <AssetImage
                src={ASSETS.reserveCard}
                alt="DÉBONNAIRE Lifestyle Reserve brushed burgundy metal card"
                fit="contain"
                className="w-full h-auto drop-shadow-[0_40px_70px_rgba(0,0,0,0.75)] rounded-[18px]"
              />
            </div>
            <p className="relative mt-6 text-[11px] tracking-[0.28em] uppercase text-[#e2dacb]/70 font-light">
              Concept Reserve Card · Est. 2026
            </p>
          </div>
        </div>
      );

    case 'finale-manifesto':
      return (
        <div className="relative w-full h-full flex items-center justify-center lg:justify-end">
          <div className="relative flex flex-col items-center">
            <div className="relative w-[260px] sm:w-[310px] lg:w-[360px] h-[350px] sm:h-[420px] lg:h-[480px]">
              <div className="pointer-events-none absolute inset-0 arch-frame scale-105 border border-[#c8ae7d]/25" />
              <div className="relative w-full h-full arch-frame overflow-hidden border border-[#e8d9bb]/40 shadow-[0_32px_90px_rgba(0,0,0,0.7)]">
                <AssetImage
                  src={ASSETS.couplePortrait}
                  alt="DÉBONNAIRE finale portrait"
                  objectPosition="center 12%"
                  className={`w-full h-full ${kb}`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08120e]/60 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </div>
      );
  }
}

export function HeroFilmBanner({ onOpenConcierge }: HeroFilmBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showScriptModal, setShowScriptModal] = useState(false);
  const [progress, setProgress] = useState(0);
  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);

  const chapter = FILM_CHAPTERS[activeIndex];

  // Auto-advance timer with smooth progress bar
  useEffect(() => {
    if (!isPlaying || showScriptModal) {
      lastTickRef.current = null;
      return;
    }

    let rafId = 0;
    const duration = chapter.durationMs;

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;
      elapsedRef.current += delta;

      const ratio = Math.min(elapsedRef.current / duration, 1);
      setProgress(ratio);

      if (elapsedRef.current >= duration) {
        elapsedRef.current = 0;
        setProgress(0);
        setActiveIndex((prev) => (prev + 1) % FILM_CHAPTERS.length);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeIndex, isPlaying, chapter.durationMs, showScriptModal]);

  // Speak voice-over narration when chapter changes & sound is unmuted
  useEffect(() => {
    if (!isMuted && isPlaying) {
      soundEngine.speakChapter(chapter.voiceOver);
    }
  }, [activeIndex, isMuted, isPlaying, chapter.voiceOver]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      soundEngine.dispose();
    };
  }, []);

  const goToChapter = (index: number) => {
    const wrapped = (index + FILM_CHAPTERS.length) % FILM_CHAPTERS.length;
    elapsedRef.current = 0;
    lastTickRef.current = null;
    setProgress(0);
    setActiveIndex(wrapped);
  };

  const toggleSound = () => {
    if (isMuted) {
      soundEngine.startAmbient();
      setIsMuted(false);
      if (isPlaying) {
        soundEngine.speakChapter(chapter.voiceOver);
      }
    } else {
      soundEngine.setMuted(true);
      setIsMuted(true);
    }
  };

  const togglePlay = () => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (!next) {
        soundEngine.stopSpeech();
      } else if (!isMuted) {
        soundEngine.speakChapter(chapter.voiceOver);
      }
      return next;
    });
  };

  return (
    <section
      id="film"
      aria-label="DÉBONNAIRE Brand Film"
      className="relative w-full min-h-[100svh] lg:h-[96vh] lg:min-h-[760px] lg:max-h-[1000px] overflow-hidden bg-[#08120e] flex flex-col justify-between"
    >
      {/* Dynamic deep forest & chapter-tinted ambient light backdrop */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-1000"
        style={{
          background: `radial-gradient(circle at 72% 48%, ${chapter.ambientGlow}, rgba(12,26,20,0.45) 42%, rgba(8,18,14,1) 76%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_85%,rgba(22,46,36,0.45),transparent_55%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#08120e] via-[#08120e]/85 to-transparent" />

      {/* Subtle top-edge editorial spacer for fixed header */}
      <div className="h-20 shrink-0" />

      {/* Main cinematic stage */}
      <div className="relative z-10 flex-1 max-w-[1380px] w-full mx-auto px-6 md:px-14 lg:px-16 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-12 py-4">
        {/* Left column: Editorial Typography & Generous Negative Space */}
        <div
          key={`copy-${chapter.id}`}
          className="w-full lg:w-[44%] flex flex-col items-start text-left animate-caption"
        >
          <div className="flex items-center gap-3 text-[11px] font-light tracking-[0.26em] uppercase text-[#c8ae7d] mb-5">
            <span className="tabular-nums">Chapter {chapter.number}</span>
            <span aria-hidden="true" className="text-[#c8ae7d]/50">
              ·
            </span>
            <span>{chapter.chapterLabel}</span>
          </div>

          <h1 className="text-[clamp(2.2rem,4.6vw,4.1rem)] font-light tracking-[0.14em] leading-[1.08] text-[#f5f0e6] uppercase text-balance">
            {chapter.title}
          </h1>

          {chapter.subtitle && (
            <p className="mt-4 font-serif italic text-[clamp(1.25rem,2vw,1.65rem)] text-[#dac59b] tracking-[0.03em] font-light">
              {chapter.subtitle}
            </p>
          )}

          {/* Hairline golden divider */}
          <div className="w-14 h-[1px] bg-[#c8ae7d]/55 my-6" />

          {/* Clean understated actions */}
          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#collection"
              className="px-6 py-3 text-[11px] font-medium tracking-[0.22em] uppercase text-[#08120e] bg-[#f5f0e6] hover:bg-[#e8d9bb] transition-colors rounded-sm whitespace-nowrap"
            >
              Explore Archive
            </a>
            <button
              type="button"
              onClick={() => setShowScriptModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 text-[11px] font-light tracking-[0.2em] uppercase text-[#e2dacb] border border-[#c8ae7d]/35 hover:border-[#e8d9bb]/70 hover:text-[#f5f0e6] transition-colors rounded-sm whitespace-nowrap cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
              Read Script
            </button>
          </div>
        </div>

        {/* Right column: Choreographed Curated Visual Stage */}
        <div
          key={`stage-${chapter.id}`}
          className="w-full lg:w-[56%] h-[360px] sm:h-[440px] lg:h-[550px] flex items-center justify-center animate-caption"
        >
          <ChapterVisualStage chapter={chapter} />
        </div>
      </div>

      {/* Reference-video-inspired edge navigation arrows */}
      <button
        type="button"
        onClick={() => goToChapter(activeIndex - 1)}
        aria-label="Previous chapter"
        className="hidden md:flex items-center justify-center absolute left-4 lg:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#08120e]/45 border border-[#c8ae7d]/25 text-[#e2dacb] hover:bg-[#08120e]/80 hover:border-[#c8ae7d]/60 hover:text-[#f5f0e6] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8ae7d]"
      >
        <ChevronLeft className="w-5 h-5" strokeWidth={1.25} />
      </button>
      <button
        type="button"
        onClick={() => goToChapter(activeIndex + 1)}
        aria-label="Next chapter"
        className="hidden md:flex items-center justify-center absolute right-4 lg:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-[#08120e]/45 border border-[#c8ae7d]/25 text-[#e2dacb] hover:bg-[#08120e]/80 hover:border-[#c8ae7d]/60 hover:text-[#f5f0e6] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8ae7d]"
      >
        <ChevronRight className="w-5 h-5" strokeWidth={1.25} />
      </button>

      {/* Bottom Cinematic Control Dock: Captions + Timeline + Sound Toggle */}
      <div className="relative z-20 w-full max-w-[1380px] mx-auto px-6 md:px-14 lg:px-16 pb-7 pt-2 flex flex-col gap-5">
        {/* Measured On-Screen Voice-Over Caption */}
        <div className="min-h-[48px] flex items-end justify-between gap-6">
          {showCaptions ? (
            <p
              key={`caption-${chapter.id}`}
              className="max-w-[68ch] text-[13.5px] sm:text-[15px] font-light tracking-[0.04em] leading-relaxed text-[#f5f0e6]/95 animate-caption"
            >
              “{chapter.caption}”
            </p>
          ) : (
            <div />
          )}

          {/* Discrete desktop chapter counter */}
          <div className="hidden sm:flex items-center gap-2 text-[11px] tracking-[0.22em] text-[#c8ae7d]/90 tabular-nums shrink-0">
            <span>{chapter.number}</span>
            <span className="text-[#c8ae7d]/40">/</span>
            <span className="text-[#e2dacb]/60">0{FILM_CHAPTERS.length}</span>
          </div>
        </div>

        {/* Hairline separator + Controls Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#c8ae7d]/18 pt-4">
          {/* Chapter scrubber progress bars (seamless looping cue) */}
          <div
            className="flex items-center gap-2 flex-1 max-w-[440px]"
            role="tablist"
            aria-label="Film chapters"
          >
            {FILM_CHAPTERS.map((item, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Chapter ${item.number}: ${item.chapterLabel}`}
                  onClick={() => goToChapter(idx)}
                  className="group relative py-2 flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c8ae7d]"
                >
                  <span className="block h-[2px] w-full bg-[#e2dacb]/22 rounded-full overflow-hidden group-hover:bg-[#e2dacb]/40 transition-colors">
                    <span
                      className="block h-full bg-[#c8ae7d] hero-progress-fill"
                      style={{
                        transform: `scaleX(${isPast ? 1 : isActive ? progress : 0})`,
                      }}
                    />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Playback, Captions, and Prominent Visible Sound Toggle */}
          <div className="flex items-center gap-3 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => goToChapter(activeIndex - 1)}
              aria-label="Previous chapter"
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-sm border border-[#c8ae7d]/25 text-[#e2dacb] hover:border-[#c8ae7d]/60 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => goToChapter(activeIndex + 1)}
              aria-label="Next chapter"
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-sm border border-[#c8ae7d]/25 text-[#e2dacb] hover:border-[#c8ae7d]/60 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause film' : 'Play film'}
              className="w-10 h-10 flex items-center justify-center rounded-sm border border-[#c8ae7d]/28 text-[#f5f0e6] hover:border-[#c8ae7d]/70 hover:bg-[#162e24]/50 transition-colors cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" strokeWidth={1.5} />
              ) : (
                <Play className="w-4 h-4 ml-0.5" strokeWidth={1.5} />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowCaptions((prev) => !prev)}
              aria-label={showCaptions ? 'Hide captions' : 'Show captions'}
              aria-pressed={showCaptions}
              className={`w-10 h-10 flex items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                showCaptions
                  ? 'border-[#c8ae7d]/60 text-[#e8d9bb] bg-[#c8ae7d]/10'
                  : 'border-[#c8ae7d]/25 text-[#bfb6a4] hover:border-[#c8ae7d]/50'
              }`}
            >
              <Subtitles className="w-4 h-4" strokeWidth={1.5} />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Enable film sound and voice-over' : 'Mute film sound'}
              aria-pressed={!isMuted}
              className={`inline-flex items-center gap-2.5 px-4 h-10 rounded-sm border text-[11px] font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                !isMuted
                  ? 'bg-[#c8ae7d] border-[#c8ae7d] text-[#08120e]'
                  : 'bg-[#0c1a14]/70 border-[#c8ae7d]/45 text-[#f5f0e6] hover:border-[#e8d9bb]'
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4" strokeWidth={1.5} />
                  <span>Sound Off</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" strokeWidth={1.5} />
                  <span>Sound On</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full Voice-Over Script Reading Modal */}
      {showScriptModal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060e0b]/86 backdrop-blur-md p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="script-modal-title"
          onClick={() => setShowScriptModal(false)}
        >
          <div
            className="relative w-full max-w-[680px] max-h-[84vh] overflow-y-auto bg-[#0c1a14] border border-[#c8ae7d]/30 rounded-md p-8 md:p-12 shadow-[0_32px_90px_rgba(0,0,0,0.8)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] tracking-[0.26em] uppercase text-[#c8ae7d] mb-2">
                  Voice-Over Script
                </p>
                <h2
                  id="script-modal-title"
                  className="text-2xl font-light tracking-[0.14em] uppercase text-[#f5f0e6]"
                >
                  Luxury, Closer Than Ever
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                aria-label="Close script"
                className="w-10 h-10 flex items-center justify-center border border-[#c8ae7d]/25 text-[#e2dacb] hover:border-[#c8ae7d] hover:text-[#f5f0e6] rounded-sm cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-5 border-t border-[#c8ae7d]/15 pt-6">
              {FILM_CHAPTERS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    goToChapter(idx);
                    setShowScriptModal(false);
                  }}
                  className="w-full text-left group flex gap-5 items-baseline py-2 hover:bg-[#162e24]/40 -mx-3 px-3 rounded-sm transition-colors cursor-pointer"
                >
                  <span className="text-[11px] tracking-[0.2em] text-[#c8ae7d]/80 tabular-nums shrink-0">
                    {item.number}
                  </span>
                  <div>
                    <p className="text-[15px] font-light tracking-[0.02em] leading-relaxed text-[#f5f0e6]/90 group-hover:text-[#e8d9bb]">
                      {item.voiceOver}
                    </p>
                    <p className="text-[10px] tracking-[0.22em] uppercase text-[#bfb6a4]/65 mt-1">
                      {item.chapterLabel}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-10 pt-6 border-t border-[#c8ae7d]/15 flex flex-wrap items-center justify-between gap-4">
              <p className="font-serif italic text-lg text-[#dac59b]">
                DÉBONNAIRE. Dress with distinction. Wear a legacy.
              </p>
              <button
                type="button"
                onClick={() => {
                  setShowScriptModal(false);
                  onOpenConcierge('Private Film Consultation');
                }}
                className="px-5 py-2.5 text-[11px] font-medium tracking-[0.2em] uppercase text-[#08120e] bg-[#c8ae7d] hover:bg-[#dac59b] rounded-sm cursor-pointer"
              >
                Inquire Privately
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
