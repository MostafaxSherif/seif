import { calculateLineTotal } from '../../orders/utils/orderCommercialCalculations.js';
import { computeSupplierAggregatePerformance, getEvaluationRecommendation } from '../utils/supplierScoring.js';

function clean(value) {
  return String(value ?? '').trim();
}

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function inDateRange(dateValue, range) {
  if (!range || range.type === 'all') return true;
  if (!dateValue) return false;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return false;
  const start = range.start ? new Date(range.start) : null;
  const end = range.end ? new Date(range.end) : null;
  if (start && date < start) return false;
  if (end) {
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 999);
    if (date > endOfDay) return false;
  }
  return true;
}

export function getDateRangeBounds(rangeKey) {
  const now = new Date();
  if (rangeKey === '30d') {
    const start = new Date(now); start.setDate(start.getDate() - 30);
    return { type: 'relative', start: start.toISOString(), end: now.toISOString() };
  }
  if (rangeKey === '90d') {
    const start = new Date(now); start.setDate(start.getDate() - 90);
    return { type: 'relative', start: start.toISOString(), end: now.toISOString() };
  }
  if (rangeKey === 'year') {
    const start = new Date(now.getFullYear(), 0, 1);
    return { type: 'relative', start: start.toISOString(), end: now.toISOString() };
  }
  return { type: 'all' };
}

export function getOrderAnalyticsDate(order) {
  return order.issuingDate || order.createdAt || order.updatedAt || '';
}

export function isEvaluationCompleted(evaluation) {
  const status = clean(evaluation.evaluationStatus);
  return (status === 'evaluated' || status === 'needs_review') && toNumber(evaluation.overallScore) !== null;
}

export function getAnalyticsSupplierName(evaluation, orderLookup = new Map()) {
  const snapshotName = clean(evaluation.supplierNameSnapshot);
  if (snapshotName) return snapshotName;
  const relatedOrder = orderLookup.get(evaluation.orderId);
  return clean(relatedOrder?.supplierName);
}

