import React from 'react';
import { SimpleBarList } from './SimpleBarList.jsx';

export function OrderStatusBreakdown({ counts, agingDistribution }) {
  const rows = [
    { name: 'Open / Active', amount: counts.openOrders },
    { name: 'Overdue', amount: counts.overdueOrders },
    { name: '0-7 days', amount: agingDistribution['0-7 days'] },
    { name: '8-14 days', amount: agingDistribution['8-14 days'] },
    { name: '15-30 days', amount: agingDistribution['15-30 days'] },
    { name: '31-60 days', amount: agingDistribution['31-60 days'] },
    { name: '61+ days', amount: agingDistribution['61+ days'] },
  ];
  return <SimpleBarList rows={rows} valueKey="amount" labelKey="name" />;
}
