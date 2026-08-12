import React from 'react';

export function MaterialPriceIntelligence({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No material price history available.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Material</th><th>Currency</th><th>Latest</th><th>Previous</th><th>Change</th></tr></thead>
        <tbody>
          {rows.map((row) => <tr key={row.key}><td>{row.materialCode}</td><td>{row.currency}</td><td>{row.latestPrice ?? '—'}</td><td>{row.previousPrice ?? '—'}</td><td>{row.percentChange ?? '—'}{row.percentChange !== null ? '%' : ''}</td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
