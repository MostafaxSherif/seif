import React from 'react';
import { SimpleBarList } from './SimpleBarList.jsx';

export function SupplierRiskSummary({ rows }) {
  if (!rows.length) return <div className="se-empty-state chart-empty-state"><strong>No supplier data</strong><span>No supplier performance data.</span></div>;
  const counts = rows.reduce((acc, row) => {
    acc[row.classification] = (acc[row.classification] ?? 0) + 1;
    return acc;
  }, {});
  const summaryRows = ['Excellent', 'Good', 'Acceptable', 'Needs Improvement', 'Critical', 'Unavailable'].map((name) => ({ name, amount: counts[name] ?? 0 }));
  return <SimpleBarList rows={summaryRows} />;
}
