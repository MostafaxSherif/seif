import { evaluationStatusLabel } from '../utils/evaluationCalculations.js';
import { computeSupplierAggregatePerformance, getEvaluationRecommendation } from '../utils/supplierScoring.js';

function clean(value) {
  return String(value ?? '').trim();
}

export function fromEvaluationRow(row) {
  return {
    id: row.id,
    orderId: row.order_id,
    evaluatedBy: row.evaluated_by,
    supplierNameSnapshot: row.supplier_name_snapshot ?? '',
    evaluationStatus: row.evaluation_status ?? 'pending',
    evaluationStatusLabel: evaluationStatusLabel(row.evaluation_status),
    itemsStatus: row.items_status ?? 'pending',
    itemsComment: row.items_comment ?? '',
    qualityPercentage: row.quality_percentage ?? null,
    qualityComment: row.quality_comment ?? '',
    deliveryPlaceStatus: row.delivery_place_status ?? 'pending',
    deliveryPlaceComment: row.delivery_place_comment ?? '',
    conditionsStatus: row.conditions_status ?? 'pending',
    conditionsComment: row.conditions_comment ?? '',
    packagingStatus: row.packaging_status ?? 'pending',
    packagingComment: row.packaging_comment ?? '',
    documentationStatus: row.documentation_status ?? 'pending',
    documentationComment: row.documentation_comment ?? '',
    expectedInvoiceValue: row.expected_invoice_value ?? null,
    actualInvoiceValue: row.actual_invoice_value ?? null,
    invoiceVariance: row.invoice_variance ?? null,
    invoiceVariancePercentage: row.invoice_variance_percentage ?? null,
    invoiceStatus: row.invoice_status ?? 'pending',
    invoiceComment: row.invoice_comment ?? '',
    overallComment: row.overall_comment ?? '',
    overallScore: row.overall_score ?? null,
    performanceRecommendation: getEvaluationRecommendation(row.overall_score ?? null),
    reviewIndicators: Boolean(row.quality_percentage !== null && row.quality_percentage < 70) || Boolean(row.overall_score !== null && row.overall_score < 60),
    needsReview: Boolean(row.needs_review),
    evaluatedAt: row.evaluated_at ?? null,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
    lines: (row.supplier_order_evaluation_lines ?? row.lines ?? []).map(fromEvaluationLineRow),
  };
}

export function fromEvaluationLineRow(row) {
  return {
    id: row.id,
    evaluationId: row.evaluation_id,
    orderLineId: row.order_line_id,
    lineNumberSnapshot: Number(row.line_number_snapshot ?? 0),
    materialCodeSnapshot: row.material_code_snapshot ?? '',
    descriptionSnapshot: row.description_snapshot ?? '',
    unitSnapshot: row.unit_snapshot ?? '',
    orderedQuantity: row.ordered_quantity ?? null,
    receivedQuantity: row.received_quantity ?? null,
    quantityVariance: row.quantity_variance ?? null,
    quantityVariancePercentage: row.quantity_variance_percentage ?? null,
    quantityStatus: row.quantity_status ?? 'pending',
    expectedDeliveryDate: row.expected_delivery_date ?? '',
    actualDeliveryDate: row.actual_delivery_date ?? '',
    deliveryDaysVariance: row.delivery_days_variance ?? null,
    deliveryStatus: row.delivery_status ?? 'pending',
    comment: row.comment ?? '',
  };
}

export function toEvaluationWriteDb(evaluation) {
  return {
    order_id: evaluation.orderId,
    evaluated_by: evaluation.evaluatedBy,
    supplier_name_snapshot: evaluation.supplierNameSnapshot,
    evaluation_status: evaluation.evaluationStatus,
    items_status: evaluation.itemsStatus,
    items_comment: evaluation.itemsComment,
    quality_percentage: evaluation.qualityPercentage === '' ? null : evaluation.qualityPercentage,
    quality_comment: evaluation.qualityComment,
    delivery_place_status: evaluation.deliveryPlaceStatus,
    delivery_place_comment: evaluation.deliveryPlaceComment,
    conditions_status: evaluation.conditionsStatus,
    conditions_comment: evaluation.conditionsComment,
    packaging_status: evaluation.packagingStatus,
    packaging_comment: evaluation.packagingComment,
    documentation_status: evaluation.documentationStatus,
    documentation_comment: evaluation.documentationComment,
    expected_invoice_value: evaluation.expectedInvoiceValue === '' ? null : evaluation.expectedInvoiceValue,
    actual_invoice_value: evaluation.actualInvoiceValue === '' ? null : evaluation.actualInvoiceValue,
    invoice_comment: evaluation.invoiceComment,
    overall_comment: evaluation.overallComment,
    overall_score: evaluation.overallScore ?? null,
    evaluated_at: evaluation.evaluatedAt || new Date().toISOString(),
  };
}

export function toEvaluationLineWriteDb(evaluationId, line) {
  return {
    evaluation_id: evaluationId,
    order_line_id: line.orderLineId || null,
    line_number_snapshot: line.lineNumberSnapshot,
    material_code_snapshot: line.materialCodeSnapshot,
    description_snapshot: line.descriptionSnapshot,
    unit_snapshot: line.unitSnapshot,
    ordered_quantity: line.orderedQuantity,
    received_quantity: line.receivedQuantity === '' ? null : line.receivedQuantity,
    expected_delivery_date: line.expectedDeliveryDate || null,
    actual_delivery_date: line.actualDeliveryDate || null,
    comment: line.comment || '',
  };
}

export function fromSupplierSummaryRow(row, orders = [], evaluations = []) {
  const supplierName = row.company_name ?? row.supplier_name ?? '';
  const supplierOrders = orders.filter((order) => clean(order.supplierName) === clean(supplierName));
  const supplierEvaluations = evaluations.filter((item) => clean(item.supplierNameSnapshot) === clean(supplierName));
  const evaluatedOrderIds = new Set(supplierEvaluations.map((item) => item.orderId));
  const pendingOrders = supplierOrders.filter((order) => !evaluatedOrderIds.has(order.id));
  const aggregate = computeSupplierAggregatePerformance(supplierEvaluations);

  return {
    id: row.id,
    supplierCode: row.supplier_code ?? '',
    companyName: row.company_name ?? '',
    totalOrders: supplierOrders.length,
    pendingEvaluations: pendingOrders.length,
    evaluatedOrders: supplierEvaluations.filter((item) => item.evaluationStatus === 'evaluated').length,
    needsReview: supplierEvaluations.filter((item) => item.evaluationStatus === 'needs_review').length,
    performanceScore: aggregate.performanceScore,
    completedCount: aggregate.completedCount,
  };
}
