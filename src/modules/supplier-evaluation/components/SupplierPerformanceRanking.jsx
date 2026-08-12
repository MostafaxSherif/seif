import React from 'react';

export function SupplierPerformanceRanking({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No evaluated supplier data.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Rank</th><th>Supplier</th><th>Overall Score</th><th>Evaluated Orders</th><th>Classification</th></tr></thead>
        <tbody>{rows.map((row, index) => <tr key={row.supplierName}><td>{index + 1}</td><td>{row.supplierName}</td><td>{row.performanceScore ?? '—'}</td><td>{row.evaluatedOrders}</td><td>{row.recommendation}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

