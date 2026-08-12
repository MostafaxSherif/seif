import React from 'react';

export function LeadTimeIntelligence({ supplierRows }) {
  if (!supplierRows.length) return <div className="panel empty-state">No lead-time data available.</div>;
  return <div className="panel table-wrap"><table><thead><tr><th>Supplier</th><th>Avg Actual Lead Time</th><th>Avg Variance</th><th>Eligible Orders</th></tr></thead><tbody>{supplierRows.map((row) => <tr key={row.supplierName}><td>{row.supplierName}</td><td>{row.averageActualLeadTime ?? '—'}</td><td>{row.averageVariance ?? '—'}</td><td>{row.eligibleOrders}</td></tr>)}</tbody></table></div>;
}
