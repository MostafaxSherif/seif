export const PROCUREMENT_INTELLIGENCE_DATE_RANGES = [
  { value: 'all', label: 'All Time' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'year', label: 'This Year' },
];

export const PROCUREMENT_INTELLIGENCE_CURRENCIES = ['EGP', 'USD', 'EUR'];

export const PROCUREMENT_EXCEPTION_PRIORITIES = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const PROCUREMENT_COMPLETENESS_LABELS = {
  missingUnitPrice: 'Missing Unit Price',
  missingCurrency: 'Missing Currency',
  missingQuantity: 'Missing Quantity',
};
