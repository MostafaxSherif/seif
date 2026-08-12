// Configurable procurement KPI weights.
// Manual edits: adjust weights here only; keep JSX free of scoring math.
export const SUPPLIER_SCORING_WEIGHTS = {
  items: 10,
  quality: 25,
  quantity: 15,
  deliveryTime: 20,
  deliveryPlace: 5,
  conditions: 10,
  packaging: 5,
  documentation: 5,
  invoice: 5,
};

export const SUPPLIER_SCORING_BANDS = {
  recommendation: [
    { min: 80, label: 'Good' },
    { min: 70, label: 'Monitor' },
    { min: 60, label: 'Needs Attention' },
    { min: -Infinity, label: 'Critical' },
  ],
  quantity: [
    { max: 0, score: 100 },
    { max: 2, score: 95 },
    { max: 5, score: 85 },
    { max: 10, score: 70 },
    { max: 20, score: 40 },
    { max: Infinity, score: 0 },
  ],
  deliveryTime: [
    { max: 0, score: 100 },
    { max: 1, score: 95 },
    { max: 3, score: 85 },
    { max: 7, score: 70 },
    { max: 14, score: 50 },
    { max: Infinity, score: 20 },
  ],
  invoice: [
    { max: 0, score: 100 },
    { max: 0.5, score: 95 },
    { max: 1, score: 90 },
    { max: 2, score: 80 },
    { max: 5, score: 60 },
    { max: Infinity, score: 20 },
  ],
};

