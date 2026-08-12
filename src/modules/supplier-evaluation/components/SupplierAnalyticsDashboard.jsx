import React, { useEffect, useMemo, useState } from 'react';
import { ChartShell } from './ChartShell.jsx';
import { SupplierKpiCards } from './SupplierKpiCards.jsx';
import { SupplierPerformanceRanking } from './SupplierPerformanceRanking.jsx';
import { SupplierSpendRanking } from './SupplierSpendRanking.jsx';
import { SupplierPerformanceTrendChart } from './SupplierPerformanceTrendChart.jsx';
import { SupplierQualityTrendChart } from './SupplierQualityTrendChart.jsx';
import { SupplierDeliveryTrendChart } from './SupplierDeliveryTrendChart.jsx';
import { SupplierPerformanceVsSpend } from './SupplierPerformanceVsSpend.jsx';
import { PendingEvaluationsCard } from './PendingEvaluationsCard.jsx';
import { mapSpendRankingRows } from '../analytics/supplierAnalyticsMapper.js';
import { SupplierQualityRanking } from './SupplierQualityRanking.jsx';
import { SupplierDeliveryRanking } from './SupplierDeliveryRanking.jsx';

function formatDateLabel(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
}

export function SupplierAnalyticsDashboard({ dataset, rangeKey, onRangeChange, onCurrencyChange }) {
  const [selectedSupplier, setSelectedSupplier] = useState(dataset.supplierOptions?.[0] ?? '');
  const [selectedCurrency, setSelectedCurrency] = useState(Array.from(dataset.spendByCurrency.keys())[0] ?? 'EGP');
  useEffect(() => {
    const options = dataset.supplierOptions ?? [];
    if (!options.length) {
      if (selectedSupplier) setSelectedSupplier('');
      return;
    }
    if (!selectedSupplier || !options.includes(selectedSupplier)) setSelectedSupplier(options[0]);
  }, [dataset.supplierOptions, selectedSupplier]);
  useEffect(() => {
    if (!dataset.spendByCurrency.has(selectedCurrency)) setSelectedCurrency(Array.from(dataset.spendByCurrency.keys())[0] ?? 'EGP');
  }, [dataset.spendByCurrency, selectedCurrency]);
  const supplier = useMemo(() => dataset.suppliersEvaluated.find((item) => item.supplierName === selectedSupplier) ?? dataset.suppliersEvaluated[0] ?? null, [dataset.suppliersEvaluated, selectedSupplier]);
  const trendPoints = supplier?.orderChronology ?? [];
  const qualityPoints = trendPoints.filter((point) => point.qualityScore !== null).map((point) => ({ label: formatDateLabel(point.date), value: point.qualityScore }));
  const deliveryPoints = supplier?.deliveryLineTotals?.map((point, index) => ({ label: formatDateLabel(point.date) || String(index + 1), value: point.deliveryStatus === 'on_time' || point.deliveryStatus === 'early' ? 100 : 0 })) ?? [];
  const spendRows = mapSpendRankingRows(dataset.spendBySupplierByCurrency, selectedCurrency);
  const performanceVsSpend = dataset.suppliersEvaluated
    .map((item) => ({
      supplierName: item.supplierName,
      spend: Number((item.totalSpendByCurrency.get(selectedCurrency) ?? 0).toFixed(4)),
      performance: item.performanceScore,
      evaluatedOrders: item.evaluatedOrders,
    }))
    .filter((item) => item.spend > 0 && item.performance !== null && item.performance !== undefined);

  const totals = {
    suppliersEvaluated: dataset.suppliersEvaluated.length,
    evaluatedOrders: dataset.suppliersEvaluated.reduce((sum, item) => sum + item.evaluatedOrders, 0),
    pendingEvaluations: dataset.pendingEvaluations.length,
    averagePerformance: dataset.suppliersEvaluated.length ? (dataset.suppliersEvaluated.reduce((sum, item) => sum + Number(item.performanceScore ?? 0), 0) / dataset.suppliersEvaluated.length).toFixed(1) : null,
  };
  const currencyEntries = Array.from(dataset.spendByCurrency.entries());
  const performanceRanking = useMemo(() => [...dataset.suppliersEvaluated].sort((a, b) => Number(b.performanceScore ?? -1) - Number(a.performanceScore ?? -1) || b.evaluatedOrders - a.evaluatedOrders || a.supplierName.localeCompare(b.supplierName)), [dataset.suppliersEvaluated]);
  const qualityRanking = useMemo(() => [...dataset.suppliersEvaluated].filter((item) => item.qualityScore !== null).sort((a, b) => Number(b.qualityScore ?? -1) - Number(a.qualityScore ?? -1) || b.qualityEligibleEvaluations - a.qualityEligibleEvaluations || a.supplierName.localeCompare(b.supplierName)), [dataset.suppliersEvaluated]);
  const deliveryRanking = useMemo(() => [...dataset.suppliersEvaluated].filter((item) => item.deliveryEligibleLines > 0).sort((a, b) => Number(b.deliveryOnTimeRate ?? -1) - Number(a.deliveryOnTimeRate ?? -1) || b.deliveryEligibleLines - a.deliveryEligibleLines || a.supplierName.localeCompare(b.supplierName)), [dataset.suppliersEvaluated]);

  return (
    <div className="supplier-analytics-dashboard">
      <div className="panel analytics-controls">
        <label>
          Date Range
          <select value={rangeKey} onChange={(e) => onRangeChange?.(e.target.value)}>
            <option value="all">All Time</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
            <option value="year">This Year</option>
          </select>
        </label>
        <label>
          Supplier
          <select value={selectedSupplier} onChange={(e) => setSelectedSupplier(e.target.value)}>
            {(dataset.supplierOptions ?? []).map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Currency
          <select value={selectedCurrency} onChange={(e) => { setSelectedCurrency(e.target.value); onCurrencyChange?.(e.target.value); }}>
            {currencyEntries.map(([currency]) => <option key={currency} value={currency}>{currency}</option>)}
          </select>
        </label>
      </div>
      <SupplierKpiCards totals={totals} spendByCurrency={dataset.spendByCurrency} incompleteCommercialData={dataset.incompleteCommercialData} />
      <div className="analytics-grid">
        <ChartShell title="Supplier Performance Ranking" subtitle="Highest overall score first." empty={!performanceRanking.length && 'No evaluated supplier data.'}>
          <SupplierPerformanceRanking rows={performanceRanking} />
        </ChartShell>
        <ChartShell title="Quality Ranking" subtitle="Only suppliers with quality data are included." empty={!qualityRanking.length && 'No Quality data available.'}>
          <SupplierQualityRanking rows={qualityRanking} />
        </ChartShell>
        <ChartShell title="On-Time Delivery Ranking" subtitle="Based on eligible delivery lines only." empty={!deliveryRanking.length && 'No delivery history available.'}>
          <SupplierDeliveryRanking rows={deliveryRanking} />
        </ChartShell>
        <ChartShell title={`Spend Ranking (${selectedCurrency})`} subtitle="Ranked within a single currency only." empty={!spendRows.length && `No commercial spend data for ${selectedCurrency}.`}>
          <SupplierSpendRanking rows={spendRows} currency={selectedCurrency} />
        </ChartShell>
        <ChartShell title="Performance vs Spend" subtitle={`Currency selected: ${selectedCurrency}`} empty={!performanceVsSpend.length && `No comparison data for ${selectedCurrency}.`}>
          <SupplierPerformanceVsSpend points={performanceVsSpend} currency={selectedCurrency} />
        </ChartShell>
        <ChartShell title="Performance Over Time" subtitle={supplier?.supplierName || 'Select a supplier'} empty={!trendPoints.length && 'No trend data available.'}>
          <SupplierPerformanceTrendChart points={trendPoints.map((point) => ({ label: formatDateLabel(point.date), value: point.overallScore ?? 0 }))} />
        </ChartShell>
        <ChartShell title="Quality Trend" subtitle={supplier?.supplierName || 'Select a supplier'} empty={!qualityPoints.length && 'No Quality data available.'}>
          <SupplierQualityTrendChart points={qualityPoints} />
        </ChartShell>
        <ChartShell title="Delivery Trend" subtitle={supplier?.supplierName || 'Select a supplier'} empty={!deliveryPoints.length && 'No delivery history available.'}>
          <SupplierDeliveryTrendChart points={deliveryPoints} />
        </ChartShell>
        <ChartShell title="Pending Evaluations" subtitle="Orders without a completed evaluation." empty={!dataset.pendingEvaluations.length && 'No pending evaluations.'}>
          <PendingEvaluationsCard rows={dataset.pendingEvaluations} />
        </ChartShell>
      </div>
    </div>
  );
}
