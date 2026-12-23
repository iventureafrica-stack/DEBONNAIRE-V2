import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ASSETS } from '../../data/brandFilmData';
import { AssetImage } from '../AssetImage';

interface ThreadMilestone {
  id: string;
  number: string;
  title: string;
  caption: string;
  threshold: number; // 0..1 progress along path
  image: string;
  multiply?: boolean;
  cx: number;
  cy: number;
}

const MILESTONES: ThreadMilestone[] = [
  {
    id: 'source',
    number: '01',
    title: 'Curated Houses',
    caption: 'Authenticated flacons and tailoring sourced directly.',
    threshold: 0.14,
    image: ASSETS.perfumeHermes,
    multiply: true,
    cx: 130,
    cy: 112,
  },
  {
    id: 'craft',
    number: '02',
    title: 'Bespoke Craft',
    caption: 'Hand-burnished leather and ceremony couture.',
    threshold: 0.4,
    image: ASSETS.oxfordSide,
    multiply: true,
    cx: 390,
    cy: 64,
  },
  {
    id: 'sanctuary',
    number: '03',
    title: 'Private Stays',
    caption: 'Calm ivory and timber residences across the region.',
    threshold: 0.68,
    image: ASSETS.residenceCanopy,
    multiply: false,
    cx: 660,
    cy: 120,
  },
  {
    id: 'logistics',
    number: '04',
    title: 'Doorstep Delivery',
    caption: 'Gift-wrapped arrival across East & Southern Africa.',
    threshold: 0.94,
    image: ASSETS.luggageCarryBurgundy,
    multiply: true,
    cx: 920,
    cy: 78,
  },
];

// Smooth original vector curve with an understated loop/bend
const THREAD_PATH =
  'M 10 108 C 95 142, 170 96, 255 78 C 335 60, 410 52, 495 82 C 565 106, 610 142, 695 112 C 775 84, 835 58, 920 78 C 965 88, 1005 84, 1040 62';

interface GoldenThreadProps {
  durationMs?: number;
}

export function GoldenThread({ durationMs = 7600 }: GoldenThreadProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const [pathLength, setPathLength] = useState(1200);
  const [progress, setProgress] = useState(0);
  const [hasTriggered, setHasTriggered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [leadPoint, setLeadPoint] = useState({ x: 10, y: 108 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setProgress(1);
        setHasTriggered(true);
      }
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (pathRef.current) {
      try {
        setPathLength(pathRef.current.getTotalLength());
      } catch {
        // Fallback length remains valid
      }
    }
  }, []);

  const runSequence = useCallback(() => {
    if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    if (reducedMotion) {
      setProgress(1);
      return;
    }

    setProgress(0);
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(elapsed / durationMs, 1);
      // Gentle ease-in-out curve for measured boutique pacing
      const eased =
        ratio < 0.5 ? 2 * ratio * ratio : 1 - Math.pow(-2 * ratio + 2, 2) / 2;
      setProgress(eased);

      if (pathRef.current) {
        try {
          const total = pathRef.current.getTotalLength();
          const pt = pathRef.current.getPointAtLength(total * eased);
          setLeadPoint({ x: pt.x, y: pt.y });
        } catch {
          // Ignore SVG query issues
        }
      }

      if (ratio < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [durationMs, reducedMotion]);

  // Trigger automatically once when entering the viewport
  useEffect(() => {
    if (hasTriggered || reducedMotion || !sectionRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasTriggered(true);
          runSequence();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [hasTriggered, reducedMotion, runSequence]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const dashOffset = pathLength * (1 - progress);

  return (
    <div
      ref={sectionRef}
      aria-label="Illuminated Golden Thread Journey"
      className="relative bg-[#0e0c0b] text-[#f5f0e6] py-16 md:py-22 overflow-hidden border-y border-[#c8ae7d]/15"
    >
      <div className="max-w-[1360px] mx-auto px-6 md:px-10">
        {/* Header + Replay button */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-[10.5px] font-medium tracking-[0.26em] uppercase text-[#c8ae7d]">
              The Illuminated Thread
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.9rem,3vw,2.6rem)] font-medium text-[#f5f0e6]">
              From Maison to Doorstep
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setHasTriggered(true);
              runSequence();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#c8ae7d]/35 hover:border-[#e8d9bb] text-[11px] font-medium tracking-[0.16em] uppercase text-[#e8d9bb] transition-colors self-start sm:self-end cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            Replay sequence
          </button>
        </div>

        {/* Desktop Product Cutouts & Milestones */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-4">
          {MILESTONES.map((step) => {
            const lit = progress >= step.threshold;
            return (
              <div
                key={step.id}
                className="flex flex-col items-start transition-opacity duration-700"
                style={{ opacity: lit ? 1 : 0.3 }}
              >
                <div
                  className={`w-full aspect-[4/3] mb-4 overflow-hidden border transition-colors duration-700 flex items-center justify-center ${
                    lit ? 'border-[#c8ae7d]/50' : 'border-[#c8ae7d]/12'
                  } ${step.multiply ? 'bg-[#f6f3ec] p-3' : 'bg-[#1a1512]'}`}
                >
                  <AssetImage
                    src={step.image}
                    alt={step.title}
                    fit={step.multiply ? 'contain' : 'cover'}
                    loading="lazy"
                    className={`w-full h-full ${step.multiply ? 'mix-blend-multiply' : ''}`}
                  />
                </div>
                <span className="text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#c8ae7d] tabular-nums">
                  {step.number}
                </span>
                <h3 className="mt-1 font-serif text-[20px] font-medium text-[#f5f0e6]">
                  {step.title}
                </h3>
                <p className="mt-1 text-[12px] font-light leading-relaxed text-[#bfb6a4]">
                  {step.caption}
                </p>
              </div>
            );
          })}
        </div>

        {/* Illuminated Vector Golden Path (desktop/tablet) */}
        <div className="hidden sm:block relative w-full mt-2">
          <svg
            viewBox="0 0 1050 160"
            className="w-full h-28 md:h-32 overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="dbnGoldGlow" x="-20%" y="-40%" width="140%" height="180%">
                <feGaussianBlur stdDeviation="4" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Understated inactive track */}
            <path
              d={THREAD_PATH}
              stroke="rgba(200,174,125,0.18)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />

            {/* Progressive illuminated golden thread */}
            <path
              ref={pathRef}
              d={THREAD_PATH}
              stroke="#e5ca93"
              strokeWidth="2.2"
              strokeLinecap="round"
              filter="url(#dbnGoldGlow)"
              strokeDasharray={pathLength}
              strokeDashoffset={dashOffset}
            />

            {/* Milestone nodes along path */}
            {MILESTONES.map((step) => {
              const lit = progress >= step.threshold;
              return (
                <g key={`node-${step.id}`}>
                  {lit && (
                    <circle
                      cx={step.cx}
                      cy={step.cy}
                      r="14"
                      fill="rgba(229,202,147,0.18)"
                    />
                  )}
                  <circle
                    cx={step.cx}
                    cy={step.cy}
                    r={lit ? 5.5 : 3.5}
                    fill={lit ? '#f4dfb4' : '#3a3127'}
                    stroke="#c8ae7d"
                    strokeWidth="1.2"
                  />
                </g>
              );
            })}

            {/* Luminous leading-edge bead */}
            {progress > 0 && progress < 1 && (
              <g filter="url(#dbnGoldGlow)">
                <circle cx={leadPoint.x} cy={leadPoint.y} r="7" fill="rgba(244,223,180,0.35)" />
                <circle cx={leadPoint.x} cy={leadPoint.y} r="3.5" fill="#fff6df" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
}
