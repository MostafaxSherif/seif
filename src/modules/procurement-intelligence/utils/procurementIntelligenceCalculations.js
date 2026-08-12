import { calculateLineTotal, detectIncompleteCommercialData } from '../../orders/utils/orderCommercialCalculations.js';
import { computeSupplierAggregatePerformance } from '../../supplier-evaluation/utils/supplierScoring.js';
import { isEvaluationCompleted, getAnalyticsSupplierName } from '../../supplier-evaluation/analytics/supplierAnalyticsCalculations.js';
import { isCorrectiveActionOverdue } from '../../supplier-corrective-actions/utils/correctiveActionCalculations.js';
import { PROCUREMENT_EXCEPTION_PRIORITIES } from '../constants/procurementIntelligenceOptions.js';

function clean(value) {
  return String(value ?? '').trim();
}

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function median(values = []) {
  const eligible = values.filter((value) => value !== null && value !== undefined).sort((a, b) => a - b);
  if (!eligible.length) return null;
  const mid = Math.floor(eligible.length / 2);
  return eligible.length % 2 ? eligible[mid] : (eligible[mid - 1] + eligible[mid]) / 2;
}

function inRange(dateValue, range) {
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

function normalizeStatus(value) {
  return clean(value).toLowerCase();
}

export function getOrderDate(order) {
  return order.issuingDate || order.createdAt || order.updatedAt || '';
}

export function getOrderStatusGroup(order) {
  if (order.archived) return 'Archived';
  const status = normalizeStatus(order.status);
  if (['completed', 'closed', 'delivered', 'fulfilled', 'done'].includes(status)) return 'Completed / Closed';
  return 'Open / Active';
}

export function isOrderActive(order) {
  return getOrderStatusGroup(order) === 'Open / Active';
}

export function isOrderClosed(order) {
  return getOrderStatusGroup(order) === 'Completed / Closed' || getOrderStatusGroup(order) === 'Archived';
}

export function isOrderOverdue(order) {
  if (!isOrderActive(order)) return false;
  if (order.ata || order.arrivedAtWarehouse) return false;
  const dates = [
    order.rdd,
    ...((order.lines ?? []).map((line) => line.deliveryDate).filter(Boolean)),
    order.eta,
  ].filter(Boolean);
  if (!dates.length) return false;
  const expectedDate = new Date(dates[0]);
  if (Number.isNaN(expectedDate.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  expectedDate.setHours(0, 0, 0, 0);
  return expectedDate < today;
}

export function getActualLeadTimeDays(order) {
  const actual = order.arrivedAtWarehouse || order.ata;
  if (!actual || !order.issuingDate) return null;
  const start = new Date(order.issuingDate);
  const end = new Date(actual);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((end - start) / 86400000));
}

export function getExpectedLeadTimeDays(order) {
  if (!order?.issuingDate || !order?.rdd) return null;
  const start = new Date(order.issuingDate);
  const end = new Date(order.rdd);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((end - start) / 86400000));
}

export function getLeadTimeVarianceDays(order) {
  const actual = getActualLeadTimeDays(order);
  const expected = getExpectedLeadTimeDays(order);
  if (actual === null || expected === null) return null;
  return actual - expected;
}

export function getOrderCommercialValueByCurrency(order) {
  return Array.from(calculateSpendByCurrency([order]).entries()).map(([currency, amount]) => ({ currency, amount }));
}

export function getOrderExpectedDelivery(order) {
  if (order.rdd) return order.rdd;
  const lineDate = (order.lines ?? []).map((line) => line.deliveryDate).filter(Boolean).sort()[0];
  if (lineDate) return lineDate;
  return order.eta || '';
}

export function getOrderAgeDays(order, today = new Date()) {
  if (!order?.issuingDate) return null;
  const start = new Date(order.issuingDate);
  if (Number.isNaN(start.getTime())) return null;
  const current = new Date(today);
  start.setHours(0, 0, 0, 0);
  current.setHours(0, 0, 0, 0);
  return Math.max(0, Math.floor((current - start) / 86400000));
}

export function getAgeBucket(ageDays) {
  if (ageDays === null || ageDays === undefined) return 'Unknown';
  if (ageDays <= 7) return '0-7 days';
  if (ageDays <= 14) return '8-14 days';
  if (ageDays <= 30) return '15-30 days';
  if (ageDays <= 60) return '31-60 days';
  return '61+ days';
}

export function calculateCommercialCompleteness(orders = []) {
  const rows = orders.map((order) => {
    const relevantLines = order.lines ?? [];
    const lineStates = relevantLines.map((line) => ({
      missingUnitPrice: line.quantity !== null && line.quantity !== undefined && line.unitPrice === null,
      missingCurrency: line.quantity !== null && line.quantity !== undefined && line.unitPrice !== null && !clean(line.currency),
      missingQuantity: line.quantity === null || line.quantity === undefined || Number(line.quantity) <= 0,
    }));
    const missingUnitPrice = lineStates.some((item) => item.missingUnitPrice);
    const missingCurrency = lineStates.some((item) => item.missingCurrency);
    const missingQuantity = lineStates.some((item) => item.missingQuantity);
    const complete = relevantLines.length > 0 && !missingUnitPrice && !missingCurrency && !missingQuantity;
    return {
      order,
      missingUnitPrice,
      missingCurrency,
      missingQuantity,
      hasUnknownCommercialLines: detectIncompleteCommercialData(relevantLines),
      complete,
      incomplete: !complete,
      missingFields: [
        missingUnitPrice ? 'Missing Unit Price' : '',
        missingCurrency ? 'Missing Currency' : '',
        missingQuantity ? 'Missing Quantity' : '',
      ].filter(Boolean),
    };
  });
  const completeOrders = rows.filter((row) => row.complete).length;
  const incompleteOrders = rows.filter((row) => row.incomplete).length;
  const completionPercent = rows.length ? Number(((completeOrders / rows.length) * 100).toFixed(1)) : null;
  return { rows, completeOrders, incompleteOrders, completionPercent };
}

export function calculateSpendByCurrency(orders = []) {
  const totals = new Map();
  for (const order of orders) {
    for (const line of order.lines ?? []) {
      const lineTotal = calculateLineTotal(line);
      if (lineTotal.amount === null || !lineTotal.currency) continue;
      const currency = clean(lineTotal.currency).toUpperCase();
      totals.set(currency, (totals.get(currency) ?? 0) + Number(lineTotal.amount));
    }
  }
  return totals;
}

export function calculateSpendBySupplier(orders = []) {
  const totals = new Map();
  for (const order of orders) {
    const supplier = clean(order.supplierName);
    if (!totals.has(supplier)) totals.set(supplier, new Map());
    const supplierMap = totals.get(supplier);
    for (const line of order.lines ?? []) {
      const lineTotal = calculateLineTotal(line);
      if (lineTotal.amount === null || !lineTotal.currency) continue;
      const currency = clean(lineTotal.currency).toUpperCase();
      supplierMap.set(currency, (supplierMap.get(currency) ?? 0) + Number(lineTotal.amount));
    }
  }
  return totals;
}

export function calculateSpendByMaterial(orders = []) {
  const totals = new Map();
  for (const order of orders) {
    for (const line of order.lines ?? []) {
      const lineTotal = calculateLineTotal(line);
      if (lineTotal.amount === null || !lineTotal.currency) continue;
      const currency = clean(lineTotal.currency).toUpperCase();
      const materialKey = `${clean(line.materialCode)}::${clean(line.unit)}::${currency}`;
      if (!totals.has(materialKey)) {
        totals.set(materialKey, {
          materialCode: clean(line.materialCode) || '—',
          manufactureDescription: clean(line.manufactureDescription) || clean(line.supplierDescription) || '—',
          unit: clean(line.unit) || '—',
          currency,
          amount: 0,
          quantity: 0,
          quantitiesHaveMixedUnits: false,
        });
      }
      const bucket = totals.get(materialKey);
      bucket.amount += Number(lineTotal.amount);
      bucket.quantity += Number(line.quantity ?? 0);
    }
  }
  return totals;
}

export function calculateSpendByCategory(orders = []) {
  const totals = new Map();
  for (const order of orders) {
    for (const line of order.lines ?? []) {
      const lineTotal = calculateLineTotal(line);
      if (lineTotal.amount === null || !lineTotal.currency) continue;
      const currency = clean(lineTotal.currency).toUpperCase();
      const category = clean(line.category) || 'Uncategorized';
      const itemGroup = clean(line.itemGroup) || 'Uncategorized';
      const key = `${category}::${currency}`;
      if (!totals.has(key)) totals.set(key, { name: category, itemGroup, currency, amount: 0 });
      totals.get(key).amount += Number(lineTotal.amount);
    }
  }
  return totals;
}

export function calculateSupplierSpendTotalsByCurrency(orders = []) {
  const supplierMap = new Map();
  for (const order of orders) {
    const supplier = clean(order.supplierName);
    if (!supplierMap.has(supplier)) supplierMap.set(supplier, new Map());
    const currencyMap = supplierMap.get(supplier);
    for (const line of order.lines ?? []) {
      const lineTotal = calculateLineTotal(line);
      if (lineTotal.amount === null || !lineTotal.currency) continue;
      const currency = clean(lineTotal.currency).toUpperCase();
      currencyMap.set(currency, (currencyMap.get(currency) ?? 0) + Number(lineTotal.amount));
    }
  }
  return supplierMap;
}

export function calculateSupplierConcentration(orders = [], currency = '') {
  const spendMap = calculateSupplierSpendTotalsByCurrency(orders);
  const rows = [];
  let total = 0;
  for (const [supplierName, currencyMap] of spendMap.entries()) {
    const amount = Number(currencyMap.get(currency) ?? 0);
    if (amount <= 0) continue;
    total += amount;
    rows.push({ supplierName, amount });
  }
  rows.sort((a, b) => b.amount - a.amount || a.supplierName.localeCompare(b.supplierName));
  return {
    rows: rows.map((row, index) => ({
      ...row,
      rank: index + 1,
      sharePercent: total ? Number(((row.amount / total) * 100).toFixed(1)) : null,
    })),
    topSupplierShare: rows.length ? Number(((rows[0].amount / total) * 100).toFixed(1)) : null,
    top3SupplierShare: total ? Number((rows.slice(0, 3).reduce((sum, row) => sum + row.amount, 0) / total * 100).toFixed(1)) : null,
  };
}

export function classifyConcentration(sharePercent) {
  if (sharePercent === null || sharePercent === undefined) return 'Unavailable';
  if (sharePercent >= 50) return 'Very High Concentration';
  if (sharePercent >= 30) return 'High Concentration';
  if (sharePercent >= 15) return 'Moderate Concentration';
  return 'Low Concentration';
}

export function calculatePerformanceSpendRisk(orders = [], supplierRiskSummary = [], currency = '') {
  const spendBySupplier = calculateSupplierSpendTotalsByCurrency(orders);
  const rows = supplierRiskSummary.map((item) => ({
    supplierName: item.supplierName,
    performanceScore: item.performanceScore,
    spend: Number(spendBySupplier.get(item.supplierName)?.get(currency) ?? 0),
    classification: item.classification,
    completedOrders: item.completedOrders,
  })).filter((row) => row.spend > 0);
  const spendValues = rows.map((row) => row.spend);
  const spendMedian = median(spendValues) ?? 0;
  return rows.map((row) => ({
    ...row,
    spendTier: row.spend >= spendMedian ? 'High Spend' : 'Low Spend',
    performanceTier: row.performanceScore !== null && row.performanceScore < 70 ? 'Weak Performance' : 'Strong Performance',
    quadrant: row.spend >= spendMedian && row.performanceScore !== null && row.performanceScore < 70
      ? 'Priority Risk'
      : row.spend >= spendMedian
        ? 'Strategic / Healthy'
        : row.performanceScore !== null && row.performanceScore < 70
          ? 'Monitor / Rationalize'
          : 'Opportunity / Stable',
  }));
}

export function getMaterialPriceHistory(orders = []) {
  const history = new Map();
  for (const order of orders) {
    for (const line of order.lines ?? []) {
      const lineTotal = calculateLineTotal(line);
      if (lineTotal.amount === null || !lineTotal.currency) continue;
      const materialCode = clean(line.materialCode);
      const currency = clean(lineTotal.currency).toUpperCase();
      if (!materialCode) continue;
      const key = `${materialCode}::${currency}`;
      if (!history.has(key)) history.set(key, []);
      history.get(key).push({
        date: getOrderDate(order),
        supplierName: clean(order.supplierName),
        orderNumber: clean(order.orderNumber),
        unitPrice: Number(line.unitPrice),
        currency,
        materialCode,
        manufactureDescription: clean(line.manufactureDescription) || clean(line.supplierDescription) || '—',
        unit: clean(line.unit) || '—',
      });
    }
  }
  for (const rows of history.values()) {
    rows.sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0));
  }
  return history;
}

