import React from 'react';

export function SpendByMaterial({ rows, currency }) {
  if (!rows.length) return <div className="panel empty-state">No spend data for {currency} by material.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Material Code</th>
            <th>Description</th>
            <th>Unit</th>
            <th>Quantity</th>
            <th>Currency</th>
            <th>Spend</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.materialCode}-${row.unit}-${row.currency}`}>
              <td>{row.materialCode}</td>
              <td>{row.manufactureDescription}</td>
              <td>{row.unit}</td>
              <td>{row.quantity ? row.quantity.toLocaleString() : '—'}</td>
              <td>{row.currency}</td>
              <td>{row.amount.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
