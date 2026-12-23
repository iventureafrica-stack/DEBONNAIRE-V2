import { useState } from 'react';
import { Award, Gift, HeartPulse, PiggyBank, ShieldCheck } from 'lucide-react';
import { ASSETS } from '../data/brandFilmData';
import { AssetImage } from './AssetImage';

interface MembershipCardSectionProps {
  onEnquire: (subject: string) => void;
}

type TierKey = 'classic' | 'prive' | 'sovereign';

const TIERS: Array<{
  key: TierKey;
  name: string;
  tagline: string;
  saving: string;
  perks: string[];
}> = [
  {
    key: 'classic',
    name: 'Classic Reserve',
    tagline: 'Entry tier for discerning wardrobe & fragrance collectors.',
    saving: '5% Member Savings',
    perks: [
      'Digital Quality of Lifestyle card & birthday gift reminder',
      '5% member savings across Apparel, Fragrance & Accessories',
      'Reloadable gift card balance for family & corporate gifting',
      'Early access to seasonal Hawes & Curtis multibuy edits',
    ],
  },
  {
    key: 'prive',
    name: 'Privé Reserve',
    tagline: 'Elevated lifestyle, regional travel, and wellness privileges.',
    saving: '10% Member Savings',
    perks: [
      'Physical brushed-burgundy card + family gift card allocation',
      '10% savings across all houses & complimentary gift wrapping',
      'Tourism & Health partner privileges (partner clinics, spas & suites)',
      'Priority Kampala, Kigali & Nairobi concierge delivery',
    ],
  },
  {
    key: 'sovereign',
    name: 'Sovereign Reserve',
    tagline: 'Invitation-level private access across East & Southern Africa.',
    saving: '15% Member Savings',
    perks: [
      'Dedicated private client stylist & bespoke couture scheduling',
      '15% savings & annual private residence stay credit',
      'Full Tourism & Health Card network across regional partners',
      'Automated loved-ones birthday curation & white-glove dispatch',
    ],
  },
];

const PILLARS = [
  {
    icon: Award,
    title: 'Member Tiers',
    text: 'Progress seamlessly from Classic to Privé and Sovereign as your wardrobe and residence calendar grow.',
  },
  {
    icon: HeartPulse,
    title: 'Tourism & Health Card',
    text: 'Access partner residences, regional wellness retreats, airport transfers, and trusted health checkup partners.',
  },
  {
    icon: Gift,
    title: 'Reloadable Gift Card',
    text: 'Load instant gifting credit for birthdays, weddings, or executive recognition — wrapped and dispatched regionally.',
  },
  {
    icon: PiggyBank,
    title: 'Year-Round Savings',
    text: 'Lock in preferred multibuy pricing, member-only savings, and accumulated reserve credits on every order.',
  },
];

export function MembershipCardSection({ onEnquire }: MembershipCardSectionProps) {
  const [activeTier, setActiveTier] = useState<TierKey>('prive');
  const tier = TIERS.find((t) => t.key === activeTier) || TIERS[1];

  return (
    <section id="membership" className="max-w-[1360px] mx-auto px-6 md:px-10 py-14 md:py-20">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#2d0816] via-[#4d1128] to-[#741d3c] text-[#fbf9f5]">
        {/* Top editorial band with card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-8 sm:p-10 md:p-14 border-b border-[#e8d9bb]/18">
          <div className="lg:col-span-6">
            <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-[#e8d9bb] mb-3">
              The Quality of Lifestyle Card
            </p>
            <h2 className="font-serif text-[clamp(2.1rem,3.6vw,3.2rem)] font-medium leading-[1.06] text-[#fbf9f5]">
              Bespoke &amp; Lifestyle Reserve Membership
            </h2>
            <p className="mt-3.5 text-[13px] font-light leading-relaxed text-[#f2e8e2]/90 max-w-[48ch]">
              One distinguished membership uniting tiered shopping privileges, regional tourism and
              health partner access, reloadable gift cards, and year-round savings across the
              DÉBONNAIRE house.
            </p>

            {/* Interactive Tier Selector */}
            <div className="mt-6 flex flex-wrap gap-2">
              {TIERS.map((t) => {
                const selected = t.key === activeTier;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTier(t.key)}
                    className={`px-4 py-2 text-[10.5px] font-medium tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#fbf9f5] text-[#231117] border-[#fbf9f5]'
                        : 'bg-transparent text-[#f2e8e2] border-[#f2e8e2]/35 hover:border-[#e8d9bb]'
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 p-5 bg-[#230712]/55 border border-[#e8d9bb]/22">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                <h3 className="font-serif text-[22px] font-medium text-[#fbf9f5]">{tier.name}</h3>
                <span className="text-[10.5px] font-medium tracking-[0.16em] uppercase text-[#dac59b]">
                  {tier.saving}
                </span>
              </div>
              <p className="text-[12px] font-light text-[#e9ddd7]/85 mb-3.5">{tier.tagline}</p>
              <ul className="space-y-1.5">
                {tier.perks.map((perk) => (
                  <li key={perk} className="flex items-start gap-2 text-[12px] font-light text-[#f5ede8]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#dac59b] shrink-0 mt-0.5" strokeWidth={1.6} />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onEnquire(`Lifestyle Reserve Card — ${tier.name}`)}
                className="px-6 py-2.5 bg-[#fbf9f5] hover:bg-[#efe9de] text-[#231117] text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                Apply for {tier.name}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[430px] animate-float-card">
              <AssetImage
                src={ASSETS.reserveCard}
                alt="DÉBONNAIRE Quality of Lifestyle Reserve Membership Card"
                fit="contain"
                loading="lazy"
                className="w-full h-auto rounded-2xl drop-shadow-[0_28px_52px_rgba(0,0,0,0.58)]"
              />
            </div>
          </div>
        </div>

        {/* Bottom 4-Pillar Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#e8d9bb]/15 bg-[#230712]/40">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="p-6 md:p-7">
                <Icon className="w-4 h-4 text-[#dac59b] mb-3" strokeWidth={1.5} />
                <h3 className="font-serif text-[19px] font-medium text-[#fbf9f5]">{pillar.title}</h3>
                <p className="mt-1.5 text-[11.5px] font-light leading-relaxed text-[#e6d8d2]/82">
                  {pillar.text}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
