import { useEffect, useMemo, useState } from 'react';
import { Ruler, RotateCcw, X } from 'lucide-react';

export type SizingTab = 'tailoring' | 'footwear';
type Unit = 'cm' | 'in';
type FitPreference = 'Slim' | 'Tailored' | 'Relaxed';
type GarmentType = 'Jacket / Tuxedo' | 'Dress Shirt' | 'Trousers' | 'Evening Couture';
type FootWidth = 'Narrow' | 'Standard' | 'Wide';
type ShoeLast = 'Cap-Toe Oxford' | 'Side-Zip Boot';

interface SizingGuideModalProps {
  open: boolean;
  initialTab?: SizingTab;
  productName?: string;
  onClose: () => void;
  onSendToConcierge: (subject: string, measurementsSummary?: string) => void;
}

const STORAGE_KEY = 'debonnaire_measurements_v1';

const TAILORING_CHART = [
  { alpha: 'XS', uk: '34', eu: '44', us: '34', chestCm: 88, waistCm: 74, hipCm: 90, shoulderCm: 43, sleeveCm: 61, neckCm: 37 },
  { alpha: 'S', uk: '36', eu: '46', us: '36', chestCm: 92, waistCm: 78, hipCm: 94, shoulderCm: 44.5, sleeveCm: 62.5, neckCm: 38.5 },
  { alpha: 'M', uk: '38', eu: '48', us: '38', chestCm: 96, waistCm: 82, hipCm: 98, shoulderCm: 46, sleeveCm: 64, neckCm: 39.5 },
  { alpha: 'M/L', uk: '40', eu: '50', us: '40', chestCm: 101, waistCm: 87, hipCm: 103, shoulderCm: 47.5, sleeveCm: 65, neckCm: 41 },
  { alpha: 'L', uk: '42', eu: '52', us: '42', chestCm: 106, waistCm: 92, hipCm: 108, shoulderCm: 49, sleeveCm: 66, neckCm: 42 },
  { alpha: 'XL', uk: '44', eu: '54', us: '44', chestCm: 112, waistCm: 98, hipCm: 113, shoulderCm: 50.5, sleeveCm: 67, neckCm: 43.5 },
  { alpha: 'XXL', uk: '46', eu: '56', us: '46', chestCm: 118, waistCm: 104, hipCm: 119, shoulderCm: 52, sleeveCm: 68, neckCm: 45 },
];

const FOOTWEAR_CHART = [
  { eu: '39', uk: '5.5', us: '6.5', cm: 24.4 },
  { eu: '40', uk: '6', us: '7', cm: 25.0 },
  { eu: '40.5', uk: '6.5', us: '7.5', cm: 25.4 },
  { eu: '41', uk: '7', us: '8', cm: 25.8 },
  { eu: '41.5', uk: '7.5', us: '8.5', cm: 26.2 },
  { eu: '42', uk: '8', us: '9', cm: 26.7 },
  { eu: '42.5', uk: '8.5', us: '9.5', cm: 27.1 },
  { eu: '43', uk: '9', us: '10', cm: 27.5 },
  { eu: '44', uk: '9.5', us: '10.5', cm: 28.0 },
  { eu: '44.5', uk: '10', us: '11', cm: 28.4 },
  { eu: '45', uk: '10.5', us: '11.5', cm: 28.8 },
  { eu: '46', uk: '11.5', us: '12.5', cm: 29.6 },
];

interface MeasureZone {
  id: string;
  num: string;
  label: string;
  instruction: string;
}

