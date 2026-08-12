import React from 'react';

export function SupplierConcentration({ rows, topSupplierShare, top3SupplierShare }) {
  if (!rows.length) return <div className="panel empty-state">No concentration data available.</div>;
  return (
    <div className="panel table-wrap">
      <div className="generation-summary">
        <div><strong>Top Supplier Share</strong><span>{topSupplierShare ?? '—'}%</span></div>
        <div><strong>Top 3 Supplier Share</strong><span>{top3SupplierShare ?? '—'}%</span></div>
      </div>
      <table>
        <thead><tr><th>Rank</th><th>Supplier</th><th>Spend</th><th>Spend Share %</th></tr></thead>
        <tbody>
          {rows.map((row) => <tr key={row.supplierName}><td>{row.rank}</td><td>{row.supplierName}</td><td>{row.amount.toLocaleString()}</td><td>{row.sharePercent ?? '—'}%</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
