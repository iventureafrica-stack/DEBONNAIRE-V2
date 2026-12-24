import { useMemo, useState } from 'react';
import { ArrowUpRight, Lock, Mail, MessageCircle } from 'lucide-react';
import { JOURNAL_ARTICLES, type JournalArticle } from '../data/storeData';
import { AssetImage } from './AssetImage';
import {
  JOURNAL_ADMIN_EMAIL,
  JOURNAL_ADMIN_WHATSAPP_DISPLAY,
  JOURNAL_ADMIN_WHATSAPP_RAW,
  type JournalSubscriber,
} from './JournalSignupModal';

interface NewspaperJournalSectionProps {
  subscriber: JournalSubscriber | null;
  onOpenSignup: (article?: JournalArticle) => void;
  onSignOutReader?: () => void;
  onSelectArticle: (article: JournalArticle) => void;
  onEnquire: (subject: string) => void;
}

const BRIEF_NOTES = [
  {
    kicker: 'JERMYN ST.',
    headline: 'Four-shirt multibuy edit opens for Kampala & Kigali clients',
    detail: 'Any four non-iron 2-ply cotton shirts at UGX 859,700.',
  },
  {
    kicker: 'SCENT DESK',
    headline: 'Evening amber reserves recommended for cooler highland nights',
    detail: 'Moderate projection pairings in our Fragrance World guide.',
  },
  {
    kicker: 'RESERVE CARD',
    headline: 'Tourism & Health partner network expanding in Q1 2027',
    detail: 'Privé and Sovereign members receive priority booking.',
  },
  {
    kicker: 'ATELIER',
    headline: 'Private ceremonial fitting slots open for December–February',
    detail: 'Bespoke African apparel & black-tie measurements by appointment.',
  },
];

