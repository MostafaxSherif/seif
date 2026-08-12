import React from 'react';

export function SupplierPriceComparison({ rows, materialCode, currency }) {
  if (!rows.length) return <div className="panel empty-state">No supplier price comparison for {materialCode || 'the selected material'} in {currency}.</div>;
  return <div className="panel table-wrap"><table><thead><tr><th>Supplier</th><th>Latest Price</th><th>Last Purchase Date</th><th>Order Number</th></tr></thead><tbody>{rows.map((row) => <tr key={row.supplierName}><td>{row.supplierName}</td><td>{row.latestPrice}</td><td>{row.lastPurchaseDate || '—'}</td><td>{row.orderNumber || '—'}</td></tr>)}</tbody></table></div>;
}
