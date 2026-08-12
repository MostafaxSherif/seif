function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function clean(value) {
  return String(value ?? '').trim();
}

export function evaluationStatusLabel(status) {
  switch (clean(status)) {
    case 'evaluated':
      return 'Evaluated';
    case 'needs_review':
      return 'Needs Review';
    default:
      return 'Pending Evaluation';
  }
}

export function statusWeight(status) {
  switch (clean(status)) {
    case 'evaluated':
    case 'compliant':
    case 'correct':
    case 'exact':
    case 'on_time':
    case 'accurate':
      return 100;
    case 'pending':
      return null;
    case 'needs_review':
    case 'partial_issue':
    case 'partial':
    case 'short':
    case 'early':
    case 'late':
    case 'variance':
      return 60;
    case 'wrong':
    case 'not_compliant':
    case 'minor_damage':
    case 'major_damage':
    case 'unacceptable':
    case 'incorrect':
    case 'missing':
      return 20;
    case 'na':
      return null;
    default:
      return null;
  }
}

export function formatCurrency(value, currency = 'USD') {
  const amount = toNumber(value);
  if (amount === null) return '—';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

export function toNumberOrNull(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function absoluteVariance(value) {
  const parsed = toNumberOrNull(value);
  return parsed === null ? null : Math.abs(parsed);
}

