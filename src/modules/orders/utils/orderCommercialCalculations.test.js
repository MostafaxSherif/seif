import { describe, expect, it } from 'vitest';
import { calculateLineTotal, calculateOrderTotalsByCurrency, detectIncompleteCommercialData } from './orderCommercialCalculations.js';
import { buildOrderLine } from '../../../test/helpers/testBuilders.js';

describe('orderCommercialCalculations', () => {
  it('calculates line totals and grouped order totals by currency', () => {
    const line = buildOrderLine({ quantity: 100, unitPrice: 10, currency: 'EGP' });
    expect(calculateLineTotal(line)).toEqual({ amount: 1000, currency: 'EGP' });

    const totals = calculateOrderTotalsByCurrency([
      buildOrderLine({ quantity: 100, unitPrice: 10, currency: 'EGP' }),
      buildOrderLine({ lineNumber: 2, materialCode: 'M002', quantity: 10, unitPrice: 20, currency: 'USD' }),
    ]);

    expect(totals.totals).toEqual([
      { currency: 'EGP', amount: 1000 },
      { currency: 'USD', amount: 200 },
    ]);
    expect(totals.incomplete).toBe(false);
  });

  it('detects incomplete commercial data without treating nulls as zero', () => {
    expect(detectIncompleteCommercialData([
      buildOrderLine({ unitPrice: null, currency: null, quantity: 25 }),
    ])).toBe(true);
  });
});
