import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import {
  buildAdvancedAttentionQueue,
  calculateAgingDistribution,
  calculateCommercialCompleteness,
  calculateLeadTimeIntelligence,
  calculateMaterialPriceChanges,
  calculatePerformanceSpendRisk,
  calculateProcurementExposure,
  calculateSpendByCategory,
  calculateSpendByCurrency,
  calculateSpendByMaterial,
  calculateSpendBySupplier,
  calculateSupplierConcentration,
  classifyConcentration,
  classifyRepeatedSupplierIssues,
  getActualLeadTimeDays,
  getExpectedLeadTimeDays,
  getLeadTimeVarianceDays,
  getMaterialPriceHistory,
  getOrderAgeDays,
  getOrderExpectedDelivery,
  getOrderStatusGroup,
  isOrderOverdue,
} from './procurementIntelligenceCalculations.js';
import { buildCorrectiveAction, buildEvaluation, buildOrderLine, clone } from '../../../test/helpers/testBuilders.js';
import { orders, evaluations, correctiveActions } from '../../../test/fixtures/procurementFixtures.js';
import { fromOrderDb } from '../../orders/data/orderMapper.js';

function toOrders() {
  return orders.map((order) => fromOrderDb({
    id: order.id,
    order_number: order.orderNumber,
    issuing_date: order.issuingDate,
    supplier_name: order.supplierName,
    delivery_term: order.deliveryTerm,
    status: order.status,
    rdd: order.rdd,
    ets_etd: order.etsEtd,
    eta: order.eta,
    ata: order.ata,
    arrived_at_warehouse: order.arrivedAtWarehouse,
    notes: order.notes,
    archived: order.archived,
    version: 1,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  }, order.lines.map((line) => ({
    id: line.id,
    line_number: line.lineNumber,
    material_id: line.materialId,
    material_code: line.materialCode,
    manufacture_description: line.manufactureDescription,
    supplier_description: line.supplierDescription,
    supplier_name: line.supplierName,
    quantity: line.quantity,
    unit: line.unit,
    item_group: line.itemGroup,
    category: line.category,
    delivery_date: line.deliveryDate,
    unit_price: line.unitPrice,
    currency: line.currency,
  }))));
}

