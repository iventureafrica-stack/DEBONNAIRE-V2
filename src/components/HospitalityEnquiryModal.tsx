import { FormEvent, useEffect, useState } from 'react';
import { Calendar, Check, Users, X } from 'lucide-react';
import type { StoreProduct } from '../data/storeData';
import { generateReference, recordEvent, saveEnquiry, type StoredEnquiry } from '../lib/commerceStore';
import { AssetImage } from './AssetImage';

interface HospitalityEnquiryModalProps {
  property: StoreProduct | null;
  onClose: () => void;
  onSubmitted?: (enquiry: StoredEnquiry) => void;
}

export function HospitalityEnquiryModal({
  property,
  onClose,
  onSubmitted,
}: HospitalityEnquiryModalProps) {
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [refCode, setRefCode] = useState<string | null>(null);

  useEffect(() => {
    setError('');
    setRefCode(null);
  }, [property?.id]);

  if (!property) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim() || !checkIn || !checkOut) {
      setError('Please enter check-in date, check-out date, your name, and phone number.');
      return;
    }
    if (checkOut <= checkIn) {
      setError('Check-out date must be after the check-in date.');
      return;
    }
    const ref = generateReference('STY');
    const enquiry: StoredEnquiry = {
      reference: ref,
      type: 'Hospitality Stay',
      subject: `Stay Enquiry: ${property.name}`,
      propertyName: property.name,
      location: property.brand,
      checkIn,
      checkOut,
      guests,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
      status: 'Received Locally',
    };
    saveEnquiry(enquiry);
    recordEvent('hospitality_enquiry_submit', property.name);
    onSubmitted?.(enquiry);
    setError('');
    setRefCode(ref);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Hospitality Stay Enquiry"
      className="fixed inset-0 z-[78] flex items-center justify-center bg-[#1c0c12]/65 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[600px] max-h-[92vh] overflow-y-auto bg-[#fbf9f5] border border-[#e2d9c9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5ddd0]">
          <div>
            <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-[#756764]">
              Residences &amp; Hotels · Separate Enquiry
            </p>
            <h2 className="text-[18px] font-medium text-[#231117]">
              Request Stay Availability
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stay enquiry"
            className="w-8 h-8 flex items-center justify-center text-[#4f4143] hover:text-[#4d1128] cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Property Summary */}
          <div className="flex items-center gap-4 p-3 bg-[#f6f2ea] border border-[#e5ddd0]">
            <div className="w-20 h-16 shrink-0 overflow-hidden bg-[#241f1e]">
              <AssetImage
                src={property.image}
                alt={property.name}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#756764] truncate">
                {property.brand}
              </p>
              <p className="text-[15px] font-medium text-[#231117] truncate">
                {property.name}
              </p>
              <p className="text-[11.5px] font-light text-[#5c4f4c] truncate">
                {property.subtitle}
              </p>
            </div>
          </div>

          {refCode ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#4d1128]/10 text-[#4d1128] flex items-center justify-center mx-auto">
                <Check className="w-5 h-5" strokeWidth={1.7} />
              </div>
              <h3 className="text-[20px] font-medium text-[#231117]">
                Stay Enquiry Recorded
              </h3>
              <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#4d1128] tabular-nums">
                Reference · {refCode}
              </p>
              <p className="text-[12.5px] font-light leading-relaxed text-[#4f4143] max-w-md mx-auto">
                This is an availability request only — not a confirmed reservation. Our hospitality desk will contact you with current rates and booking terms. Your request is saved in Account → Enquiries on this device.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-[#4d1128] text-[#fbf9f5] text-[11px] font-medium tracking-[0.14em] uppercase cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-[12px] text-[#7e1934] bg-[#7e1934]/8 border border-[#7e1934]/25 px-3 py-2">
                  {error}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    <Calendar className="w-3 h-3" /> Check-in *
                  </label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[12.5px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    <Calendar className="w-3 h-3" /> Check-out *
                  </label>
                  <input
                    type="date"
                    required
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[12.5px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    <Users className="w-3 h-3" /> Guests
                  </label>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[12.5px] focus:border-[#4d1128] focus:outline-none"
                  >
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n} value={n}>
                        {n} {n === 1 ? 'guest' : 'guests'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-medium tracking-[0.12em] uppercase text-[#5c4f4c] mb-1">
                  Room Preference / Airport Transfer Notes
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share suite preferences, extended-stay needs, or arrival details…"
                  className="w-full bg-[#fbf9f5] border border-[#d6cab7] px-3 py-2 text-[13px] focus:border-[#4d1128] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#4d1128] hover:bg-[#631834] text-[#fbf9f5] text-[11px] font-medium tracking-[0.16em] uppercase cursor-pointer"
              >
                Send Stay Enquiry
              </button>
              <p className="text-[11px] font-light text-[#756764] text-center">
                Hospitality stays are never added to the retail shopping bag.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
