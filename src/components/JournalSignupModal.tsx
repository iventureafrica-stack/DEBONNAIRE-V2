import { FormEvent, useEffect, useState } from 'react';
import { Check, Lock, Mail, MessageCircle, X } from 'lucide-react';

export const JOURNAL_ADMIN_EMAIL = 'iventureafrica@gmail.com';
export const JOURNAL_ADMIN_WHATSAPP_RAW = '256773917658';
export const JOURNAL_ADMIN_WHATSAPP_DISPLAY = '+256 773 917 658';
export const STORAGE_JOURNAL_READER = 'debonnaire_journal_reader_v1';
export const STORAGE_JOURNAL_SUBSCRIBERS = 'debonnaire_journal_subscribers_v1';

export interface JournalSubscriber {
  name: string;
  email: string;
  whatsapp?: string;
  interests: string[];
  signedUpAt: string;
}

const INTEREST_OPTIONS = [
  'Heritage & Culture',
  'Tailoring & Style',
  'Haute Parfumerie',
  'Hospitality & Travel',
];

export function loadJournalReader(): JournalSubscriber | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_JOURNAL_READER);
    return raw ? (JSON.parse(raw) as JournalSubscriber) : null;
  } catch {
    return null;
  }
}

export function saveJournalReader(subscriber: JournalSubscriber): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_JOURNAL_READER, JSON.stringify(subscriber));
    const existingRaw = window.localStorage.getItem(STORAGE_JOURNAL_SUBSCRIBERS);
    const list = existingRaw ? (JSON.parse(existingRaw) as JournalSubscriber[]) : [];
    const next = [subscriber, ...list.filter((s) => s.email.toLowerCase() !== subscriber.email.toLowerCase())].slice(0, 200);
    window.localStorage.setItem(STORAGE_JOURNAL_SUBSCRIBERS, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export function clearJournalReader(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_JOURNAL_READER);
  } catch {
    // Ignore storage errors
  }
}

interface JournalSignupModalProps {
  open: boolean;
  articleTitle?: string;
  onClose: () => void;
  onSignedUp: (subscriber: JournalSubscriber) => void;
}

