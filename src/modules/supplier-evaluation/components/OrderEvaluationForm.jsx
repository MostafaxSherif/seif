import React, { useEffect, useMemo, useState } from 'react';
import { OrderLineEvaluationTable } from './OrderLineEvaluationTable.jsx';
import { EvaluationCriteriaSection } from './EvaluationCriteriaSection.jsx';
import { getEvaluationRecommendation } from '../utils/supplierScoring.js';

const emptyEvaluation = {
  orderId: '',
  evaluatedBy: '',
  supplierNameSnapshot: '',
  evaluationStatus: 'pending',
  itemsStatus: 'pending',
  itemsComment: '',
  qualityPercentage: '',
  qualityComment: '',
  deliveryPlaceStatus: 'pending',
  deliveryPlaceComment: '',
  conditionsStatus: 'pending',
  conditionsComment: '',
  packagingStatus: 'pending',
  packagingComment: '',
  documentationStatus: 'pending',
  documentationComment: '',
  expectedInvoiceValue: '',
  actualInvoiceValue: '',
  invoiceComment: '',
  overallComment: '',
  lines: [],
};

function toText(value) {
  return value === null || value === undefined ? '' : String(value);
}

export function OrderEvaluationForm({ order, currentUserId, existingEvaluation, onSave, onCancel, busy }) {
  const [form, setForm] = useState(emptyEvaluation);
  const recommendation = getEvaluationRecommendation(existingEvaluation?.overallScore ?? null);

  const orderLines = useMemo(() => {
    return (order?.lines ?? []).map((line) => ({
      rowKey: line.id,
      orderLineId: line.id,
      lineNumberSnapshot: line.lineNumber,
      materialCodeSnapshot: line.materialCode,
      descriptionSnapshot: line.manufactureDescription || line.supplierDescription,
      unitSnapshot: line.unit,
      orderedQuantity: line.quantity,
      receivedQuantity: '',
      expectedDeliveryDate: line.deliveryDate || '',
      actualDeliveryDate: '',
      comment: '',
    }));
  }, [order]);

  useEffect(() => {
    if (!order) return;
    if (existingEvaluation) {
      setForm({
        ...emptyEvaluation,
        ...existingEvaluation,
        qualityPercentage: toText(existingEvaluation.qualityPercentage),
        expectedInvoiceValue: toText(existingEvaluation.expectedInvoiceValue),
        actualInvoiceValue: toText(existingEvaluation.actualInvoiceValue),
        lines: existingEvaluation.lines?.length
          ? existingEvaluation.lines.map((line) => ({
            ...line,
            rowKey: line.id || line.orderLineId,
            receivedQuantity: toText(line.receivedQuantity),
            expectedDeliveryDate: toText(line.expectedDeliveryDate),
            actualDeliveryDate: toText(line.actualDeliveryDate),
            comment: toText(line.comment),
          }))
          : orderLines,
      });
      return;
    }
    setForm({
      ...emptyEvaluation,
      orderId: order.id,
      evaluatedBy: currentUserId,
      supplierNameSnapshot: order.supplierName,
      lines: orderLines,
    });
  }, [order, currentUserId, existingEvaluation, orderLines]);

  const set = (name, value) => setForm((old) => ({ ...old, [name]: value }));
  const changeLine = (index, field, value) => setForm((old) => ({ ...old, lines: old.lines.map((line, i) => (i === index ? { ...line, [field]: value ?? '' } : line)) }));

  return (
    <form className="panel order-form evaluation-form-shell" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <EvaluationCriteriaSection kicker="Evaluation" title="Order Information">
        <div className="form-grid">
          <label>Order<input value={order?.orderNumber || ''} readOnly /></label>
          <label>Status<select value={form.evaluationStatus} onChange={(e) => set('evaluationStatus', e.target.value)}><option value="pending">Pending</option><option value="evaluated">Evaluated</option><option value="needs_review">Needs Review</option></select></label>
          <label className="span-2">Supplier<input value={form.supplierNameSnapshot} readOnly /></label>
        </div>
      </EvaluationCriteriaSection>
      <EvaluationCriteriaSection kicker="Criteria" title="Order Evaluation">
        <div className="form-grid">
          <label>Items / Specification<select value={form.itemsStatus} onChange={(e) => set('itemsStatus', e.target.value)}><option value="pending">Pending</option><option value="correct">Correct</option><option value="partial_issue">Partial Issue</option><option value="wrong">Wrong</option><option value="na">N/A</option></select></label>
          <label>Quality %<input type="number" min="0" max="100" step="0.01" value={form.qualityPercentage} onChange={(e) => set('qualityPercentage', e.target.value)} /></label>
          <label className="span-2">Items Comment<textarea rows="3" value={form.itemsComment} onChange={(e) => set('itemsComment', e.target.value)} /></label>
          <label>Delivery Place<select value={form.deliveryPlaceStatus} onChange={(e) => set('deliveryPlaceStatus', e.target.value)}><option value="pending">Pending</option><option value="compliant">Compliant</option><option value="not_compliant">Not Compliant</option><option value="na">N/A</option></select></label>
          <label>Conditions<select value={form.conditionsStatus} onChange={(e) => set('conditionsStatus', e.target.value)}><option value="pending">Pending</option><option value="compliant">Compliant</option><option value="partial_issue">Partial Issue</option><option value="not_compliant">Not Compliant</option><option value="na">N/A</option></select></label>
          <label>Packaging<select value={form.packagingStatus} onChange={(e) => set('packagingStatus', e.target.value)}><option value="pending">Pending</option><option value="good">Good</option><option value="minor_damage">Minor Damage</option><option value="major_damage">Major Damage</option><option value="unacceptable">Unacceptable</option><option value="na">N/A</option></select></label>
          <label>Documentation<select value={form.documentationStatus} onChange={(e) => set('documentationStatus', e.target.value)}><option value="pending">Pending</option><option value="complete_correct">Complete & Correct</option><option value="partial">Partial</option><option value="incorrect">Incorrect</option><option value="missing">Missing</option><option value="na">N/A</option></select></label>
          <label>Expected Invoice Value<input type="number" min="0" step="0.0001" value={form.expectedInvoiceValue} onChange={(e) => set('expectedInvoiceValue', e.target.value)} /></label>
          <label>Actual Invoice Value<input type="number" min="0" step="0.0001" value={form.actualInvoiceValue} onChange={(e) => set('actualInvoiceValue', e.target.value)} /></label>
          <label className="span-2">Overall Comment<textarea rows="3" value={form.overallComment} onChange={(e) => set('overallComment', e.target.value)} /></label>
        </div>
        <div className="commercial-summary">
          <div><strong>Recommendation</strong><span>{recommendation}</span></div>
          <div><strong>Review Indicator</strong><span>{existingEvaluation?.reviewIndicators ? 'Flagged' : 'Clear'}</span></div>
        </div>
      </EvaluationCriteriaSection>
      <EvaluationCriteriaSection kicker="Lines" title="Line-Level Quantity & Delivery">
        <div className="order-items-panel">
          <OrderLineEvaluationTable lines={form.lines} onChange={changeLine} />
        </div>
      </EvaluationCriteriaSection>
      <div className="action-row action-row-spaced">
        <button type="button" className="secondary-button table-action-button" onClick={onCancel}>Cancel</button>
        <button className="primary-button table-action-button" disabled={busy}>{busy ? 'Saving…' : 'Save Evaluation'}</button>
      </div>
    </form>
  );
}
