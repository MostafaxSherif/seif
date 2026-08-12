import React from 'react';

export function SupplierQualityRanking({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No Quality data available.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Supplier</th><th>Average Quality %</th><th>Eligible Evaluations</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.supplierName}><td>{row.supplierName}</td><td>{row.qualityScore ?? '—'}</td><td>{row.qualityEligibleEvaluations}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

