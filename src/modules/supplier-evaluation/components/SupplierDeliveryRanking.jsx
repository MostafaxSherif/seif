import React from 'react';

export function SupplierDeliveryRanking({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No delivery history available.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Supplier</th><th>Eligible Delivery Lines</th><th>On-Time / Early</th><th>Late</th><th>On-Time Rate %</th></tr></thead>
        <tbody>{rows.map((row) => <tr key={row.supplierName}><td>{row.supplierName}</td><td>{row.deliveryEligibleLines}</td><td>{row.deliveryOnTimeLines}</td><td>{row.deliveryLateLines}</td><td>{row.deliveryOnTimeRate ?? '—'}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

