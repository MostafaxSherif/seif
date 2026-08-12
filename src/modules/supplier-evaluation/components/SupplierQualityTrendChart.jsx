import React from 'react';
import { SupplierPerformanceTrendChart } from './SupplierPerformanceTrendChart.jsx';

export function SupplierQualityTrendChart({ points }) {
  return <SupplierPerformanceTrendChart points={points} color="#3a6fd6" label="Quality trend chart" />;
}
