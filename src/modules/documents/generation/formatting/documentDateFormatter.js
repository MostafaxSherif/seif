// ------------------------------------------------------------
// DOCUMENT DATE FORMAT
// Converts a calendar date into:
// 3rd of August, 2026
//
// The ordinal suffix is emitted separately so the DOCX engine
// can render it as true Word superscript.
//
// Manual edits:
// Change document date wording/format in this file only.
// ------------------------------------------------------------

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function ordinalSuffix(day) {
  const normalized = Number(day);
  const mod100 = normalized % 100;
  if (mod100 >= 11 && mod100 <= 13) return 'th';
  switch (normalized % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
}

export function parseDateInput(value) {
  const text = String(value ?? '').trim();
  if (!text) return null;
  const [year, month, day] = text.split('-').map((part) => Number(part));
  if (!year || !month || !day) return null;
  return { year, month, day };
}

export function formatDocumentDate(value) {
  const parsed = parseDateInput(value);
  if (!parsed) return { day: '', suffix: '', month: '', year: '', text: '' };
  const monthName = MONTHS[parsed.month - 1] ?? '';
  const suffix = ordinalSuffix(parsed.day);
  return {
    day: String(parsed.day),
    suffix,
    month: monthName,
    year: String(parsed.year),
    text: `${parsed.day}${suffix} of ${monthName}, ${parsed.year}`,
  };
}

