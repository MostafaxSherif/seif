import { procurementIntelligenceRepository } from '../data/procurementIntelligenceRepository.js';
import {
  buildDateRangeBounds,
  buildAdvancedAttentionQueue,
  buildProcurementExceptions,
  calculatePerformanceSpendRisk,
  buildSupplierRiskSummary,
  calculateAgingDistribution,
  calculateCommercialCompleteness,
  calculateSpendByCategory,
  calculateSpendByCurrency,
  calculateSpendByMaterial,
  calculateSpendBySupplier,
  calculateMaterialPriceChanges,
  calculateLeadTimeIntelligence,
  calculateProcurementExposure,
  calculateSupplierConcentration,
  classifyRepeatedSupplierIssues,
  classifyConcentration,
  getMaterialPriceHistory,
  filterByDateRange,
  getOrderAgeDays,
  getOrderDate,
  getOrderExpectedDelivery,
  getOrderStatusGroup,
  isOrderActive,
  isOrderClosed,
  isOrderOverdue,
} from '../utils/procurementIntelligenceCalculations.js';
import { isEvaluationCompleted } from '../../supplier-evaluation/analytics/supplierAnalyticsCalculations.js';
import { mapRankingRows } from '../../supplier-evaluation/analytics/supplierAnalyticsMapper.js';
import { mapSpendRankingRows } from '../../supplier-evaluation/analytics/supplierAnalyticsMapper.js';

function clean(value) {
  return String(value ?? '').trim();
}

function formatEvaluationLabel(evaluation, orderLookup) {
  const order = orderLookup.get(evaluation.orderId);
  const orderNumber = clean(order?.orderNumber);
  const supplierName = clean(evaluation.supplierNameSnapshot || order?.supplierName);
  const score = Number(evaluation.overallScore);
  const scoreText = Number.isFinite(score) ? `${score.toFixed(1)}%` : 'Score unavailable';
  return [orderNumber || supplierName || evaluation.id, evaluation.evaluationStatus === 'needs_review' ? 'Needs Review' : evaluation.evaluationStatus === 'evaluated' ? 'Evaluated' : 'Pending', scoreText].filter(Boolean).join(' · ');
}

function getCurrencyDisplayMap(spendByCurrency) {
  return Array.from(spendByCurrency.entries()).map(([currency, amount]) => ({ currency, amount }));
}

