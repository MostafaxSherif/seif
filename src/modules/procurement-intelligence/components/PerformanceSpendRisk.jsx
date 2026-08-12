import React from 'react';

export function PerformanceSpendRisk({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No performance vs spend risk data available.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Supplier</th><th>Spend</th><th>Performance</th><th>Quadrant</th></tr></thead>
        <tbody>
          {rows.map((row) => <tr key={row.supplierName}><td>{row.supplierName}</td><td>{row.spend.toLocaleString()}</td><td>{row.performanceScore ?? '—'}</td><td>{row.quadrant}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