export function JournalSignupModal({
  open,
  articleTitle,
  onClose,
  onSignedUp,
}: JournalSignupModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [interests, setInterests] = useState<string[]>(['Heritage & Culture', 'Tailoring & Style']);
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<JournalSubscriber | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setError('');
      setSubmitted(null);
    }
  }, [open]);

  if (!open) return null;

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter your full name and a valid email address.');
      return;
    }
    if (!consent) {
      setError('Please agree to receive subscriber edition updates to unlock access.');
      return;
    }
    const subscriber: JournalSubscriber = {
      name: cleanName,
      email: cleanEmail,
      whatsapp: whatsapp.trim() || undefined,
      interests,
      signedUpAt: new Date().toISOString(),
    };
    saveJournalReader(subscriber);
    setSubmitted(subscriber);
    setError('');
  };

  const buildNotifyMessage = (sub: JournalSubscriber) =>
    [
      'New DÉBONNAIRE Gazette Subscriber',
      `Name: ${sub.name}`,
      `Email: ${sub.email}`,
      sub.whatsapp ? `WhatsApp: ${sub.whatsapp}` : '',
      sub.interests.length ? `Interests: ${sub.interests.join(', ')}` : '',
      articleTitle ? `Requested Story: ${articleTitle}` : 'Requested: Full Newspaper Edition',
    ]
      .filter(Boolean)
      .join('\n');

  const handleEnterEdition = () => {
    if (submitted) {
      onSignedUp(submitted);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gazette-signup-title"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#1c0c12]/70 backdrop-blur-xs p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[540px] max-h-[92vh] overflow-y-auto bg-[#f6f1e7] border-2 border-[#231117] shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sign up form"
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-[#231117] hover:text-[#4d1128] cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.7} />
        </button>

        {/* Newspaper Masthead Header */}
        <div className="border-t-[3px] border-b border-[#231117] py-2 mb-5 text-center">
          <p className="text-[9.5px] font-medium tracking-[0.22em] uppercase text-[#5c4f4c]">
            Subscribers-Only Broadsheet · Vol. IV
          </p>
          <h2
            id="gazette-signup-title"
            className="mt-1 text-[26px] sm:text-[30px] font-semibold tracking-[0.02em] text-[#231117]"
          >
            The DÉBONNAIRE Gazette
          </h2>
        </div>

        {submitted ? (
          <div className="space-y-5">
            <div className="border border-[#13261d]/30 bg-[#fbf9f5] p-4 space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[#13261d] text-[12px] font-semibold uppercase tracking-[0.12em]">
                <Check className="w-4 h-4" strokeWidth={2} />
                <span>Access Unlocked</span>
              </div>
              <p className="text-[13px] font-light text-[#2f2326]">
                Welcome, <strong className="font-semibold">{submitted.name}</strong>. Your full newspaper access is now active in this browser.
              </p>
            </div>

            <div className="border border-[#cfc3ae] bg-[#fbf9f5] p-4 space-y-3">
              <p className="text-[10.5px] font-semibold tracking-[0.16em] uppercase text-[#4d1128]">
                Notify the Editorial Desk
              </p>
              <p className="text-[12px] font-light text-[#4f4143] leading-relaxed">
                Send your subscription details directly to our desk so you receive upcoming issues via email or WhatsApp.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={`mailto:${JOURNAL_ADMIN_EMAIL}?subject=${encodeURIComponent(
                    `New Gazette Reader: ${submitted.name}`
                  )}&body=${encodeURIComponent(buildNotifyMessage(submitted))}`}
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 border border-[#231117] text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#231117] hover:bg-[#231117] hover:text-[#fbf9f5] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>Email Admin</span>
                </a>
                <a
                  href={`https://wa.me/${JOURNAL_ADMIN_WHATSAPP_RAW}?text=${encodeURIComponent(
                    buildNotifyMessage(submitted)
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#13261d] text-[#fbf9f5] hover:bg-[#1c382b] text-[10.5px] font-medium tracking-[0.12em] uppercase transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.6} />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
              <p className="text-[10.5px] font-light text-[#756764]">
                Admin: {JOURNAL_ADMIN_EMAIL} · {JOURNAL_ADMIN_WHATSAPP_DISPLAY}
              </p>
            </div>

            <button
              type="button"
              onClick={handleEnterEdition}
              className="w-full py-3 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
            >
              {articleTitle ? 'Read Full Story Now' : 'Enter Newspaper Edition'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-start gap-2.5 text-[12.5px] font-light text-[#3d2c30] leading-relaxed">
              <Lock className="w-4 h-4 text-[#4d1128] shrink-0 mt-0.5" strokeWidth={1.6} />
              <p>
                {articleTitle ? (
                  <>
                    Sign up to read <strong className="font-semibold text-[#231117]">&ldquo;{articleTitle}&rdquo;</strong> and unlock every full broadsheet edition of The DÉBONNAIRE Gazette.
                  </>
                ) : (
                  'Sign up once to unlock full broadsheet access to every issue, dispatch, and archive story in The DÉBONNAIRE Gazette.'
                )}
              </p>
            </div>

            {error && (
              <p className="border border-[#7d1e32]/40 bg-[#4d1128]/5 px-3 py-2 text-[12px] text-[#4d1128]">
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="gazette-name"
                className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#5c4f4c] mb-1"
              >
                Full Name *
              </label>
              <input
                id="gazette-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-[#fbf9f5] border border-[#bdb09c] px-3.5 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gazette-email"
                className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#5c4f4c] mb-1"
              >
                Email Address *
              </label>
              <input
                id="gazette-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-[#fbf9f5] border border-[#bdb09c] px-3.5 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="gazette-whatsapp"
                className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#5c4f4c] mb-1"
              >
                WhatsApp Number (Optional)
              </label>
              <input
                id="gazette-whatsapp"
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+256 7XX XXX XXX"
                className="w-full bg-[#fbf9f5] border border-[#bdb09c] px-3.5 py-2.5 text-[13px] text-[#231117] focus:border-[#4d1128] focus:outline-none"
              />
            </div>

            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#5c4f4c] mb-1.5">
                Preferred Sections
              </p>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((item) => {
                  const active = interests.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleInterest(item)}
                      className={`px-3 py-1 text-[11px] border cursor-pointer ${
                        active
                          ? 'bg-[#231117] border-[#231117] text-[#fbf9f5]'
                          : 'bg-[#fbf9f5] border-[#c9bda8] text-[#4f4143]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-start gap-2 text-[11.5px] font-light text-[#4f4143] cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#4d1128]"
              />
              <span>
                Register my reader pass for The DÉBONNAIRE Gazette. Enquiries and editions are managed by{' '}
                <strong className="font-medium text-[#231117]">{JOURNAL_ADMIN_EMAIL}</strong> and WhatsApp{' '}
                <strong className="font-medium text-[#231117]">{JOURNAL_ADMIN_WHATSAPP_DISPLAY}</strong>.
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-3 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
            >
              Sign Up &amp; Unlock Newspaper
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