export function calculateMaterialPriceChanges(historyMap) {
  return Array.from(historyMap.entries()).map(([key, rows]) => {
    const latest = rows[rows.length - 1] ?? null;
    const previous = rows.length > 1 ? rows[rows.length - 2] : null;
    const latestPrice = latest ? latest.unitPrice : null;
    const previousPrice = previous ? previous.unitPrice : null;
    const absoluteChange = latestPrice !== null && previousPrice !== null ? Number((latestPrice - previousPrice).toFixed(4)) : null;
    const percentChange = latestPrice !== null && previousPrice ? Number((((latestPrice - previousPrice) / previousPrice) * 100).toFixed(1)) : null;
    return {
      key,
      materialCode: latest?.materialCode ?? key.split('::')[0],
      currency: latest?.currency ?? key.split('::')[1],
      latestPrice,
      previousPrice,
      absoluteChange,
      percentChange,
      alert: percentChange !== null && percentChange >= 10,
      rows,
    };
  }).sort((a, b) => Number(b.percentChange ?? -Infinity) - Number(a.percentChange ?? -Infinity));
}

export function calculateSupplierPriceComparison(historyMap, materialCode = '', currency = '') {
  const keySuffix = `::${currency}`;
  const materialKey = `${materialCode}${keySuffix}`;
  const rows = [];
  for (const [key, values] of historyMap.entries()) {
    if (key !== materialKey) continue;
    const bySupplier = new Map();
    for (const row of values) {
      bySupplier.set(row.supplierName, row);
    }
    for (const row of bySupplier.values()) {
      rows.push({
        supplierName: row.supplierName,
        latestPrice: row.unitPrice,
        lastPurchaseDate: row.date,
        orderNumber: row.orderNumber,
      });
    }
  }
  return rows.sort((a, b) => Number(a.latestPrice ?? Infinity) - Number(b.latestPrice ?? Infinity));
}

