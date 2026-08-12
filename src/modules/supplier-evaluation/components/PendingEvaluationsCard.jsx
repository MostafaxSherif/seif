import React from 'react';

export function PendingEvaluationsCard({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No pending evaluations.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Order #</th><th>Supplier</th><th>Issuing Date</th><th>Status</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.id}><td>{row.orderNumber}</td><td>{row.supplierName}</td><td>{row.issuingDate || '—'}</td><td>Pending Evaluation</td></tr>)}</tbody>
      </table>
    </div>
  );
}

