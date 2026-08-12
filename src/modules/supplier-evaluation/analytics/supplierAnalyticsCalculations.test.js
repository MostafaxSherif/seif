import { describe, expect, it } from 'vitest';
import { buildSupplierAnalyticsDataset, isEvaluationCompleted, getAnalyticsSupplierName } from './supplierAnalyticsCalculations.js';
import { orders, evaluations, suppliers } from '../../../test/fixtures/procurementFixtures.js';

describe('supplierAnalyticsCalculations', () => {
  it('treats evaluated and needs_review with scores as completed', () => {
    expect(isEvaluationCompleted(evaluations[0])).toBe(true);
    expect(isEvaluationCompleted(evaluations[2])).toBe(true);
    expect(isEvaluationCompleted(evaluations[3])).toBe(false);
  });

  it('builds supplier analytics dataset with pending and supplier options', () => {
    const dataset = buildSupplierAnalyticsDataset({ suppliers, orders, evaluations });
    expect(dataset.counts.completedEvaluations).toBe(3);
    expect(dataset.counts.pendingEvaluations).toBe(2);
    expect(dataset.supplierOptions).toEqual(['Supplier Alpha', 'Supplier Beta']);
    expect(getAnalyticsSupplierName(evaluations[0], new Map(orders.map((order) => [order.id, order])))).toBe('Supplier Alpha');
  });
});