export function calculateLeadTimeIntelligence(orders = []) {
  const rows = orders.map((order) => {
    const actual = getActualLeadTimeDays(order);
    const expected = getExpectedLeadTimeDays(order);
    const variance = actual !== null && expected !== null ? actual - expected : null;
    return {
      order,
      supplierName: clean(order.supplierName),
      orderNumber: clean(order.orderNumber),
      actualLeadTimeDays: actual,
      expectedLeadTimeDays: expected,
      leadTimeVarianceDays: variance,
      eligible: actual !== null || expected !== null,
    };
  }).filter((row) => row.eligible);

  const bySupplier = new Map();
  for (const row of rows) {
    if (!bySupplier.has(row.supplierName)) bySupplier.set(row.supplierName, []);
    bySupplier.get(row.supplierName).push(row);
  }
  const supplierRows = Array.from(bySupplier.entries()).map(([supplierName, items]) => {
    const actual = items.map((item) => item.actualLeadTimeDays).filter((value) => value !== null);
    const variance = items.map((item) => item.leadTimeVarianceDays).filter((value) => value !== null);
    return {
      supplierName,
      averageActualLeadTime: actual.length ? Number((actual.reduce((a, b) => a + b, 0) / actual.length).toFixed(1)) : null,
      averageVariance: variance.length ? Number((variance.reduce((a, b) => a + b, 0) / variance.length).toFixed(1)) : null,
      eligibleOrders: items.length,
    };
  }).sort((a, b) => Number(a.averageActualLeadTime ?? Infinity) - Number(b.averageActualLeadTime ?? Infinity));

  return { rows, supplierRows };
}

