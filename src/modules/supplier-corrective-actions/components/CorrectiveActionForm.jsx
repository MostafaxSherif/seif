import React, { useEffect, useMemo, useState } from 'react';
import { correctiveActionIssueCategories, correctiveActionSeverities, correctiveActionStatuses } from '../constants/correctiveActionOptions.js';

const emptyAction = {
  supplierNameSnapshot: '',
  orderId: '',
  evaluationId: '',
  title: '',
  issueCategory: 'other',
  description: '',
  severity: 'medium',
  assignedTo: '',
  dueDate: '',
  status: 'open',
  resolutionNotes: '',
  closedAt: '',
  createdBy: '',
};

export function CorrectiveActionForm({ action, currentUserId, supplierOptions = [], profileOptions = [], orderOptions = [], evaluationOptions = [], onSave, onCancel, busy }) {
  const [form, setForm] = useState(emptyAction);

  useEffect(() => {
    setForm({
      ...emptyAction,
      ...action,
      supplierNameSnapshot: action?.supplierNameSnapshot ?? '',
      orderId: action?.orderId ?? '',
      evaluationId: action?.evaluationId ?? '',
      title: action?.title ?? '',
      description: action?.description ?? '',
      assignedTo: action?.assignedTo ?? '',
      dueDate: action?.dueDate ?? '',
      resolutionNotes: action?.resolutionNotes ?? '',
      closedAt: action?.closedAt ?? '',
      createdBy: action?.createdBy ?? currentUserId ?? '',
    });
  }, [action, currentUserId]);

  const filteredEvaluationOptions = useMemo(() => {
    if (!form.orderId) return evaluationOptions;
    return evaluationOptions.filter((item) => String(item.orderId ?? '') === String(form.orderId));
  }, [evaluationOptions, form.orderId]);

  const supplierSelectOptions = useMemo(() => {
    const seen = new Map();
    const current = String(form.supplierNameSnapshot ?? '').trim();
    if (current) seen.set(current.toLowerCase(), current);
    supplierOptions.forEach((item) => {
      const label = String(item ?? '').trim();
      if (!label) return;
      const key = label.toLowerCase();
      if (!seen.has(key)) seen.set(key, label);
    });
    return [...seen.values()].sort((a, b) => a.localeCompare(b));
  }, [form.supplierNameSnapshot, supplierOptions]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  useEffect(() => {
    if (form.status === 'closed' && !form.closedAt) {
      setForm((prev) => ({ ...prev, closedAt: new Date().toISOString() }));
    }
    if (form.status !== 'closed' && form.closedAt) {
      setForm((prev) => ({ ...prev, closedAt: '' }));
    }
  }, [form.status]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <form className="panel corrective-action-form order-form evaluation-form-shell" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <div className="section-heading">
        <div>
          <p className="section-kicker">Corrective Action</p>
          <h2>{action?.id ? 'Edit Action' : 'New Action'}</h2>
          <p className="generation-note">Create a structured follow-up record tied to supplier evaluation history.</p>
        </div>
      </div>
      <div className="form-grid corrective-action-form-grid">
        <label className="span-2">
          Supplier
          <select value={form.supplierNameSnapshot} onChange={(e) => set('supplierNameSnapshot', e.target.value)}>
            <option value="">Select supplier</option>
            {supplierSelectOptions.map((item) => <option key={item.toLowerCase()} value={item}>{item}</option>)}
          </select>
        </label>
        <label>
          Related Order
          <select value={form.orderId} onChange={(e) => set('orderId', e.target.value)}>
            <option value="">None</option>
            {orderOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Related Evaluation
          <select value={form.evaluationId} onChange={(e) => set('evaluationId', e.target.value)}>
            <option value="">None</option>
            {filteredEvaluationOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Issue Category
          <select value={form.issueCategory} onChange={(e) => set('issueCategory', e.target.value)}>
            {correctiveActionIssueCategories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Severity
          <select value={form.severity} onChange={(e) => set('severity', e.target.value)}>
            {correctiveActionSeverities.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Status
          <select value={form.status} onChange={(e) => set('status', e.target.value)}>
            {correctiveActionStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
        <label className="span-2">
          Title
          <input value={form.title} onChange={(e) => set('title', e.target.value)} />
        </label>
        <label className="span-2">
          Description
          <textarea rows="4" value={form.description} onChange={(e) => set('description', e.target.value)} />
        </label>
        <label>
          Assigned Owner
          <select value={form.assignedTo} onChange={(e) => set('assignedTo', e.target.value)}>
            <option value="">None</option>
            {profileOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </label>
        <label>
          Due Date
          <input type="date" value={form.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
        </label>
        <label className="span-2">
          Resolution Notes
          <textarea rows="4" value={form.resolutionNotes} onChange={(e) => set('resolutionNotes', e.target.value)} />
        </label>
      </div>
      <div className="action-row action-row-spaced">
        <button type="button" className="secondary-button table-action-button" onClick={onCancel}>Cancel</button>
        <button className="primary-button table-action-button" disabled={busy}>{busy ? 'Saving…' : 'Save Action'}</button>
      </div>
    </form>
  );
}
