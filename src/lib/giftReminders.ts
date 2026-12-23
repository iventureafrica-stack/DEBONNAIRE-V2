export interface LovedOneBirthday {
  id: string;
  name: string;
  relationship: 'Partner' | 'Friend' | 'Family' | 'Colleague' | 'Client';
  month: number; // 1-12
  day: number; // 1-31
  birthYear?: number;
  reminderDaysBefore: number; // e.g. 30, 14, 7, 3, 1
  notes?: string;
  preferredGiftSetId?: string;
  createdAt: string;
}

export interface SavedGiftSet {
  id: string;
  title: string;
  recipientName: string;
  occasion: string;
  boxFinish: 'Burgundy Reserve' | 'Ivory Linen' | 'Obsidian Keepsake';
  message: string;
  productIds: string[];
  totalUgx: number;
  linkedBirthdayId?: string;
  createdAt: string;
}

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function getDaysInMonth(month: number, year = 2024): number {
  return new Date(year, month, 0).getDate();
}

export function getNextBirthdayDate(month: number, day: number, now = new Date()): Date {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const buildDate = (year: number) => {
    const safeDay = Math.min(day, getDaysInMonth(month, year));
    return new Date(year, month - 1, safeDay);
  };
  let candidate = buildDate(today.getFullYear());
  if (candidate < today) {
    candidate = buildDate(today.getFullYear() + 1);
  }
  return candidate;
}

export function getDaysUntilBirthday(month: number, day: number, now = new Date()): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const next = getNextBirthdayDate(month, day, now);
  return Math.round((next.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function getTurningAge(entry: LovedOneBirthday, now = new Date()): number | null {
  if (!entry.birthYear) return null;
  const next = getNextBirthdayDate(entry.month, entry.day, now);
  const age = next.getFullYear() - entry.birthYear;
  return age > 0 && age < 130 ? age : null;
}

export function formatBirthdayLabel(month: number, day: number): string {
  const m = MONTHS[month - 1] || '';
  return `${day} ${m}`;
}

export function formatCountdownLabel(daysUntil: number): string {
  if (daysUntil === 0) return 'Today';
  if (daysUntil === 1) return 'Tomorrow';
  return `In ${daysUntil} days`;
}

export function sortBirthdaysByUpcoming(list: LovedOneBirthday[], now = new Date()): LovedOneBirthday[] {
  return [...list].sort(
    (a, b) =>
      getDaysUntilBirthday(a.month, a.day, now) - getDaysUntilBirthday(b.month, b.day, now)
  );
}

export function getUpcomingReminders(list: LovedOneBirthday[], now = new Date()): LovedOneBirthday[] {
  return sortBirthdaysByUpcoming(list, now).filter(
    (b) => getDaysUntilBirthday(b.month, b.day, now) <= b.reminderDaysBefore
  );
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function escapeIcsText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

/**
 * Generates an RFC-5545 annual recurring .ics calendar reminder with two automatic VALARM triggers
 * (user's chosen reminder window + 1 day before / morning of birthday).
 */
export function downloadBirthdayIcs(entry: LovedOneBirthday, linkedGiftTitle?: string): void {
  const next = getNextBirthdayDate(entry.month, entry.day);
  const startStr = `${next.getFullYear()}${pad2(next.getMonth() + 1)}${pad2(next.getDate())}`;
  const endDate = new Date(next.getFullYear(), next.getMonth(), next.getDate() + 1);
  const endStr = `${endDate.getFullYear()}${pad2(endDate.getMonth() + 1)}${pad2(endDate.getDate())}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const daysBefore = Math.max(1, entry.reminderDaysBefore);

  const summary = escapeIcsText(`${entry.name}'s Birthday — DÉBONNAIRE Gift Reminder`);
  const descParts = [
    `Annual birthday reminder for ${entry.name} (${entry.relationship}).`,
    linkedGiftTitle ? `Saved gift set: ${linkedGiftTitle}.` : 'Curate a bespoke gift set at DÉBONNAIRE.',
    entry.notes ? `Notes: ${entry.notes}` : '',
  ].filter(Boolean);
  const description = escapeIcsText(descParts.join(' '));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//DEBONNAIRE//Curate a Gift Set//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:debonnaire-bday-${entry.id}@debonnaire.local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${startStr}`,
    `DTEND;VALUE=DATE:${endStr}`,
    'RRULE:FREQ=YEARLY',
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    'BEGIN:VALARM',
    `TRIGGER:-P${daysBefore}D`,
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Reminder: ${entry.name}'s birthday is in ${daysBefore} day(s).`)}`,
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:PT9H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(`Today is ${entry.name}'s birthday!`)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${entry.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-birthday-debonnaire.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