export function NewspaperJournalSection({
  subscriber,
  onOpenSignup,
  onSignOutReader,
  onSelectArticle,
  onEnquire,
}: NewspaperJournalSectionProps) {
  const categories = useMemo(() => {
    const seen = new Set<string>();
    JOURNAL_ARTICLES.forEach((a) => seen.add(a.category));
    return ['Front Page', ...Array.from(seen)];
  }, []);

  const [activeSection, setActiveSection] = useState<string>('Front Page');

  const isSubscribed = Boolean(subscriber);

  const visibleArticles = useMemo(() => {
    if (activeSection === 'Front Page') return JOURNAL_ARTICLES;
    return JOURNAL_ARTICLES.filter((a) => a.category === activeSection);
  }, [activeSection]);

  const lead = visibleArticles[0] || JOURNAL_ARTICLES[0];
  const secondary = visibleArticles.slice(1, 3);
  const bottomFeature = visibleArticles[3];
  const archive = visibleArticles.slice(4);

  const handleOpenArticle = (article: JournalArticle) => {
    if (!isSubscribed) {
      onOpenSignup(article);
      return;
    }
    onSelectArticle(article);
  };

  const handleSwitchSection = (sec: string) => {
    if (!isSubscribed && sec !== 'Front Page') {
      onOpenSignup();
      return;
    }
    setActiveSection(sec);
  };

  return (
    <section
      id="journal"
      className="bg-[#f6f1e7] border-t border-b border-[#d6cab7] py-14 md:py-20"
    >
      <div className="max-w-[1360px] mx-auto px-6 md:px-10">
        {/* Newspaper Masthead */}
        <div className="border-t-[3px] border-[#231117] pt-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[9.5px] sm:text-[10px] font-medium tracking-[0.18em] uppercase text-[#5c4f4c] pb-2.5 border-b border-[#c9bda8]">
            <span>Vol. IV · No. 13</span>
            <span className="hidden sm:inline">Kampala · Kigali · Nairobi · Cape Town</span>
            <span>December 2026</span>
          </div>

          <div className="py-5 md:py-7 text-center">
            <p className="text-[9.5px] tracking-[0.28em] uppercase text-[#756764] mb-1.5">
              Est. 2026 · Subscribers-Only Broadsheet Edition
            </p>
            <h2 className="font-serif text-[clamp(2.4rem,5.2vw,4.6rem)] font-medium leading-[0.95] tracking-[0.02em] text-[#231117]">
              The D&Eacute;BONNAIRE Gazette
            </h2>
            <p className="mt-2 font-serif italic text-[14px] sm:text-[15.5px] text-[#4f4143]">
              Dispatches on Tailoring, Haute Parfumerie, Heritage Couture &amp; Considered Travel
            </p>
          </div>

          <div className="border-t border-b-[2px] border-[#231117] py-2 flex flex-wrap items-center justify-between gap-3 text-[9.5px] tracking-[0.16em] uppercase text-[#4f4143]">
            <span>Edition: East &amp; Southern Africa</span>

            {/* Newspaper Page Tabs */}
            <nav aria-label="Newspaper sections" className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {categories.map((sec) => {
                const active = activeSection === sec;
                return (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => handleSwitchSection(sec)}
                    className={`cursor-pointer transition-colors ${
                      active
                        ? 'text-[#4d1128] font-semibold underline underline-offset-4'
                        : 'text-[#5c4f4c] hover:text-[#231117]'
                    }`}
                  >
                    {sec}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => (isSubscribed ? handleOpenArticle(lead) : onOpenSignup(lead))}
              className="font-semibold text-[#4d1128] underline underline-offset-4 hover:text-[#231117] cursor-pointer"
            >
              {isSubscribed ? 'Read Front Page Story' : 'Sign Up to Read'}
            </button>
          </div>

          {/* Subscriber Gate / Active Pass Banner */}
          {!isSubscribed ? (
            <div className="mt-4 border border-[#231117] bg-[#fbf9f5] px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-start sm:items-center gap-2.5 text-[12px] text-[#231117]">
                <Lock className="w-4 h-4 text-[#4d1128] shrink-0" strokeWidth={1.7} />
                <span>
                  <strong className="font-semibold">Subscriber Edition:</strong> Sign up to read full stories and flip through every broadsheet section. Admin desk: {JOURNAL_ADMIN_EMAIL} · {JOURNAL_ADMIN_WHATSAPP_DISPLAY}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={`https://wa.me/${JOURNAL_ADMIN_WHATSAPP_RAW}?text=${encodeURIComponent(
                    'Hello DÉBONNAIRE Gazette desk, I would like subscriber access to The Journal.'
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#13261d] text-[#13261d] text-[10px] font-medium tracking-[0.12em] uppercase"
                >
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenSignup()}
                  className="px-4 py-2 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[10px] font-medium tracking-[0.14em] uppercase cursor-pointer"
                >
                  Sign Up Free
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 border-b border-[#cfc3ae] pb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4f4143]">
              <span>
                Subscriber pass active for <strong className="font-semibold text-[#231117]">{subscriber?.name}</strong> ({subscriber?.email}) · Full newspaper unlocked
              </span>
              <div className="flex items-center gap-4">
                <a
                  href={`mailto:${JOURNAL_ADMIN_EMAIL}?subject=${encodeURIComponent('Letter to the Editor — The DÉBONNAIRE Gazette')}`}
                  className="inline-flex items-center gap-1 text-[#4d1128] hover:underline"
                >
                  <Mail className="w-3 h-3" strokeWidth={1.6} />
                  <span>Write the Editor</span>
                </a>
                {onSignOutReader && (
                  <button
                    type="button"
                    onClick={onSignOutReader}
                    className="text-[#756764] hover:text-[#231117] underline underline-offset-4 cursor-pointer"
                  >
                    Sign out
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Broadsheet 12-Column Editorial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 pt-7">
          {/* Left 6 Cols: Lead Front-Page Story */}
          <article className="lg:col-span-6 lg:pr-8 lg:border-r lg:border-[#cfc3ae] pb-8 lg:pb-0 border-b lg:border-b-0 border-[#cfc3ae]">
            <button
              type="button"
              onClick={() => handleOpenArticle(lead)}
              className="group block w-full text-left cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#4d1128] mb-2">
                <span>{lead.category}</span>
                <span className="text-[#756764]">{lead.readTime}</span>
              </div>

              <h3 className="font-serif text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.06] text-[#231117] group-hover:text-[#4d1128] transition-colors">
                {lead.title}
              </h3>

              <p className="mt-2.5 text-[10.5px] tracking-[0.14em] uppercase text-[#756764]">
                {lead.location} &mdash; {lead.byline} · {lead.date}
              </p>

              <div className="mt-5 aspect-[4/3.6] w-full bg-[#e6dfd2] overflow-hidden border border-[#d6cab7]">
                <AssetImage
                  src={lead.image}
                  alt={lead.title}
                  objectPosition={lead.objectPosition || 'center 10%'}
                  loading="lazy"
                  className="w-full h-full grayscale-[14%] contrast-[1.04] transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.03]"
                />
              </div>

              {lead.plateCaption && (
                <p className="mt-2 text-[10px] font-serif italic text-[#756764] text-right">
                  {lead.plateCaption}
                </p>
              )}

              {/* Multi-column broadsheet body excerpt with classic drop cap */}
              <div className="mt-4 sm:columns-2 gap-6 text-[12.5px] font-light leading-[1.72] text-[#2f2326]">
                {lead.paragraphs.slice(0, 3).map((para, idx) => (
                  <p
                    key={`lead-intro-${idx}`}
                    className={
                      idx === 0
                        ? 'first-letter:float-left first-letter:font-serif first-letter:text-[3.4rem] first-letter:leading-[0.82] first-letter:pr-2 first-letter:pt-0.5 first-letter:font-medium first-letter:text-[#4d1128]'
                        : 'mt-3'
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>

              {lead.pullQuote && (
                <blockquote className="mt-5 pt-4 border-t border-b border-[#cfc3ae] py-3.5 px-2 font-serif italic text-[17px] leading-snug text-[#4d1128]">
                  &ldquo;{lead.pullQuote}&rdquo;
                </blockquote>
              )}

              <span className="inline-flex items-center gap-1 mt-4 text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#4d1128] underline underline-offset-4">
                Continue reading <ArrowUpRight className="w-3 h-3" strokeWidth={1.6} />
              </span>
            </button>
          </article>

          {/* Middle 3 Cols: Two Stacked Secondary Dispatches */}
          <div className="lg:col-span-3 lg:px-7 lg:border-r lg:border-[#cfc3ae] py-8 lg:py-0 border-b lg:border-b-0 border-[#cfc3ae] flex flex-col gap-7">
            {secondary.map((article, idx) => (
              <article
                key={article.id}
                className={idx === 0 ? 'pb-7 border-b border-[#cfc3ae]' : ''}
              >
                <button
                  type="button"
                  onClick={() => handleOpenArticle(article)}
                  className="group block w-full text-left cursor-pointer"
                >
                  <p className="text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#4d1128]">
                    {article.category}
                  </p>
                  <h3 className="mt-1 font-serif text-[21px] font-medium leading-[1.15] text-[#231117] group-hover:text-[#4d1128] transition-colors">
                    {article.title}
                  </h3>
                  <p className="mt-1 text-[9.5px] tracking-[0.12em] uppercase text-[#756764]">
                    {article.location} · {article.date}
                  </p>

                  <div className="mt-3 aspect-[4/3.8] w-full bg-[#e6dfd2] overflow-hidden border border-[#d6cab7]">
                    <AssetImage
                      src={article.image}
                      alt={article.title}
                      objectPosition={article.objectPosition || 'center 10%'}
                      loading="lazy"
                      className="w-full h-full grayscale-[16%] transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.03]"
                    />
                  </div>

                  <p className="mt-2.5 text-[12px] font-light leading-[1.65] text-[#3a2c2f]">
                    {article.excerpt}
                  </p>
                  <span className="inline-block mt-2.5 text-[10px] font-medium tracking-[0.14em] uppercase text-[#4d1128] underline underline-offset-4">
                    Read dispatch
                  </span>
                </button>
              </article>
            ))}
          </div>

          {/* Right 3 Cols: Wire Briefs & Classifieds Column */}
          <aside className="lg:col-span-3 lg:pl-7 pt-8 lg:pt-0 flex flex-col justify-between gap-6">
            <div>
              <div className="border-t-[2px] border-b border-[#231117] py-1.5 mb-4">
                <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#231117]">
                  House Briefs &amp; Notices
                </p>
              </div>

              <div className="divide-y divide-[#cfc3ae]">
                {BRIEF_NOTES.map((note) => (
                  <div key={note.headline} className="py-3.5 first:pt-1">
                    <p className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#4d1128]">
                      {note.kicker}
                    </p>
                    <p className="mt-1 font-serif text-[16.5px] font-medium leading-snug text-[#231117]">
                      {note.headline}
                    </p>
                    <p className="mt-1 text-[11px] font-light text-[#5c4f4c]">{note.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Classic Print Advertisement Box */}
            <div className="border-2 border-[#231117] bg-[#fbf9f5] p-5 text-center">
              <p className="text-[9px] font-medium tracking-[0.24em] uppercase text-[#756764]">
                Private Appointments
              </p>
              <p className="mt-1.5 font-serif text-[20px] font-medium leading-snug text-[#4d1128]">
                Request the Printed Seasonal Lookbook
              </p>
              <p className="mt-2 text-[11px] font-light leading-relaxed text-[#4f4143]">
                Delivered alongside fragrance samples to Kampala, Kigali, and Nairobi addresses.
              </p>
              <button
                type="button"
                onClick={() => onEnquire('Printed Lookbook & Gazette Dispatch')}
                className="mt-4 w-full py-2 border border-[#231117] hover:bg-[#4d1128] hover:border-[#4d1128] hover:text-[#fbf9f5] text-[10px] font-medium tracking-[0.16em] uppercase text-[#231117] transition-colors cursor-pointer"
              >
                Request Copy
              </button>
            </div>
          </aside>
        </div>

        {/* Bottom Broadsheet Feature Strip */}
        {bottomFeature && (
          <div className="mt-8 pt-6 border-t-[2px] border-[#231117]">
            <button
              type="button"
              onClick={() => handleOpenArticle(bottomFeature)}
              className="group w-full text-left grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer"
            >
              <div className="md:col-span-3 aspect-[16/10] bg-[#e6dfd2] overflow-hidden border border-[#d6cab7]">
                <AssetImage
                  src={bottomFeature.image}
                  alt={bottomFeature.title}
                  objectPosition={bottomFeature.objectPosition || 'center center'}
                  loading="lazy"
                  className="w-full h-full grayscale-[20%] transition-all duration-700 group-hover:grayscale-0 group-hover:scale-[1.03]"
                />
              </div>
              <div className="md:col-span-7">
                <p className="text-[9.5px] font-medium tracking-[0.18em] uppercase text-[#4d1128]">
                  Below the Fold · {bottomFeature.category} · {bottomFeature.date}
                </p>
                <h3 className="mt-1 font-serif text-[25px] font-medium leading-snug text-[#231117] group-hover:text-[#4d1128] transition-colors">
                  {bottomFeature.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] font-light leading-relaxed text-[#4f4143] max-w-[68ch]">
                  {bottomFeature.excerpt}
                </p>
              </div>
              <div className="md:col-span-2 flex md:justify-end">
                <span className="inline-flex items-center gap-1 text-[10.5px] font-medium tracking-[0.14em] uppercase text-[#4d1128] underline underline-offset-4 whitespace-nowrap">
                  Read Note <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.6} />
                </span>
              </div>
            </button>

            {archive.length > 0 && (
              <div className="mt-7 pt-6 border-t border-[#cfc3ae]">
                <p className="text-[9.5px] font-semibold tracking-[0.2em] uppercase text-[#756764] mb-4">
                  From the Archive
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-0 lg:divide-x lg:divide-[#cfc3ae]">
                  {archive.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenArticle(item)}
                      className={`group text-left cursor-pointer ${
                        idx === 0
                          ? 'lg:pr-5'
                          : idx === archive.length - 1
                            ? 'lg:pl-5'
                            : 'lg:px-5'
                      }`}
                    >
                      <p className="text-[9px] font-medium tracking-[0.18em] uppercase text-[#4d1128]">
                        {item.category} · {item.date}
                      </p>
                      <h4 className="mt-1 font-serif text-[18px] font-medium leading-snug text-[#231117] group-hover:text-[#4d1128] transition-colors">
                        {item.title}
                      </h4>
                      <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-[#4d1128] underline underline-offset-4">
                        Read <ArrowUpRight className="w-3 h-3" strokeWidth={1.6} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
