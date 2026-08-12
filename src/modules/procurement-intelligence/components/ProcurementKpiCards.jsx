import React from 'react';

export function ProcurementKpiCards({ counts, spendByCurrency, commercialCompletionPercent }) {
  const spendEntries = Array.from(spendByCurrency.entries());
  return (
    <div className="generation-summary procurement-kpis">
      <div><strong>Total Orders</strong><span>{counts.totalOrders}</span></div>
      <div><strong>Open Orders</strong><span>{counts.openOrders}</span></div>
      <div><strong>Overdue Orders</strong><span>{counts.overdueOrders}</span></div>
      <div><strong>Pending Evaluations</strong><span>{counts.pendingEvaluations}</span></div>
      <div><strong>Open Corrective Actions</strong><span>{counts.openCorrectiveActions}</span></div>
      <div><strong>Critical Corrective Actions</strong><span>{counts.criticalCorrectiveActions}</span></div>
      <div><strong>Commercially Complete Orders %</strong><span>{commercialCompletionPercent ?? '—'}</span></div>
      <div><strong>Total Spend by Currency</strong><span>{spendEntries.length ? spendEntries.map(([currency, amount]) => `${currency} ${amount.toLocaleString()}`).join(' | ') : '—'}</span></div>
    </div>
  );
}
