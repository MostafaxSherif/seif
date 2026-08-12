import React from 'react';
import { CorrectiveActionStatusBadge } from './CorrectiveActionStatusBadge.jsx';
import { isCorrectiveActionOverdue } from '../utils/correctiveActionCalculations.js';

const SEVERITY_TONES = {
  low: 'success',
  medium: 'accent',
  high: 'warning',
  critical: 'danger',
};

function getOwnerLabel(action) {
  return action.assignedToName || action.assignedToEmail || 'Unknown User';
}

export function CorrectiveActionList({ actions, loading, error, onSelectAction }) {
  if (loading) {
    return (
      <div className="se-loading-state panel" role="status" aria-live="polite">
        <strong>Loading corrective actions</strong>
        <span>Fetching follow-up records…</span>
      </div>
    );
  }
  if (error) return <div className="error-banner">{error}</div>;
  if (!actions.length) {
    return (
      <div className="se-empty-state panel">
        <strong>No corrective actions found</strong>
        <span>Adjust filters or create a new action from supplier evaluation.</span>
      </div>
    );
  }

  return (
    <div className="se-table-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Follow-Up</p>
          <h2>Corrective Action Register</h2>
        </div>
        <span className="record-count">{actions.length} records</span>
      </div>
      <div className="table-wrap">
        <table className="premium-table corrective-actions-table">
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Title</th>
              <th>Category</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Due Date</th>
              <th>Order</th>
              <th>Updated</th>
            </tr>
          </thead>
          <tbody>
            {actions.map((action) => {
              const overdue = isCorrectiveActionOverdue(action);
              return (
                <tr key={action.id} data-overdue={overdue ? 'true' : undefined} className={overdue ? 'muted-row' : ''}>
                  <td>
                    <button className="text-button primary-cell" type="button" onClick={() => onSelectAction(action.id)}>
                      {action.supplierNameSnapshot}
                    </button>
                  </td>
                  <td>
                    <div className="table-title-cell">
                      <div className="primary-cell">{action.title}</div>
                      <div className="muted-cell">{action.description || '—'}</div>
                    </div>
                  </td>
                  <td className="muted-cell">{action.issueCategory}</td>
                  <td>
                    <span className="status-pill" data-tone={SEVERITY_TONES[String(action.severity ?? '').toLowerCase()] || 'accent'}>
                      {action.severity}
                    </span>
                  </td>
                  <td><CorrectiveActionStatusBadge status={action.status} /></td>
                  <td className="muted-cell">{getOwnerLabel(action)}</td>
                  <td className={overdue ? 'primary-cell' : 'muted-cell'}>{action.dueDate || '—'}</td>
                  <td className="muted-cell">{action.orderNumber || '—'}</td>
                  <td className="muted-cell">{action.updatedAt ? new Date(action.updatedAt).toLocaleDateString() : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
