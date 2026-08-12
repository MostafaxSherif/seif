import React from 'react';

export function CorrectiveActionSummary({ summary }) {
  return (
    <div className="kpi-grid se-kpi-strip-5">
      <div className="kpi-card"><strong>Open Actions</strong><span>{summary.open}</span></div>
      <div className="kpi-card"><strong>In Progress</strong><span>{summary.inProgress}</span></div>
      <div className="kpi-card"><strong>Waiting Supplier</strong><span>{summary.waitingSupplier}</span></div>
      <div className="kpi-card"><strong>Overdue</strong><span>{summary.overdue}</span></div>
      <div className="kpi-card"><strong>Critical</strong><span>{summary.critical}</span></div>
    </div>
  );
}