export function buildSupplierAnalyticsDataset({ suppliers = [], orders = [], evaluations = [] }, range = { type: 'all' }) {
  const completedEvaluations = evaluations.filter((evaluation) => isEvaluationCompleted(evaluation));
  const rangedOrders = orders.filter((order) => inDateRange(getOrderAnalyticsDate(order), range));
  const rangedEvaluations = completedEvaluations.filter((evaluation) => inDateRange(evaluation.evaluatedAt || evaluation.createdAt, range));
  const orderLookup = new Map(orders.map((order) => [order.id, order]));
  const supplierNameOptions = Array.from(new Set(rangedEvaluations
    .map((evaluation) => getAnalyticsSupplierName(evaluation, orderLookup))
    .filter((name) => clean(name))))
    .sort((a, b) => a.localeCompare(b));

  const supplierMap = new Map(supplierNameOptions.map((supplierName) => [clean(supplierName), {
    supplier: { companyName: supplierName, supplierCode: '' },
    orders: [],
    evaluations: [],
    totalSpendByCurrency: new Map(),
    qualityScores: [],
    deliveryLineTotals: [],
    orderChronology: [],
  }]));

  for (const order of rangedOrders) {
    const bucket = supplierMap.get(clean(order.supplierName)) || null;
    if (!bucket) continue;
    bucket.orders.push(order);
  }

  for (const evaluation of rangedEvaluations) {
    const supplierName = getAnalyticsSupplierName(evaluation, orderLookup);
    const bucket = supplierMap.get(clean(supplierName)) || null;
    if (!bucket) continue;
    bucket.evaluations.push(evaluation);
  }

  for (const bucket of supplierMap.values()) {
    for (const order of bucket.orders) {
      bucket.orderChronology.push({
        date: getOrderAnalyticsDate(order),
        orderNumber: order.orderNumber,
        overallScore: bucket.evaluations.find((evaluation) => evaluation.orderId === order.id)?.overallScore ?? null,
        qualityScore: bucket.evaluations.find((evaluation) => evaluation.orderId === order.id)?.qualityPercentage ?? null,
        deliveryScore: bucket.evaluations.find((evaluation) => evaluation.orderId === order.id)?.deliveryScore ?? null,
      });
      for (const line of order.lines ?? []) {
        const lineTotal = calculateLineTotal(line);
        if (lineTotal.amount === null || !lineTotal.currency) continue;
        const currency = clean(lineTotal.currency).toUpperCase();
        bucket.totalSpendByCurrency.set(currency, (bucket.totalSpendByCurrency.get(currency) ?? 0) + Number(lineTotal.amount));
      }
    }
    for (const evaluation of bucket.evaluations) {
      bucket.qualityScores.push(toNumber(evaluation.qualityPercentage));
      const deliveryEligibleLines = (evaluation.lines ?? []).filter((line) => line.actualDeliveryDate);
      const deliveryOnTimeLines = deliveryEligibleLines.filter((line) => line.deliveryStatus === 'on_time' || line.deliveryStatus === 'early').length;
      const deliveryLateLines = deliveryEligibleLines.filter((line) => line.deliveryStatus === 'late').length;
      for (const line of evaluation.lines ?? []) {
        if (line.deliveryStatus === 'pending' || line.deliveryDaysVariance === null || line.deliveryDaysVariance === undefined) continue;
        bucket.deliveryLineTotals.push({
          orderNumber: bucket.orders.find((order) => order.id === evaluation.orderId)?.orderNumber || evaluation.orderId,
          date: evaluation.evaluatedAt || evaluation.createdAt || '',
          deliveryStatus: line.deliveryStatus,
          deliveryDaysVariance: line.deliveryDaysVariance,
        });
      }
      bucket.orderChronology = bucket.orderChronology.map((point) => point.orderNumber === bucket.orders.find((order) => order.id === evaluation.orderId)?.orderNumber ? {
        ...point,
        deliveryEligibleLines: deliveryEligibleLines.length,
        deliveryOnTimeLines,
        deliveryLateLines,
      } : point);
    }
  }

  const suppliersEvaluated = Array.from(supplierMap.values())
    .map((bucket) => {
      const aggregate = computeSupplierAggregatePerformance(bucket.evaluations);
      const performanceScore = aggregate.performanceScore;
      const qualityValues = bucket.evaluations.map((evaluation) => toNumber(evaluation.qualityPercentage)).filter((value) => value !== null);
      const qualityScore = qualityValues.length ? Number((qualityValues.reduce((sum, value) => sum + value, 0) / qualityValues.length).toFixed(1)) : null;
      const deliveryEligibleLines = bucket.evaluations.flatMap((evaluation) => (evaluation.lines ?? []).filter((line) => line.actualDeliveryDate));
      const onTimeLines = deliveryEligibleLines.filter((line) => line.deliveryStatus === 'on_time' || line.deliveryStatus === 'early').length;
      const lateLines = deliveryEligibleLines.filter((line) => line.deliveryStatus === 'late').length;
      const deliveryRate = deliveryEligibleLines.length ? Number(((onTimeLines / deliveryEligibleLines.length) * 100).toFixed(1)) : null;
      return {
        supplierName: bucket.supplier.companyName,
        supplierCode: bucket.supplier.supplierCode ?? '',
        performanceScore,
        performanceRecommendation: getEvaluationRecommendation(performanceScore),
        evaluatedOrders: aggregate.completedCount,
        qualityScore,
        qualityEligibleEvaluations: qualityValues.length,
        deliveryEligibleLines: deliveryEligibleLines.length,
        deliveryOnTimeLines: onTimeLines,
        deliveryLateLines: lateLines,
        deliveryOnTimeRate: deliveryRate,
        totalSpendByCurrency: bucket.totalSpendByCurrency,
        orderChronology: bucket.orderChronology.filter((point) => inDateRange(point.date, range)),
        deliveryLineTotals: bucket.deliveryLineTotals.filter((point) => inDateRange(point.date, range)),
      };
    })
    .filter((item) => item.evaluatedOrders > 0);

  const supplierOptions = Array.from(new Set(rangedEvaluations
    .map((evaluation) => getAnalyticsSupplierName(evaluation, orderLookup))
    .filter((name) => clean(name))))
    .sort((a, b) => a.localeCompare(b));

  const pendingEvaluations = rangedOrders.filter((order) => !completedEvaluations.some((evaluation) => evaluation.orderId === order.id));
  const spendByCurrency = new Map();
  const spendBySupplierByCurrency = new Map();
  let incompleteCommercialData = false;

  for (const order of rangedOrders) {
    const supplierKey = clean(order.supplierName);
    if (!spendBySupplierByCurrency.has(supplierKey)) spendBySupplierByCurrency.set(supplierKey, new Map());
    const supplierCurrencyMap = spendBySupplierByCurrency.get(supplierKey);
    for (const line of order.lines ?? []) {
      const quantity = toNumber(line.quantity);
      const unitPrice = toNumber(line.unitPrice);
      const currency = clean(line.currency).toUpperCase();
      if (quantity === null || unitPrice === null || !currency) {
        if (quantity !== null || unitPrice !== null || currency) incompleteCommercialData = true;
        continue;
      }
      const lineTotal = quantity * unitPrice;
      spendByCurrency.set(currency, (spendByCurrency.get(currency) ?? 0) + lineTotal);
      supplierCurrencyMap.set(currency, (supplierCurrencyMap.get(currency) ?? 0) + lineTotal);
    }
  }

  return {
    suppliersEvaluated,
    pendingEvaluations,
    spendByCurrency,
    spendBySupplierByCurrency,
    incompleteCommercialData,
    supplierOptions,
    counts: {
      totalOrders: rangedOrders.length,
      totalEvaluations: evaluations.length,
      completedEvaluations: completedEvaluations.length,
      pendingEvaluations: pendingEvaluations.length,
    },
  };
}
