import React from 'react';
import { CorrectiveActionStatusBadge } from './CorrectiveActionStatusBadge.jsx';
import { isCorrectiveActionOverdue } from '../utils/correctiveActionCalculations.js';

export function CorrectiveActionDetails({ action, onEdit, onDelete }) {
  if (!action) {
    return (
      <div className="panel se-empty-state corrective-action-details-panel">
        <strong>Select a corrective action</strong>
        <span>Choose a row from the register to view details.</span>
      </div>
    );
  }

  const ownerLabel = action.assignedToName || action.assignedToEmail || 'Unknown User';
  const overdue = isCorrectiveActionOverdue(action);

  return (
    <div className="panel corrective-action-details corrective-action-details-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Corrective Action</p>
          <h2>{action.title}</h2>
          <p className="generation-note">{action.supplierNameSnapshot}{overdue ? ' · Overdue' : ''}</p>
        </div>
        <div className="row-actions">
          <button type="button" className="table-action-button secondary-button" onClick={onEdit}>Edit</button>
          <button type="button" className="table-action-button danger-button" onClick={onDelete}>Delete</button>
        </div>
      </div>
      <div className="details-grid corrective-action-details-grid">
        <div><strong>Supplier</strong><span>{action.supplierNameSnapshot}</span></div>
        <div><strong>Related Order</strong><span>{action.orderNumber || '—'}</span></div>
        <div><strong>Related Evaluation</strong><span className="muted-cell">{action.evaluationId || '—'}</span></div>
        <div><strong>Issue</strong><span>{action.issueCategory}</span></div>
        <div><strong>Severity</strong><span>{action.severity}</span></div>
        <div><strong>Status</strong><span><CorrectiveActionStatusBadge status={action.status} /></span></div>
        <div><strong>Owner</strong><span>{ownerLabel}</span></div>
        <div><strong>Due Date</strong><span>{action.dueDate || '—'}</span></div>
        <div className="span-2"><strong>Description</strong><span>{action.description || '—'}</span></div>
        <div className="span-2"><strong>Resolution</strong><span>{action.resolutionNotes || '—'}</span></div>
        <div><strong>Created By</strong><span className="muted-cell">{action.createdByName || '—'}</span></div>
        <div><strong>Closed Date</strong><span className="muted-cell">{action.closedAt ? new Date(action.closedAt).toLocaleString() : '—'}</span></div>
        <div><strong>Created</strong><span className="muted-cell">{action.createdAt ? new Date(action.createdAt).toLocaleString() : '—'}</span></div>
        <div><strong>Updated</strong><span className="muted-cell">{action.updatedAt ? new Date(action.updatedAt).toLocaleString() : '—'}</span></div>
      </div>
    </div>
  );
}
