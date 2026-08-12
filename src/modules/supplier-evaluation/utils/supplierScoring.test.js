import { describe, expect, it } from 'vitest';
import { deriveEvaluationPayload, computeSupplierAggregatePerformance, getEvaluationRecommendation } from './supplierScoring.js';
import { buildEvaluation, buildOrderLine } from '../../../test/helpers/testBuilders.js';

describe('supplierScoring', () => {
  it('weights all 100-scored criteria to a perfect 100', () => {
    const payload = deriveEvaluationPayload(buildEvaluation({
      itemsStatus: 'correct',
      qualityPercentage: 100,
      deliveryPlaceStatus: 'compliant',
      conditionsStatus: 'compliant',
      packagingStatus: 'good',
      documentationStatus: 'complete_correct',
      expectedInvoiceValue: 100,
      actualInvoiceValue: 100,
      lines: [buildOrderLine({ quantity: 100, receivedQuantity: 100, quantityVariance: 0, quantityVariancePercentage: 0, actualDeliveryDate: '2026-08-01', expectedDeliveryDate: '2026-08-01', deliveryDaysVariance: 0 })],
    }));
    expect(payload.overallScore).toBe(100);
  });

  it('computes aggregate performance only from completed evaluated records', () => {
    const aggregate = computeSupplierAggregatePerformance([
      { evaluationStatus: 'evaluated', overallScore: 90 },
      { evaluationStatus: 'needs_review', overallScore: 60 },
      { evaluationStatus: 'pending', overallScore: null },
    ]);
    expect(aggregate).toEqual({ performanceScore: 90, completedCount: 1 });
    expect(getEvaluationRecommendation(85)).toBe('Good');
    expect(getEvaluationRecommendation(null)).toBe('Incomplete');
  });
});
