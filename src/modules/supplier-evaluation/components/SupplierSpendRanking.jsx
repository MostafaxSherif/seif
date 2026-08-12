import React from 'react';

export function SupplierSpendRanking({ rows, currency }) {
  if (!rows.length) return <div className="panel empty-state">No commercial spend data for {currency}.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Rank</th><th>Supplier</th><th>Spend</th></tr></thead>
        <tbody>{rows.map((row, index) => <tr key={row.supplierName}><td>{index + 1}</td><td>{row.supplierName}</td><td>{row.amount.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 4 })} {currency}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

