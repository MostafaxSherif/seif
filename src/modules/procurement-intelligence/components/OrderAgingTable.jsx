import React from 'react';

export function OrderAgingTable({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No open orders.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead>
          <tr>
            <th>Order Number</th>
            <th>Supplier</th>
            <th>Issuing Date</th>
            <th>Age Days</th>
            <th>Status</th>
            <th>Expected Delivery</th>
            <th>Commercial Value</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{row.orderNumber}</td>
              <td>{row.supplierName || '—'}</td>
              <td>{row.issuingDate || '—'}</td>
              <td>{row.ageDays ?? '—'}</td>
              <td>{row.statusGroup}</td>
              <td>{row.expectedDelivery || '—'}</td>
              <td>{row.commercialValueByCurrency.length ? row.commercialValueByCurrency.map((item) => `${item.currency} ${item.amount.toLocaleString()}`).join(' | ') : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
