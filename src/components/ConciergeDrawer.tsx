import { FormEvent, useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { generateReference, saveEnquiry, type StoredEnquiry } from '../lib/commerceStore';

interface ConciergeDrawerProps {
  open: boolean;
  initialSubject: string;
  initialMessage?: string;
  onEnquirySaved?: (enquiry: StoredEnquiry) => void;
  onClose: () => void;
}

export function ConciergeDrawer({
  open,
  initialSubject,
  initialMessage = '',
  onEnquirySaved,
  onClose,
}: ConciergeDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Kampala');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState(initialMessage);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSubject(initialSubject || 'Private Client Consultation');
      setMessage(initialMessage || '');
      setSubmittedRef(null);
    }
  }, [open, initialSubject, initialMessage]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const refNumber = generateReference('ENQ');
    const enq: StoredEnquiry = {
      reference: refNumber,
      type: subject.toLowerCase().includes('privé') || subject.toLowerCase().includes('membership')
        ? 'Membership'
        : 'Concierge',
      subject: subject || 'Private Client Consultation',
      fullName: name.trim() || 'Guest',
      email: email.trim(),
      phone: '',
      message: message.trim(),
      location: city,
      createdAt: new Date().toISOString(),
      status: 'Received Locally',
    };
    saveEnquiry(enq);
    onEnquirySaved?.(enq);
    setSubmittedRef(refNumber);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex justify-end bg-[#1c0c12]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="concierge-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[460px] h-full overflow-y-auto bg-[#fbf9f5] border-l border-[#e2d9c9] p-8 md:p-10 flex flex-col justify-between shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-4 mb-7">
            <div>
              <p className="text-[10px] font-medium tracking-[0.22em] uppercase text-[#756764] mb-1.5">
                Private Concierge
              </p>
              <h2
                id="concierge-title"
                className="font-serif text-[28px] font-medium text-[#4d1128]"
              >
                DÉBONNAIRE
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close concierge drawer"
              className="w-9 h-9 flex items-center justify-center border border-[#d6cab7] text-[#231117] hover:border-[#4d1128] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {submittedRef ? (
            <div className="py-10 border-t border-[#e5ddd0]">
              <div className="w-11 h-11 rounded-full bg-[#4d1128]/10 flex items-center justify-center text-[#4d1128] mb-5">
                <Check className="w-5 h-5" strokeWidth={1.6} />
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#231117]">
                Inquiry Received
              </h3>
              <p className="mt-3 text-[13.5px] font-light leading-relaxed text-[#4f4143]">
                Thank you, {name || 'Guest'}. Your private request regarding{' '}
                <span className="font-medium text-[#231117]">{subject}</span> has been noted for
                our {city} desk.
              </p>
              <p className="mt-5 text-[11px] font-medium tracking-[0.2em] uppercase text-[#4d1128] tabular-nums">
                Reference · {submittedRef}
              </p>
              <button
                type="button"
                onClick={() => {
                  setName('');
                  setEmail('');
                  setMessage('');
                  onClose();
                }}
                className="mt-10 w-full py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#fbf9f5] bg-[#4d1128] hover:bg-[#631834] cursor-pointer"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 border-t border-[#e5ddd0] pt-6">
              <p className="text-[13px] font-light leading-relaxed text-[#4f4143]">
                Share your interest in fragrances, tailoring, footwear, luxury residences,
                regional logistics, or Lifestyle Reserve access.
              </p>

              <div>
                <label
                  htmlFor="concierge-subject"
                  className="block text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-1.5"
                >
                  Subject
                </label>
                <input
                  id="concierge-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f2ece2]/65 border border-[#d6cab7] focus:border-[#4d1128] focus:outline-none text-[13.5px] text-[#231117]"
                />
              </div>

              <div>
                <label
                  htmlFor="concierge-name"
                  className="block text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="concierge-name"
                  type="text"
                  required
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f2ece2]/65 border border-[#d6cab7] focus:border-[#4d1128] focus:outline-none text-[13.5px] text-[#231117] placeholder:text-[#928580]"
                />
              </div>

              <div>
                <label
                  htmlFor="concierge-email"
                  className="block text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="concierge-email"
                  type="email"
                  required
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f2ece2]/65 border border-[#d6cab7] focus:border-[#4d1128] focus:outline-none text-[13.5px] text-[#231117] placeholder:text-[#928580]"
                />
              </div>

              <div>
                <label
                  htmlFor="concierge-city"
                  className="block text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-1.5"
                >
                  Preferred City Desk
                </label>
                <select
                  id="concierge-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#fbf9f5] border border-[#d6cab7] focus:border-[#4d1128] focus:outline-none text-[13.5px] text-[#231117]"
                >
                  <option value="Kampala">Kampala, Uganda</option>
                  <option value="Kigali">Kigali, Rwanda</option>
                  <option value="Nairobi">Nairobi, Kenya</option>
                  <option value="Bujumbura">Bujumbura, Burundi</option>
                  <option value="Cape Town">Cape Town, South Africa</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="concierge-message"
                  className="block text-[10px] font-medium tracking-[0.18em] uppercase text-[#756764] mb-1.5"
                >
                  Notes
                </label>
                <textarea
                  id="concierge-message"
                  rows={3}
                  placeholder="Preferred pieces, sizing, stay dates, or delivery city..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#f2ece2]/65 border border-[#d6cab7] focus:border-[#4d1128] focus:outline-none text-[13.5px] text-[#231117] placeholder:text-[#928580] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 text-[11px] font-medium tracking-[0.18em] uppercase text-[#fbf9f5] bg-[#4d1128] hover:bg-[#631834] transition-colors cursor-pointer"
              >
                Send Private Request
              </button>
            </form>
          )}
        </div>

        <p className="mt-10 font-serif italic text-[16px] text-[#756764]">
          Dress with distinction. Wear a legacy.
        </p>
      </div>
    </div>
  );
}
