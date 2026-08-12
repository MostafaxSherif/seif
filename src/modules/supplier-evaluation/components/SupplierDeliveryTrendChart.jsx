import React from 'react';
import { SupplierPerformanceTrendChart } from './SupplierPerformanceTrendChart.jsx';

export function SupplierDeliveryTrendChart({ points }) {
  return <SupplierPerformanceTrendChart points={points} color="#1f8f5f" label="Delivery trend chart" />;
}