const TAILOR_ZONES: MeasureZone[] = [
  {
    id: 'neck',
    num: '01',
    label: 'Collar / Neck',
    instruction: 'Wrap the tape smoothly around the base of the neck where a dress collar sits, keeping one finger’s ease.',
  },
  {
    id: 'shoulder',
    num: '02',
    label: 'Shoulder Width',
    instruction: 'Measure across the upper back from one shoulder seam bone straight across to the other.',
  },
  {
    id: 'chest',
    num: '03',
    label: 'Chest / Bust',
    instruction: 'Keep the tape level under the arms across the fullest part of the chest. Breathe naturally and avoid pulling tight.',
  },
  {
    id: 'sleeve',
    num: '04',
    label: 'Sleeve Length',
    instruction: 'From the outer shoulder point, trace down a slightly bent arm to the wrist bone where the cuff rests.',
  },
  {
    id: 'waist',
    num: '05',
    label: 'Natural Waist',
    instruction: 'Measure around the narrowest point of the torso, or slightly lower where you prefer tailored trousers to sit.',
  },
  {
    id: 'hip',
    num: '06',
    label: 'Seat / Hip',
    instruction: 'Stand with heels together and measure smoothly around the fullest part of the hips with the tape parallel to the floor.',
  },
  {
    id: 'inseam',
    num: '07',
    label: 'Inseam',
    instruction: 'Measure from the inner thigh seam straight down to your preferred trouser break at the shoe vamp.',
  },
];

const FOOT_ZONES: MeasureZone[] = [
  {
    id: 'length',
    num: '01',
    label: 'Heel-to-Toe Length',
    instruction: 'Stand barefoot on paper with your heel lightly against a wall. Mark the tip of your longest toe and measure straight to the edge.',
  },
  {
    id: 'width',
    num: '02',
    label: 'Forefoot / Ball Width',
    instruction: 'Measure around the widest part of the foot across the ball joint while standing so your full weight spreads naturally.',
  },
  {
    id: 'instep',
    num: '03',
    label: 'Instep Profile',
    instruction: 'For closed-lacing Oxfords and sleek side-zip boots, note if you have a high arch so our atelier advises on half-size allowance.',
  },
];

interface SavedProfile {
  unit: Unit;
  garment: GarmentType;
  fit: FitPreference;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  shoulderCm: number;
  sleeveCm: number;
  neckCm: number;
  inseamCm: number;
  footCm: number;
  footWidth: FootWidth;
  shoeLast: ShoeLast;
}

const DEFAULT_PROFILE: SavedProfile = {
  unit: 'cm',
  garment: 'Jacket / Tuxedo',
  fit: 'Tailored',
  chestCm: 98,
  waistCm: 84,
  hipCm: 99,
  shoulderCm: 46,
  sleeveCm: 64,
  neckCm: 40,
  inseamCm: 81,
  footCm: 26.7,
  footWidth: 'Standard',
  shoeLast: 'Cap-Toe Oxford',
};

function fmt(cmVal: number, unit: Unit, decimals = 1): string {
  if (unit === 'in') {
    return `${(cmVal / 2.54).toFixed(decimals)}"`;
  }
  return `${decimals === 0 ? Math.round(cmVal) : cmVal.toFixed(1)} cm`;
}

