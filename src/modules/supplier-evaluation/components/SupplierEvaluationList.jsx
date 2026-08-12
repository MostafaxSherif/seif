import React, { useMemo } from 'react';
import { EvaluationStatusBadge } from './EvaluationStatusBadge.jsx';
import { ScoreDisplay } from './ScoreDisplay.jsx';

export function SupplierEvaluationList({ suppliers, loading, error, onOpenSupplier }) {
  const summary = useMemo(() => ({
    total: suppliers.length,
    pending: suppliers.reduce((sum, item) => sum + Number(item.pendingEvaluations ?? 0), 0),
    needsReview: suppliers.reduce((sum, item) => sum + Number(item.needsReview ?? 0), 0),
  }), [suppliers]);

  if (loading) {
    return (
      <div className="se-loading-state panel" role="status" aria-live="polite">
        <strong>Loading supplier evaluations</strong>
        <span>Fetching performance records…</span>
      </div>
    );
  }
  if (error) return <div className="error-banner">{error}</div>;
  if (!suppliers.length) {
    return (
      <div className="se-empty-state panel">
        <strong>No suppliers found</strong>
        <span>Adjust search or status filters to view supplier evaluation records.</span>
      </div>
    );
  }

  return (
    <div className="se-table-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Directory</p>
          <h2>Supplier Evaluation List</h2>
        </div>
        <span className="record-count">{summary.total} suppliers · {summary.pending} pending · {summary.needsReview} need review</span>
      </div>
      <div className="table-wrap">
        <table className="premium-table">
          <thead>
            <tr>
              <th>Supplier</th>
              <th>Code</th>
              <th>Orders</th>
              <th>Pending</th>
              <th>Evaluated</th>
              <th>Review</th>
              <th>Score</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.map((supplier) => (
              <tr key={supplier.id}>
                <td>
                  <button className="text-button primary-cell" type="button" onClick={() => onOpenSupplier(supplier.companyName)}>
                    {supplier.companyName}
                  </button>
                </td>
                <td className="muted-cell">{supplier.supplierCode || '—'}</td>
                <td>{supplier.totalOrders}</td>
                <td>{supplier.pendingEvaluations}</td>
                <td>{supplier.evaluatedOrders}</td>
                <td>{supplier.needsReview}</td>
                <td><ScoreDisplay score={supplier.performanceScore} /></td>
                <td>
                  <EvaluationStatusBadge status={supplier.needsReview ? 'needs_review' : supplier.pendingEvaluations ? 'pending' : 'evaluated'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