export function classifyRepeatedSupplierIssues(evaluations = [], correctiveActions = []) {
  const counts = new Map();
  const latest = new Map();
  const openActions = new Map();

  const issueTypeForEvaluation = (evaluation) => {
    if (evaluation.qualityPercentage !== null && evaluation.qualityPercentage !== undefined && Number(evaluation.qualityPercentage) < 70) return 'Quality';
    if ((evaluation.lines ?? []).some((line) => line.deliveryStatus === 'late')) return 'Delivery';
    if (evaluation.itemsStatus === 'wrong' || evaluation.itemsStatus === 'partial_issue') return 'Specification';
    if (evaluation.packagingStatus && evaluation.packagingStatus !== 'good' && evaluation.packagingStatus !== 'na' && evaluation.packagingStatus !== 'pending') return 'Packaging';
    if (evaluation.documentationStatus && evaluation.documentationStatus !== 'complete_correct' && evaluation.documentationStatus !== 'na' && evaluation.documentationStatus !== 'pending') return 'Documentation';
    return null;
  };

  for (const evaluation of evaluations) {
    const supplier = getAnalyticsSupplierName(evaluation, new Map());
    const type = issueTypeForEvaluation(evaluation);
    if (!supplier || !type) continue;
    const key = `${supplier}::${type}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
    latest.set(key, evaluation.evaluatedAt || evaluation.createdAt || '');
  }

  for (const action of correctiveActions) {
    const supplier = clean(action.supplierNameSnapshot);
    const type = String(action.issueCategory || '').trim();
    if (!supplier || !type || type === 'other') continue;
    const key = `${supplier}::${type}`;
    openActions.set(key, (openActions.get(key) ?? 0) + (action.status !== 'closed' && action.status !== 'cancelled' ? 1 : 0));
  }

  return Array.from(counts.entries()).map(([key, occurrences]) => {
    const [supplierName, issueType] = key.split('::');
    return {
      supplierName,
      issueType,
      occurrences,
      latestOccurrence: latest.get(key) || '',
      openCorrectiveActions: openActions.get(key) ?? 0,
    };
  }).filter((row) => row.occurrences >= 2).sort((a, b) => b.occurrences - a.occurrences || a.supplierName.localeCompare(b.supplierName));
}

export function calculateProcurementExposure({ orders = [], commercialCompleteness = [], pendingEvaluations = [], correctiveActions = [] } = {}) {
  const incompleteOrders = commercialCompleteness.filter((row) => row.incomplete);
  const unknownCommercialLines = incompleteOrders.reduce((sum, row) => sum + row.order.lines.filter((line) => line.quantity !== null && line.quantity !== undefined && (line.unitPrice === null || !clean(line.currency))).length, 0);
  const unresolvedActions = correctiveActions.filter((action) => action.status !== 'closed' && action.status !== 'cancelled');
  return {
    commerciallyIncompleteOrderValueExposure: incompleteOrders.length,
    ordersMissingUnitPrice: incompleteOrders.filter((row) => row.missingUnitPrice).length,
    ordersMissingCurrency: incompleteOrders.filter((row) => row.missingCurrency).length,
    ordersMissingEvaluation: pendingEvaluations.length,
    ordersWithUnresolvedCorrectiveActions: unresolvedActions.length,
    knownSpendByCurrency: calculateSpendByCurrency(orders),
    commerciallyIncompleteLines: unknownCommercialLines,
  };
}

export function buildAdvancedAttentionQueue({ orders = [], supplierRiskSummary = [], concentration = {}, materialPriceChanges = [], repeatedIssues = [], procurementExposure = {}, correctiveActions = [] }, currency = '') {
  const queue = [];
  for (const order of orders) {
    if (isOrderOverdue(order)) {
      queue.push({
        type: 'Severely Overdue Order',
        priority: 'critical',
        supplier: clean(order.supplierName),
        reference: order.orderNumber,
        message: `${order.orderNumber} is overdue.`,
        relevantDate: getOrderExpectedDelivery(order) || getOrderDate(order),
      });
    }
  }
  for (const row of supplierRiskSummary) {
    if (row.classification === 'Critical') {
      queue.push({
        type: 'Critical Supplier Performance',
        priority: 'critical',
        supplier: row.supplierName,
        reference: row.supplierName,
        message: `${row.supplierName} is classified as Critical.`,
        relevantDate: '',
      });
    }
    if (row.performanceScore !== null && row.performanceScore < 70 && row.spendTier === 'High Spend') {
      queue.push({
        type: 'High-Spend + Weak-Performance Supplier',
        priority: 'critical',
        supplier: row.supplierName,
        reference: row.supplierName,
        message: `${row.supplierName} combines high spend with weak performance.`,
        relevantDate: '',
      });
    }
  }
  if ((concentration.topSupplierShare ?? 0) >= 50) {
    queue.push({
      type: 'High Supplier Concentration',
      priority: 'high',
      supplier: concentration.rows?.[0]?.supplierName || '',
      reference: concentration.rows?.[0]?.supplierName || '',
      message: `Top supplier share is ${concentration.topSupplierShare}%.`,
      relevantDate: '',
    });
  }
  for (const item of materialPriceChanges.filter((row) => row.alert)) {
    queue.push({
      type: 'Large Material Price Increase',
      priority: 'high',
      supplier: '',
      reference: item.materialCode,
      message: `${item.materialCode} increased by ${item.percentChange}%.`,
      relevantDate: item.rows?.[item.rows.length - 1]?.date || '',
    });
  }
  for (const item of repeatedIssues) {
    queue.push({
      type: 'Repeated Supplier Issue',
      priority: 'high',
      supplier: item.supplierName,
      reference: item.issueType,
      message: `${item.supplierName} has repeated ${item.issueType} issues.`,
      relevantDate: item.latestOccurrence,
    });
  }
  if ((procurementExposure.commerciallyIncompleteLines ?? 0) > 0) {
    queue.push({
      type: 'Commercially Incomplete Order',
      priority: 'medium',
      supplier: '',
      reference: 'Exposure',
      message: `${procurementExposure.commerciallyIncompleteLines} lines are missing commercial data.`,
      relevantDate: '',
    });
  }
  for (const action of correctiveActions) {
    if (!action.dueDate || action.status === 'closed' || action.status === 'cancelled') continue;
    if (isCorrectiveActionOverdue(action)) {
      queue.push({
        type: 'Overdue Corrective Action',
        priority: 'high',
        supplier: clean(action.supplierNameSnapshot),
        reference: action.title,
        message: `${action.title} is overdue.`,
        relevantDate: action.dueDate,
      });
    }
  }
  return queue.sort((a, b) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[a.priority] - order[b.priority];
  });
}

export function calculateAgingDistribution(orders = []) {
  const buckets = { '0-7 days': 0, '8-14 days': 0, '15-30 days': 0, '31-60 days': 0, '61+ days': 0, Unknown: 0 };
  for (const order of orders) {
    if (!isOrderActive(order)) continue;
    const age = getOrderAgeDays(order);
    buckets[getAgeBucket(age)] += 1;
  }
  return buckets;
}

export function buildProcurementExceptions({ orders = [], pendingEvaluations = [], correctiveActions = [], supplierEvaluations = [], commercialCompleteness = [], supplierRisk = [] }, range = { type: 'all' }, currency = '') {
  const exceptions = [];
  for (const order of orders) {
    const issueDate = getOrderDate(order);
    const ageDays = getOrderAgeDays(order);
    const expectedDelivery = getOrderExpectedDelivery(order);
    if (isOrderOverdue(order) && inRange(issueDate, range)) {
      exceptions.push({
        type: 'Overdue Order',
        priority: 'critical',
        supplier: clean(order.supplierName),
        reference: order.orderNumber,
        message: `${order.orderNumber} is overdue.`,
        relevantDate: expectedDelivery || issueDate || '',
      });
    }
    if (ageDays !== null && ageDays >= 61 && isOrderActive(order)) {
      exceptions.push({
        type: 'Very Old Open Order',
        priority: 'medium',
        supplier: clean(order.supplierName),
        reference: order.orderNumber,
        message: `${order.orderNumber} has been open for ${ageDays} days.`,
        relevantDate: issueDate || '',
      });
    }
  }

  for (const order of pendingEvaluations) {
    exceptions.push({
      type: 'Pending Supplier Evaluation',
      priority: 'medium',
      supplier: clean(order.supplierName),
      reference: order.orderNumber,
      message: `${order.orderNumber} has no completed evaluation.`,
      relevantDate: getOrderDate(order),
    });
  }

  for (const action of correctiveActions) {
    if (action.severity === 'critical') {
      exceptions.push({
        type: 'Critical Corrective Action',
        priority: 'critical',
        supplier: clean(action.supplierNameSnapshot),
        reference: action.title,
        message: `${action.title} requires urgent attention.`,
        relevantDate: action.dueDate || action.createdAt || '',
      });
    }
    if (isCorrectiveActionOverdue(action)) {
      exceptions.push({
        type: 'Overdue Corrective Action',
        priority: 'high',
        supplier: clean(action.supplierNameSnapshot),
        reference: action.title,
        message: `${action.title} is overdue.`,
        relevantDate: action.dueDate || '',
      });
    }
  }

  for (const row of commercialCompleteness.filter((item) => item.incomplete)) {
    exceptions.push({
      type: 'Incomplete Commercial Data',
      priority: 'medium',
      supplier: clean(row.order.supplierName),
      reference: row.order.orderNumber,
      message: `${row.order.orderNumber} is missing ${row.missingFields.join(', ')}.`,
      relevantDate: row.order.issuingDate || '',
    });
  }

  for (const item of supplierRisk.filter((row) => row.classification === 'Critical' || row.classification === 'Needs Improvement')) {
    exceptions.push({
      type: `Supplier Performance ${item.classification}`,
      priority: item.classification === 'Critical' ? 'critical' : 'high',
      supplier: item.supplierName,
      reference: item.supplierName,
      message: `${item.supplierName} is classified as ${item.classification}.`,
      relevantDate: '',
    });
  }

  const priorityOrder = PROCUREMENT_EXCEPTION_PRIORITIES;
  return exceptions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}

export function buildSupplierRiskSummary(supplierEvaluations = []) {
  const bySupplier = new Map();
  for (const evaluation of supplierEvaluations) {
    const supplierName = getAnalyticsSupplierName(evaluation, new Map());
    if (!supplierName) continue;
    if (!bySupplier.has(supplierName)) bySupplier.set(supplierName, []);
    bySupplier.get(supplierName).push(evaluation);
  }
  return Array.from(bySupplier.entries()).map(([supplierName, evaluations]) => {
    const aggregate = computeSupplierAggregatePerformance(evaluations);
    const performanceScore = aggregate.performanceScore;
    const classification = performanceScore === null ? 'Unavailable'
      : performanceScore >= 80 ? 'Excellent'
        : performanceScore >= 70 ? 'Good'
          : performanceScore >= 60 ? 'Acceptable'
            : performanceScore >= 50 ? 'Needs Improvement'
              : 'Critical';
    return {
      supplierName,
      performanceScore,
      completedOrders: aggregate.completedCount,
      classification,
    };
  });
}

export function filterByDateRange(rows = [], dateAccessor, range) {
  return rows.filter((row) => inRange(dateAccessor(row), range));
}

export function buildDateRangeBounds(rangeKey) {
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