export function SizingGuideModal({
  open,
  initialTab = 'tailoring',
  productName,
  onClose,
  onSendToConcierge,
}: SizingGuideModalProps) {
  const [tab, setTab] = useState<SizingTab>(initialTab);
  const [activeZone, setActiveZone] = useState<string>('chest');
  const [activeFootZone, setActiveFootZone] = useState<string>('length');
  const [profile, setProfile] = useState<SavedProfile>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_PROFILE, ...(JSON.parse(raw) as Partial<SavedProfile>) };
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_PROFILE;
  });

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage errors
    }
  }, [profile]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const tailoredMatch = useMemo(() => {
    const easeBias = profile.fit === 'Slim' ? -1.5 : profile.fit === 'Relaxed' ? 2.5 : 0;
    const targetChest = profile.chestCm + easeBias;
    const targetWaist = profile.waistCm + easeBias;

    let bestIdx = 0;
    let bestScore = Infinity;

    TAILORING_CHART.forEach((row, idx) => {
      const score =
        profile.garment === 'Trousers'
          ? Math.abs(row.waistCm - targetWaist) + Math.abs(row.hipCm - profile.hipCm) * 0.4
          : Math.abs(row.chestCm - targetChest) + Math.abs(row.waistCm - targetWaist) * 0.35;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });
    return { row: TAILORING_CHART[bestIdx], index: bestIdx };
  }, [profile.chestCm, profile.waistCm, profile.hipCm, profile.fit, profile.garment]);

  const footwearMatch = useMemo(() => {
    const widthAdjustment =
      profile.footWidth === 'Wide'
        ? profile.shoeLast === 'Cap-Toe Oxford'
          ? 0.45
          : 0.35
        : profile.footWidth === 'Narrow'
        ? -0.2
        : 0;
    const effectiveCm = profile.footCm + widthAdjustment;

    let bestIdx = FOOTWEAR_CHART.length - 1;
    for (let i = 0; i < FOOTWEAR_CHART.length; i += 1) {
      if (FOOTWEAR_CHART[i].cm >= effectiveCm - 0.15) {
        bestIdx = i;
        break;
      }
    }
    return { row: FOOTWEAR_CHART[bestIdx], index: bestIdx };
  }, [profile.footCm, profile.footWidth, profile.shoeLast]);

  if (!open) return null;

  const currentZone =
    TAILOR_ZONES.find((z) => z.id === activeZone) || TAILOR_ZONES[2];
  const currentFootZone =
    FOOT_ZONES.find((z) => z.id === activeFootZone) || FOOT_ZONES[0];

  const handleNumberChange = (field: keyof SavedProfile, rawValue: string) => {
    const num = Number(rawValue);
    if (!Number.isFinite(num)) return;
    const cmVal = profile.unit === 'in' ? num * 2.54 : num;
    setProfile((prev) => ({ ...prev, [field]: cmVal }));
  };

  const displayInput = (cmVal: number, decimals = 1) =>
    profile.unit === 'in'
      ? Number((cmVal / 2.54).toFixed(decimals))
      : Number(cmVal.toFixed(decimals));

  const sendMeasurements = () => {
    if (tab === 'tailoring') {
      const m = tailoredMatch.row;
      const summary = [
        `Bespoke ${profile.garment} (${profile.fit} fit)`,
        `Recommended Size: ${m.alpha} · EU ${m.eu} / UK ${m.uk} / US ${m.us}`,
        `Chest/Bust: ${fmt(profile.chestCm, profile.unit)}`,
        `Waist: ${fmt(profile.waistCm, profile.unit)}`,
        `Hip/Seat: ${fmt(profile.hipCm, profile.unit)}`,
        `Shoulder: ${fmt(profile.shoulderCm, profile.unit)}`,
        `Sleeve: ${fmt(profile.sleeveCm, profile.unit)}`,
        `Neck: ${fmt(profile.neckCm, profile.unit)}`,
        `Inseam: ${fmt(profile.inseamCm, profile.unit)}`,
      ].join(' · ');
      onClose();
      onSendToConcierge(
        productName ? `Tailoring Measurements — ${productName}` : `Bespoke Tailoring (${m.alpha} / EU ${m.eu})`,
        summary
      );
    } else {
      const m = footwearMatch.row;
      const summary = [
        `${profile.shoeLast} (${profile.footWidth} width)`,
        `Foot Length: ${fmt(profile.footCm, profile.unit)}`,
        `Recommended: EU ${m.eu} · UK ${m.uk} · US ${m.us}`,
      ].join(' · ');
      onClose();
      onSendToConcierge(
        productName ? `Footwear Sizing — ${productName}` : `Footwear Fit Request (EU ${m.eu})`,
        summary
      );
    }
  };

  const fitGuidance =
    tab === 'tailoring'
      ? profile.fit === 'Slim'
        ? 'Close-cut silhouette with crisp shoulder framing. Consider half-inch ease if layering heavier wool.'
        : profile.fit === 'Relaxed'
        ? 'Generous drape through the chest and waist for effortless movement and breathability.'
        : 'Balanced house cut matching classic Italian and Savile Row proportion with subtle waist shaping.'
      : profile.footWidth === 'Wide'
      ? `Half-size allowance factored in for ${profile.shoeLast === 'Cap-Toe Oxford' ? 'closed-lacing Oxford' : 'sleek almond-toe boot'} comfort across the ball of the foot.`
      : profile.footWidth === 'Narrow'
      ? 'True-to-heel lock recommended; a thin dress insole may refine volume on unlined styles.'
      : `Balanced standard D-width recommendation for the ${profile.shoeLast} last worn with fine dress socks.`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sizing-modal-title"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#1c0c12]/68 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[1040px] max-h-[92vh] overflow-y-auto bg-[#fbf9f5] border border-[#e2d9c9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-20 bg-[#fbf9f5]/96 backdrop-blur-md border-b border-[#e5ddd0] px-6 sm:px-9 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Ruler className="w-5 h-5 text-[#4d1128] shrink-0" strokeWidth={1.4} />
            <div>
              <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#756764]">
                Atelier Fit Reference{productName ? ` · ${productName}` : ''}
              </p>
              <h2
                id="sizing-modal-title"
                className="font-serif text-[24px] sm:text-[28px] font-medium leading-tight text-[#4d1128]"
              >
                Sizing & Measurements Guide
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Unit Switcher */}
            <div
              role="group"
              aria-label="Measurement units"
              className="inline-flex border border-[#d6cab7] bg-[#f2ece2]"
            >
              {(['cm', 'in'] as Unit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setProfile((prev) => ({ ...prev, unit: u }))}
                  className={`px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                    profile.unit === u
                      ? 'bg-[#4d1128] text-[#fbf9f5]'
                      : 'text-[#4f4143] hover:text-[#231117]'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close sizing guide"
              className="w-9 h-9 flex items-center justify-center border border-[#d6cab7] text-[#231117] hover:border-[#4d1128] cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="px-6 sm:px-9 pt-5 border-b border-[#ece5d9] flex items-center justify-between gap-4 flex-wrap">
          <div role="tablist" aria-label="Sizing guide sections" className="flex items-center gap-6">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'tailoring'}
              onClick={() => setTab('tailoring')}
              className={`pb-3.5 text-[12px] font-medium tracking-[0.12em] uppercase border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'tailoring'
                  ? 'border-[#4d1128] text-[#4d1128]'
                  : 'border-transparent text-[#756764] hover:text-[#231117]'
              }`}
            >
              Bespoke Tailoring
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'footwear'}
              onClick={() => setTab('footwear')}
              className={`pb-3.5 text-[12px] font-medium tracking-[0.12em] uppercase border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'footwear'
                  ? 'border-[#4d1128] text-[#4d1128]'
                  : 'border-transparent text-[#756764] hover:text-[#231117]'
              }`}
            >
              Footwear
            </button>
          </div>

          <button
            type="button"
            onClick={() => setProfile(DEFAULT_PROFILE)}
            className="pb-3 inline-flex items-center gap-1.5 text-[11px] text-[#756764] hover:text-[#4d1128] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            Reset measurements
          </button>
        </div>

        {/* Main Content Area */}
        <div className="p-6 sm:p-9 space-y-10">
          {tab === 'tailoring' ? (
            <>
              {/* Calculator + Diagram Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Left: Interactive Inputs */}
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-2.5">
                      Garment & Cut
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(
                        ['Jacket / Tuxedo', 'Dress Shirt', 'Trousers', 'Evening Couture'] as GarmentType[]
                      ).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setProfile((prev) => ({ ...prev, garment: g }))}
                          className={`px-3.5 py-2 text-[11px] font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                            profile.garment === g
                              ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                              : 'bg-transparent border-[#d6cab7] text-[#4f4143] hover:border-[#4d1128]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-2.5">
                      Preferred Fit
                    </p>
                    <div className="inline-flex border border-[#d6cab7] bg-[#f2ece2]">
                      {(['Slim', 'Tailored', 'Relaxed'] as FitPreference[]).map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setProfile((prev) => ({ ...prev, fit: f }))}
                          className={`px-4 py-2 text-[11px] font-medium transition-colors cursor-pointer ${
                            profile.fit === f
                              ? 'bg-[#4d1128] text-[#fbf9f5]'
                              : 'text-[#4f4143] hover:text-[#231117]'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Numeric Measurement Fields */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-1">
                    {(
                      [
                        { field: 'chestCm', zone: 'chest', label: 'Chest / Bust', minCm: 76, maxCm: 132 },
                        { field: 'waistCm', zone: 'waist', label: 'Waist', minCm: 62, maxCm: 120 },
                        { field: 'hipCm', zone: 'hip', label: 'Seat / Hip', minCm: 80, maxCm: 134 },
                        { field: 'shoulderCm', zone: 'shoulder', label: 'Shoulder', minCm: 38, maxCm: 58 },
                        { field: 'sleeveCm', zone: 'sleeve', label: 'Sleeve', minCm: 55, maxCm: 74 },
                        { field: 'neckCm', zone: 'neck', label: 'Neck / Collar', minCm: 33, maxCm: 49 },
                      ] as const
                    ).map(({ field, zone, label }) => (
                      <div key={field}>
                        <label
                          htmlFor={`measure-${field}`}
                          className="flex items-center justify-between text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#4f4143] mb-1.5"
                        >
                          <span>{label}</span>
                          <span className="text-[#928580] normal-case">{profile.unit}</span>
                        </label>
                        <input
                          id={`measure-${field}`}
                          type="number"
                          step="0.5"
                          value={displayInput(profile[field])}
                          onFocus={() => setActiveZone(zone)}
                          onChange={(e) => handleNumberChange(field, e.target.value)}
                          className="w-full px-3 py-2.5 bg-[#f2ece2]/65 border border-[#d6cab7] focus:border-[#4d1128] focus:bg-[#fbf9f5] focus:outline-none text-[14px] font-medium text-[#231117] tabular-nums"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Recommended Size Banner */}
                  <div className="bg-[#f2ece2] border border-[#dfd4c2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                        Recommended Size · {profile.garment}
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-3">
                        <span className="font-serif text-[34px] font-medium leading-none text-[#4d1128] tabular-nums">
                          {tailoredMatch.row.alpha}
                        </span>
                        <span className="text-[12.5px] font-medium text-[#231117] tabular-nums">
                          EU {tailoredMatch.row.eu} · UK {tailoredMatch.row.uk} · US {tailoredMatch.row.us}
                        </span>
                      </div>
                      <p className="mt-2 text-[12px] font-light leading-relaxed text-[#4f4143] max-w-[44ch]">
                        {fitGuidance}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={sendMeasurements}
                      className="px-5 py-3 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      Send to Atelier
                    </button>
                  </div>
                </div>

                {/* Right: Interactive Tailor's Silhouette Guide */}
                <div className="lg:col-span-5 bg-[#f4efe6] border border-[#e5ddd0] p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764] mb-3">
                      How to Measure — Select a Point
                    </p>
                    <svg
                      viewBox="0 0 260 280"
                      className="w-full max-w-[230px] mx-auto block"
                      fill="none"
                      aria-label="Tailoring measurement guide diagram"
                    >
                      {/* Clean minimalist tailored torso silhouette */}
                      <circle cx="130" cy="34" r="18" stroke="#8a7a73" strokeWidth="1.2" />
                      <path
                        d="M116 52 L114 66 L76 80 L58 148 L76 154 L90 108 L92 162 L84 252 L120 252 L130 182 L140 252 L176 252 L168 162 L170 108 L184 154 L202 148 L184 80 L146 66 L144 52"
                        stroke="#4f4143"
                        strokeWidth="1.35"
                        strokeLinejoin="round"
                      />
                      {/* Measure guide lines */}
                      {[
                        { id: 'neck', d: 'M113 62 Q130 69 147 62', cx: 130, cy: 65 },
                        { id: 'shoulder', d: 'M78 78 Q130 72 182 78', cx: 182, cy: 78 },
                        { id: 'chest', d: 'M90 104 Q130 112 170 104', cx: 130, cy: 108 },
                        { id: 'sleeve', d: 'M76 82 L59 146', cx: 64, cy: 118 },
                        { id: 'waist', d: 'M93 139 Q130 145 167 139', cx: 130, cy: 142 },
                        { id: 'hip', d: 'M89 167 Q130 175 171 167', cx: 130, cy: 171 },
                        { id: 'inseam', d: 'M130 186 L124 250', cx: 127, cy: 222 },
                      ].map((line) => {
                        const active = activeZone === line.id;
                        return (
                          <g
                            key={line.id}
                            className="cursor-pointer"
                            onClick={() => setActiveZone(line.id)}
                          >
                            <path
                              d={line.d}
                              stroke={active ? '#4d1128' : '#b8a898'}
                              strokeWidth={active ? '2.4' : '1.1'}
                              strokeDasharray={active ? 'none' : '3 3'}
                            />
                            <circle
                              cx={line.cx}
                              cy={line.cy}
                              r={active ? 6.5 : 4.5}
                              fill={active ? '#4d1128' : '#fbf9f5'}
                              stroke="#4d1128"
                              strokeWidth="1.2"
                            />
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#e2d9c9]">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {TAILOR_ZONES.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => setActiveZone(z.id)}
                          className={`px-2 py-1 text-[10px] tracking-[0.06em] tabular-nums transition-colors cursor-pointer ${
                            activeZone === z.id
                              ? 'bg-[#4d1128] text-[#fbf9f5] font-medium'
                              : 'text-[#756764] hover:text-[#231117]'
                          }`}
                        >
                          {z.num} {z.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                    <p className="text-[12px] font-medium text-[#231117]">
                      {currentZone.num}. {currentZone.label}
                    </p>
                    <p className="mt-1 text-[12px] font-light leading-relaxed text-[#4f4143]">
                      {currentZone.instruction}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tailoring Conversion Chart */}
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-3">
                  Tailoring Size Chart ({profile.unit})
                </p>
                <div className="overflow-x-auto border border-[#e5ddd0]">
                  <table className="w-full text-left border-collapse text-[12.5px]">
                    <thead>
                      <tr className="bg-[#f2ece2] text-[#4f4143] text-[10.5px] uppercase tracking-[0.12em]">
                        <th className="py-3 px-4 font-medium">Size</th>
                        <th className="py-3 px-4 font-medium">UK / US</th>
                        <th className="py-3 px-4 font-medium">EU</th>
                        <th className="py-3 px-4 font-medium">Chest</th>
                        <th className="py-3 px-4 font-medium">Waist</th>
                        <th className="py-3 px-4 font-medium">Hip</th>
                        <th className="py-3 px-4 font-medium">Shoulder</th>
                        <th className="py-3 px-4 font-medium">Sleeve</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece5d9]">
                      {TAILORING_CHART.map((row, idx) => {
                        const isMatch = idx === tailoredMatch.index;
                        return (
                          <tr
                            key={row.alpha}
                            onClick={() =>
                              setProfile((prev) => ({
                                ...prev,
                                chestCm: row.chestCm,
                                waistCm: row.waistCm,
                                hipCm: row.hipCm,
                                shoulderCm: row.shoulderCm,
                                sleeveCm: row.sleeveCm,
                                neckCm: row.neckCm,
                              }))
                            }
                            className={`cursor-pointer transition-colors tabular-nums ${
                              isMatch
                                ? 'bg-[#4d1128]/10 text-[#4d1128] font-medium'
                                : 'hover:bg-[#f4efe6] text-[#231117]'
                            }`}
                          >
                            <td className="py-2.5 px-4 font-medium">{row.alpha}</td>
                            <td className="py-2.5 px-4">{row.uk}</td>
                            <td className="py-2.5 px-4">{row.eu}</td>
                            <td className="py-2.5 px-4">{fmt(row.chestCm, profile.unit)}</td>
                            <td className="py-2.5 px-4">{fmt(row.waistCm, profile.unit)}</td>
                            <td className="py-2.5 px-4">{fmt(row.hipCm, profile.unit)}</td>
                            <td className="py-2.5 px-4">{fmt(row.shoulderCm, profile.unit)}</td>
                            <td className="py-2.5 px-4">{fmt(row.sleeveCm, profile.unit)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[11px] font-light text-[#756764]">
                  Select any row to load those measurements into the calculator above.
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Footwear Finder + Foot Diagram */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-2.5">
                      Shoe Silhouette
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(['Cap-Toe Oxford', 'Side-Zip Boot'] as ShoeLast[]).map((last) => (
                        <button
                          key={last}
                          type="button"
                          onClick={() => setProfile((prev) => ({ ...prev, shoeLast: last }))}
                          className={`px-4 py-2 text-[11px] font-medium border transition-colors cursor-pointer ${
                            profile.shoeLast === last
                              ? 'bg-[#4d1128] border-[#4d1128] text-[#fbf9f5]'
                              : 'border-[#d6cab7] text-[#4f4143] hover:border-[#4d1128]'
                          }`}
                        >
                          {last}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="foot-length-input"
                        className="flex items-center justify-between text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#4f4143] mb-2"
                      >
                        <span>Foot Length</span>
                        <span className="text-[#928580] normal-case">{profile.unit}</span>
                      </label>
                      <input
                        id="foot-length-input"
                        type="number"
                        step="0.1"
                        value={displayInput(profile.footCm, profile.unit === 'in' ? 2 : 1)}
                        onFocus={() => setActiveFootZone('length')}
                        onChange={(e) => handleNumberChange('footCm', e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#f2ece2]/65 border border-[#d6cab7] focus:border-[#4d1128] focus:bg-[#fbf9f5] focus:outline-none text-[15px] font-medium text-[#231117] tabular-nums"
                      />
                      <input
                        type="range"
                        min={23.5}
                        max={30.0}
                        step={0.1}
                        value={profile.footCm}
                        onChange={(e) =>
                          setProfile((prev) => ({ ...prev, footCm: Number(e.target.value) }))
                        }
                        aria-label="Adjust foot length slider"
                        className="w-full mt-3 accent-[#4d1128]"
                      />
                    </div>

                    <div>
                      <p className="text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#4f4143] mb-2">
                        Foot Width
                      </p>
                      <div className="flex border border-[#d6cab7] bg-[#f2ece2]">
                        {(['Narrow', 'Standard', 'Wide'] as FootWidth[]).map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => {
                              setProfile((prev) => ({ ...prev, footWidth: w }));
                              setActiveFootZone('width');
                            }}
                            className={`flex-1 py-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                              profile.footWidth === w
                                ? 'bg-[#4d1128] text-[#fbf9f5]'
                                : 'text-[#4f4143] hover:text-[#231117]'
                            }`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                      <p className="mt-2.5 text-[11px] font-light text-[#756764]">
                        C (Narrow) · D (Standard) · EE (Wide)
                      </p>
                    </div>
                  </div>

                  {/* Recommended Footwear Size Box */}
                  <div className="bg-[#f2ece2] border border-[#dfd4c2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    <div>
                      <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
                        Recommended Fit · {profile.shoeLast}
                      </p>
                      <div className="mt-1.5 flex items-baseline gap-3">
                        <span className="font-serif text-[34px] font-medium leading-none text-[#4d1128] tabular-nums">
                          EU {footwearMatch.row.eu}
                        </span>
                        <span className="text-[12.5px] font-medium text-[#231117] tabular-nums">
                          UK {footwearMatch.row.uk} · US {footwearMatch.row.us}
                        </span>
                      </div>
                      <p className="mt-2 text-[12px] font-light leading-relaxed text-[#4f4143] max-w-[44ch]">
                        {fitGuidance}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={sendMeasurements}
                      className="px-5 py-3 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      Confirm Fit
                    </button>
                  </div>
                </div>

                {/* Right: Minimalist Foot Tracing Guide */}
                <div className="lg:col-span-5 bg-[#f4efe6] border border-[#e5ddd0] p-6 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764] mb-3">
                      Heel-to-Toe Tracing Guide
                    </p>
                    <svg
                      viewBox="0 0 280 180"
                      className="w-full max-w-[260px] mx-auto block"
                      fill="none"
                      aria-label="Foot length and width measurement diagram"
                    >
                      {/* Wall reference line */}
                      <line x1="36" y1="24" x2="36" y2="156" stroke="#b8a898" strokeWidth="1.5" />
                      <text x="20" y="92" fill="#756764" fontSize="9" transform="rotate(-90 20 92)" textAnchor="middle">
                        WALL
                      </text>
                      {/* Clean side profile foot silhouette */}
                      <path
                        d="M36 122 C36 134 52 140 84 140 L170 140 C205 140 236 138 242 128 C246 120 228 112 204 108 C178 104 150 96 126 76 C110 62 94 46 84 44 L44 62 C38 82 36 102 36 122 Z"
                        stroke="#4f4143"
                        strokeWidth="1.4"
                        fill="#fbf9f5"
                      />
                      {/* Heel-to-toe length line */}
                      <g className="cursor-pointer" onClick={() => setActiveFootZone('length')}>
                        <line
                          x1="36"
                          y1="156"
                          x2="242"
                          y2="156"
                          stroke={activeFootZone === 'length' ? '#4d1128' : '#b8a898'}
                          strokeWidth={activeFootZone === 'length' ? '2.2' : '1.2'}
                        />
                        <line x1="242" y1="128" x2="242" y2="160" stroke="#b8a898" strokeDasharray="3 3" />
                        <circle
                          cx="139"
                          cy="156"
                          r={activeFootZone === 'length' ? 6 : 4.5}
                          fill={activeFootZone === 'length' ? '#4d1128' : '#fbf9f5'}
                          stroke="#4d1128"
                        />
                      </g>
                      {/* Ball width callout */}
                      <g className="cursor-pointer" onClick={() => setActiveFootZone('width')}>
                        <line
                          x1="184"
                          y1="106"
                          x2="184"
                          y2="140"
                          stroke={activeFootZone === 'width' ? '#4d1128' : '#b8a898'}
                          strokeWidth={activeFootZone === 'width' ? '2.2' : '1.2'}
                          strokeDasharray="3 2"
                        />
                        <circle
                          cx="184"
                          cy="123"
                          r={activeFootZone === 'width' ? 6 : 4.5}
                          fill={activeFootZone === 'width' ? '#4d1128' : '#fbf9f5'}
                          stroke="#4d1128"
                        />
                      </g>
                      {/* Instep marker */}
                      <g className="cursor-pointer" onClick={() => setActiveFootZone('instep')}>
                        <circle
                          cx="134"
                          cy="83"
                          r={activeFootZone === 'instep' ? 6 : 4.5}
                          fill={activeFootZone === 'instep' ? '#4d1128' : '#fbf9f5'}
                          stroke="#4d1128"
                        />
                      </g>
                    </svg>
                  </div>

                  <div className="mt-4 pt-4 border-t border-[#e2d9c9]">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {FOOT_ZONES.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => setActiveFootZone(z.id)}
                          className={`px-2 py-1 text-[10px] tracking-[0.06em] tabular-nums transition-colors cursor-pointer ${
                            activeFootZone === z.id
                              ? 'bg-[#4d1128] text-[#fbf9f5] font-medium'
                              : 'text-[#756764] hover:text-[#231117]'
                          }`}
                        >
                          {z.num} {z.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                    <p className="text-[12px] font-medium text-[#231117]">
                      {currentFootZone.num}. {currentFootZone.label}
                    </p>
                    <p className="mt-1 text-[12px] font-light leading-relaxed text-[#4f4143]">
                      {currentFootZone.instruction}
                    </p>
                  </div>
                </div>
              </div>

              {/* Footwear Conversion Table */}
              <div>
                <p className="text-[10.5px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-3">
                  International Footwear Conversion ({profile.unit})
                </p>
                <div className="overflow-x-auto border border-[#e5ddd0]">
                  <table className="w-full text-left border-collapse text-[12.5px]">
                    <thead>
                      <tr className="bg-[#f2ece2] text-[#4f4143] text-[10.5px] uppercase tracking-[0.12em]">
                        <th className="py-3 px-4 font-medium">EU</th>
                        <th className="py-3 px-4 font-medium">UK</th>
                        <th className="py-3 px-4 font-medium">US</th>
                        <th className="py-3 px-4 font-medium">Foot Length</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ece5d9]">
                      {FOOTWEAR_CHART.map((row, idx) => {
                        const isMatch = idx === footwearMatch.index;
                        return (
                          <tr
                            key={row.eu}
                            onClick={() => setProfile((prev) => ({ ...prev, footCm: row.cm }))}
                            className={`cursor-pointer transition-colors tabular-nums ${
                              isMatch
                                ? 'bg-[#4d1128]/10 text-[#4d1128] font-medium'
                                : 'hover:bg-[#f4efe6] text-[#231117]'
                            }`}
                          >
                            <td className="py-2.5 px-4 font-medium">{row.eu}</td>
                            <td className="py-2.5 px-4">{row.uk}</td>
                            <td className="py-2.5 px-4">{row.us}</td>
                            <td className="py-2.5 px-4">
                              {fmt(row.cm, profile.unit, profile.unit === 'in' ? 2 : 1)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[11px] font-light text-[#756764]">
                  Select any row to test that size in the fit guide above.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
