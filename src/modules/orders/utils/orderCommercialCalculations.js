import { COMMERCIAL_CURRENCIES } from '../constants/orderCommercialOptions.js';

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toCurrencyKey(value) {
  return String(value ?? '').trim().toUpperCase();
}

export function formatCommercialValue(value, currency) {
  const amount = toNumber(value);
  if (amount === null) return '—';
  const code = toCurrencyKey(currency);
  if (!code) return amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 4 });
  try {
    return `${new Intl.NumberFormat(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(amount)} ${code}`;
  } catch {
    return `${amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 4 })} ${code}`;
  }
}

export function calculateLineTotal(line) {
  const quantity = toNumber(line.quantity);
  const unitPrice = toNumber(line.unitPrice);
  const currency = toCurrencyKey(line.currency);
  if (quantity === null || unitPrice === null) return { amount: null, currency: currency || '' };
  return { amount: quantity * unitPrice, currency };
}

export function calculateOrderTotalsByCurrency(lines = []) {
  const totals = new Map();
  let pricedLines = 0;
  let incomplete = false;
  for (const line of lines) {
    const quantity = toNumber(line.quantity);
    const unitPrice = toNumber(line.unitPrice);
    const currency = toCurrencyKey(line.currency);
    if (unitPrice === null) {
      if (quantity !== null) incomplete = true;
      continue;
    }
    if (!quantity || !currency) {
      incomplete = true;
      continue;
    }
    pricedLines += 1;
    totals.set(currency, (totals.get(currency) ?? 0) + quantity * unitPrice);
  }
  return {
    totals: Array.from(totals.entries()).map(([currency, amount]) => ({ currency, amount })),
    incomplete,
    hasAnyPricedLines: pricedLines > 0,
  };
}

export function detectIncompleteCommercialData(lines = []) {
  return lines.some((line) => {
    const quantity = toNumber(line.quantity);
    const unitPrice = toNumber(line.unitPrice);
    const currency = toCurrencyKey(line.currency);
    return quantity !== null && (unitPrice === null || !currency);
  });
}

export function normalizeCommercialCurrency(value) {
  const code = toCurrencyKey(value);
  return COMMERCIAL_CURRENCIES.includes(code) ? code : '';
}