export const procurementIntelligenceService = {
  loadDashboard: async ({ rangeKey = 'all', supplierName = '', currency = '' } = {}) => {
    const { orders, evaluations, correctiveActions } = await procurementIntelligenceRepository.loadDashboardData();
    const range = buildDateRangeBounds(rangeKey);
    const rangedOrders = filterByDateRange(orders, getOrderDate, range);
    const orderLookup = new Map(rangedOrders.map((order) => [order.id, order]));
    const completedEvaluations = evaluations.filter((evaluation) => isEvaluationCompleted(evaluation));
    const rangedEvaluations = completedEvaluations.filter((evaluation) => filterByDateRange([evaluation], (item) => item.evaluatedAt || item.createdAt || '', range).length);
    const supplierFilter = clean(supplierName);
    const filteredOrders = supplierFilter ? rangedOrders.filter((order) => clean(order.supplierName) === supplierFilter) : rangedOrders;
    const filteredEvaluations = supplierFilter ? rangedEvaluations.filter((evaluation) => clean(evaluation.supplierNameSnapshot || orderLookup.get(evaluation.orderId)?.supplierName) === supplierFilter) : rangedEvaluations;
    const filteredActions = supplierFilter ? correctiveActions.filter((action) => clean(action.supplierNameSnapshot) === supplierFilter) : correctiveActions;

    const commercialCompleteness = calculateCommercialCompleteness(filteredOrders);
    const spendByCurrency = calculateSpendByCurrency(filteredOrders);
    const spendBySupplierByCurrency = calculateSpendBySupplier(filteredOrders);
    const spendByMaterial = calculateSpendByMaterial(filteredOrders);
    const spendByCategory = calculateSpendByCategory(filteredOrders);
    const agingDistribution = calculateAgingDistribution(filteredOrders);
    const pendingEvaluations = filteredOrders.filter((order) => !filteredEvaluations.some((evaluation) => evaluation.orderId === order.id));
    const supplierRiskSummary = buildSupplierRiskSummary(filteredEvaluations);
    const selectedCurrency = currency || Array.from(spendByCurrency.keys())[0] || 'EGP';
    const concentration = calculateSupplierConcentration(filteredOrders, selectedCurrency);
    const spendBySupplierRows = mapSpendRankingRows(spendBySupplierByCurrency, selectedCurrency);
    const supplierPerformanceRanking = mapRankingRows(
      supplierRiskSummary.map((item) => ({
        supplierName: item.supplierName,
        performanceScore: item.performanceScore,
        evaluatedOrders: item.completedOrders,
      }))
    );
    const performanceSpendRisk = calculatePerformanceSpendRisk(filteredOrders, supplierRiskSummary, selectedCurrency);
    const materialPriceHistory = getMaterialPriceHistory(filteredOrders);
    const materialPriceChanges = calculateMaterialPriceChanges(materialPriceHistory);
    const leadTimeIntelligence = calculateLeadTimeIntelligence(filteredOrders);
    const repeatedSupplierIssues = classifyRepeatedSupplierIssues(filteredEvaluations, filteredActions);
    const supplierOptions = [...new Set(rangedOrders.map((order) => order.supplierName).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    const oldestOpenOrders = filteredOrders
      .filter((order) => isOrderActive(order))
      .map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        supplierName: order.supplierName,
        issuingDate: order.issuingDate,
        ageDays: getOrderAgeDays(order),
        statusGroup: getOrderStatusGroup(order),
        expectedDelivery: getOrderExpectedDelivery(order),
        commercialValueByCurrency: getCurrencyDisplayMap(calculateSpendByCurrency([order])),
      }))
      .sort((a, b) => Number(b.ageDays ?? -1) - Number(a.ageDays ?? -1));
    const completeBySupplier = supplierRiskSummary.map((item) => ({
      supplierName: item.supplierName,
      classification: item.classification,
      performanceScore: item.performanceScore,
      spendTier: performanceSpendRisk.find((row) => row.supplierName === item.supplierName)?.spendTier ?? '',
    }));

    const exceptions = buildProcurementExceptions({
      orders: filteredOrders,
      pendingEvaluations,
      correctiveActions: filteredActions,
      commercialCompleteness: commercialCompleteness.rows,
      supplierRisk: completeBySupplier,
    }, range, selectedCurrency);

    const procurementExposure = calculateProcurementExposure({
      orders: filteredOrders,
      commercialCompleteness: commercialCompleteness.rows,
      pendingEvaluations,
      correctiveActions: filteredActions,
    });

    const advancedAttentionQueue = buildAdvancedAttentionQueue({
      orders: filteredOrders,
      supplierRiskSummary: performanceSpendRisk,
      concentration,
      materialPriceChanges,
      repeatedIssues: repeatedSupplierIssues,
      procurementExposure,
      correctiveActions: filteredActions,
    }, selectedCurrency);

    return {
      range,
      selectedCurrency,
      orders: filteredOrders,
      evaluations: filteredEvaluations,
      correctiveActions: filteredActions,
      supplierOptions,
      spendByCurrency,
      spendBySupplierByCurrency,
      spendByMaterial,
      spendByCategory,
      agingDistribution,
      commercialCompleteness,
      supplierRiskSummary,
      concentration,
      performanceSpendRisk,
      materialPriceHistory,
      materialPriceChanges,
      leadTimeIntelligence,
      repeatedSupplierIssues,
      procurementExposure,
      advancedAttentionQueue,
      supplierPerformanceRanking,
      spendBySupplierRows,
      pendingEvaluations: pendingEvaluations.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        supplierName: order.supplierName,
        issuingDate: order.issuingDate,
        expectedDelivery: getOrderExpectedDelivery(order),
      })),
      oldestOpenOrders,
      exceptions,
      counts: {
        totalOrders: filteredOrders.length,
        openOrders: filteredOrders.filter((order) => isOrderActive(order)).length,
        overdueOrders: filteredOrders.filter((order) => isOrderOverdue(order)).length,
        pendingEvaluations: pendingEvaluations.length,
        openCorrectiveActions: filteredActions.filter((action) => action.status === 'open').length,
        criticalCorrectiveActions: filteredActions.filter((action) => action.severity === 'critical').length,
      },
    };
  },
  buildDateRangeBounds,
};
