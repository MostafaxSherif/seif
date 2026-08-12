import React from 'react';
import { SimpleBarList } from './SimpleBarList.jsx';

export function SpendBySupplier({ rows, currency }) {
  if (!rows.length) return <div className="se-empty-state chart-empty-state"><strong>No spend data</strong><span>No spend data for {currency}.</span></div>;
  return <SimpleBarList rows={rows.map((row) => ({ name: row.supplierName, amount: row.amount }))} />;
}
