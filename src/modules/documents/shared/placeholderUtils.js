export function toDisplayLabel(key) {
  const text = String(key ?? '').trim();
  if (!text) return 'Unnamed Placeholder';
  return text
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getPlaceholderKey(row) {
  return String(row?.placeholderName ?? '').trim();
}
