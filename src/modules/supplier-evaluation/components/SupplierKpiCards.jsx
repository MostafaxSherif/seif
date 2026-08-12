import React from 'react';
import { formatCommercialValue } from '../../orders/utils/orderCommercialCalculations.js';

export function SupplierKpiCards({ totals, spendByCurrency, incompleteCommercialData }) {
  const spendEntries = Array.from(spendByCurrency.entries());
  return (
    <div className="generation-summary">
      <div><strong>Total Suppliers Evaluated</strong><span>{totals.suppliersEvaluated}</span></div>
      <div><strong>Evaluated Orders</strong><span>{totals.evaluatedOrders}</span></div>
      <div><strong>Pending Evaluations</strong><span>{totals.pendingEvaluations}</span></div>
      <div><strong>Average Supplier Performance</strong><span>{totals.averagePerformance ?? '—'}</span></div>
      <div><strong>Total Spend by Currency</strong><span>{spendEntries.length ? spendEntries.map(([currency, amount]) => formatCommercialValue(amount, currency)).join(' / ') : '—'}</span></div>
      <div><strong>Commercial Data</strong><span>{incompleteCommercialData ? 'Incomplete' : 'Complete'}</span></div>
    </div>
  );
}