describe('procurementIntelligenceCalculations', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('derives order aging, overdue, commercial completeness, and spend correctly', () => {
    vi.setSystemTime(new Date('2026-08-12T00:00:00.000Z'));
    const orderData = toOrders();
    const completeness = calculateCommercialCompleteness(orderData);
    const spendByCurrency = calculateSpendByCurrency(orderData);
    const spendBySupplier = calculateSpendBySupplier(orderData);
    const spendByMaterial = calculateSpendByMaterial(orderData);
    const spendByCategory = calculateSpendByCategory(orderData);
    const aging = calculateAgingDistribution(orderData);

    expect(completeness.completeOrders).toBe(4);
    expect(completeness.incompleteOrders).toBe(1);
    expect(completeness.completionPercent).toBe(80);
    expect(spendByCurrency.get('EGP')).toBe(4300);
    expect(spendByCurrency.get('USD')).toBe(1000);
    expect(spendBySupplier.get('Supplier Alpha').get('EGP')).toBe(3200);
    expect(spendBySupplier.get('Supplier Beta').get('EGP')).toBe(1100);
    expect(spendByMaterial.get('M001::KG::EGP').amount).toBe(3300);
    expect(spendByCategory.get('Category 1::EGP').amount).toBe(3300);
    expect(aging['15-30 days']).toBeGreaterThan(0);
    expect(isOrderOverdue(orderData.find((order) => order.orderNumber === 'PO-B2'))).toBe(true);
    expect(getOrderAgeDays(orderData.find((order) => order.orderNumber === 'PO-B2'), new Date('2026-08-12T00:00:00.000Z'))).toBe(23);
    expect(getOrderExpectedDelivery(orderData.find((order) => order.orderNumber === 'PO-A1'))).toBe('2026-07-10');
    expect(getOrderStatusGroup(orderData.find((order) => order.orderNumber === 'PO-G1'))).toBe('Open / Active');
  });

  it('calculates concentration, performance-spend risk, price history, and lead time intelligence', () => {
    vi.setSystemTime(new Date('2026-08-12T00:00:00.000Z'));
    const orderData = toOrders();
    const supplierRiskSummary = [
      { supplierName: 'Supplier Alpha', performanceScore: 85, completedOrders: 2, classification: 'Good' },
      { supplierName: 'Supplier Beta', performanceScore: 60, completedOrders: 1, classification: 'Needs Improvement' },
    ];

    const concentration = calculateSupplierConcentration(orderData, 'EGP');
    expect(concentration.topSupplierShare).toBeCloseTo(74.4, 1);
    expect(classifyConcentration(concentration.topSupplierShare)).toBe('Very High Concentration');

    const risk = calculatePerformanceSpendRisk(orderData, supplierRiskSummary, 'EGP');
    expect(risk.find((row) => row.supplierName === 'Supplier Alpha').quadrant).toBe('Strategic / Healthy');
    expect(risk.find((row) => row.supplierName === 'Supplier Beta').quadrant).toBe('Monitor / Rationalize');

    const materialHistory = getMaterialPriceHistory(orderData);
    const m001 = materialHistory.get('M001::EGP');
    expect(m001.map((row) => row.unitPrice)).toEqual([10, 11, 12]);
    const changes = calculateMaterialPriceChanges(materialHistory);
    const m001Change = changes.find((row) => row.materialCode === 'M001' && row.currency === 'EGP');
    expect(m001Change.latestPrice).toBe(12);
    expect(m001Change.previousPrice).toBe(11);
    expect(m001Change.absoluteChange).toBe(1);
    expect(m001Change.percentChange).toBeCloseTo(9.1, 1);

    const leadTime = calculateLeadTimeIntelligence(orderData);
    expect(leadTime.supplierRows.find((row) => row.supplierName === 'Supplier Alpha').averageActualLeadTime).toBe(11);
    expect(leadTime.supplierRows.find((row) => row.supplierName === 'Supplier Alpha').averageVariance).toBe(1.5);
    expect(getActualLeadTimeDays(orderData[0])).toBe(9);
    expect(getExpectedLeadTimeDays(orderData[1])).toBe(10);
    expect(getLeadTimeVarianceDays(orderData[1])).toBe(3);
  });

  it('detects repeated supplier issues, exposure, and advanced attention queue items', () => {
    const orderData = toOrders();
    const alertOrderData = clone(orderData);
    alertOrderData[1].lines[0].unitPrice = 14;
    const repeatedEvaluations = clone(evaluations);
    repeatedEvaluations.push(buildEvaluation({
      id: 'eval-b3',
      orderId: 'order-b1',
      supplierNameSnapshot: 'Supplier Beta',
      evaluationStatus: 'evaluated',
      qualityPercentage: 55,
      overallScore: 55,
      evaluatedAt: '2026-07-22T00:00:00.000Z',
      createdAt: '2026-07-22T00:00:00.000Z',
      updatedAt: '2026-07-22T00:00:00.000Z',
    }));
    const repeated = classifyRepeatedSupplierIssues(repeatedEvaluations, correctiveActions);
    expect(repeated.find((row) => row.supplierName === 'Supplier Beta' && row.issueType === 'Quality')?.occurrences).toBeGreaterThanOrEqual(2);

    const exposure = calculateProcurementExposure({
      orders: orderData,
      commercialCompleteness: calculateCommercialCompleteness(orderData).rows,
      pendingEvaluations: orderData.filter((order) => order.orderNumber === 'PO-B2' || order.orderNumber === 'PO-G1'),
      correctiveActions,
    });
    expect(exposure.knownSpendByCurrency.get('EGP')).toBe(4300);
    expect(exposure.knownSpendByCurrency.get('USD')).toBe(1000);
    expect(exposure.commerciallyIncompleteLines).toBe(1);

    const queue = buildAdvancedAttentionQueue({
      orders: orderData,
      supplierRiskSummary: [
        { supplierName: 'Supplier Beta', performanceScore: 60, spendTier: 'High Spend', classification: 'Critical' },
      ],
      concentration: calculateSupplierConcentration(orderData, 'EGP'),
      materialPriceChanges: calculateMaterialPriceChanges(getMaterialPriceHistory(alertOrderData)),
      repeatedIssues: repeated,
      procurementExposure: exposure,
      correctiveActions,
    }, 'EGP');
    expect(queue.some((row) => row.type === 'High Supplier Concentration')).toBe(true);
    expect(queue.some((row) => row.type === 'Large Material Price Increase')).toBe(true);
  });
});
