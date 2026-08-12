import React from 'react';

export function ProcurementExposure({ exposure }) {
  if (!exposure) return <div className="panel empty-state">No procurement exposure data available.</div>;
  return <div className="panel generation-summary"><div><strong>Known Spend</strong><span>{Array.from(exposure.knownSpendByCurrency.entries()).map(([currency, amount]) => `${currency} ${amount.toLocaleString()}`).join(' | ') || '—'}</span></div><div><strong>Commercially Incomplete Lines</strong><span>{exposure.commerciallyIncompleteLines}</span></div><div><strong>Orders Missing Unit Price</strong><span>{exposure.ordersMissingUnitPrice}</span></div><div><strong>Orders Missing Currency</strong><span>{exposure.ordersMissingCurrency}</span></div><div><strong>Orders Missing Evaluation</strong><span>{exposure.ordersMissingEvaluation}</span></div><div><strong>Orders with Unresolved Corrective Actions</strong><span>{exposure.ordersWithUnresolvedCorrectiveActions}</span></div></div>;
}
