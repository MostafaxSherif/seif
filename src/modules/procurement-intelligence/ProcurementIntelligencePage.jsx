import React, { useEffect, useMemo, useState } from 'react';
import { procurementIntelligenceService } from './services/procurementIntelligenceService.js';
import { ProcurementFilters } from './components/ProcurementFilters.jsx';
import { ProcurementKpiCards } from './components/ProcurementKpiCards.jsx';
import { ProcurementExceptionsPanel } from './components/ProcurementExceptionsPanel.jsx';
import { OrderStatusBreakdown } from './components/OrderStatusBreakdown.jsx';
import { OrderAgingTable } from './components/OrderAgingTable.jsx';
import { SpendBySupplier } from './components/SpendBySupplier.jsx';
import { SpendByMaterial } from './components/SpendByMaterial.jsx';
import { SpendByCategory } from './components/SpendByCategory.jsx';
import { CommercialCompleteness } from './components/CommercialCompleteness.jsx';
import { SupplierRiskSummary } from './components/SupplierRiskSummary.jsx';
import { SupplierConcentration } from './components/SupplierConcentration.jsx';
import { PerformanceSpendRisk } from './components/PerformanceSpendRisk.jsx';
import { MaterialPriceIntelligence } from './components/MaterialPriceIntelligence.jsx';
import { SupplierPriceComparison } from './components/SupplierPriceComparison.jsx';
import { LeadTimeIntelligence } from './components/LeadTimeIntelligence.jsx';
import { RepeatedSupplierIssues } from './components/RepeatedSupplierIssues.jsx';
import { ProcurementExposure } from './components/ProcurementExposure.jsx';
import { ProcurementAttentionQueue } from './components/ProcurementAttentionQueue.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

export function ProcurementIntelligencePage() {
  const [rangeKey, setRangeKey] = useState('all');
  const [currency, setCurrency] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [dataset, setDataset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refresh(nextRangeKey = rangeKey, nextCurrency = currency, nextSupplierName = supplierName) {
    setLoading(true);
    setError('');
    try {
      setDataset(await procurementIntelligenceService.loadDashboard({ rangeKey: nextRangeKey, currency: nextCurrency, supplierName: nextSupplierName }));
    } catch (err) {
      setError(err.message || 'Failed to load procurement intelligence.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [rangeKey, currency, supplierName]); // eslint-disable-line react-hooks/exhaustive-deps

  const filteredSpendSupplierRows = useMemo(() => (dataset?.spendBySupplierRows ?? []).map((row) => ({ supplierName: row.supplierName, amount: row.amount })), [dataset]);
  const materialRows = useMemo(() => Array.from(dataset?.spendByMaterial?.values?.() ?? []).filter((item) => item.currency === (currency || dataset?.selectedCurrency)), [dataset, currency]);
  const categoryRows = useMemo(() => Array.from(dataset?.spendByCategory?.values?.() ?? []).filter((item) => item.currency === (currency || dataset?.selectedCurrency)), [dataset, currency]);
  const selectedCurrency = currency || dataset?.selectedCurrency || 'EGP';
  const materialCodes = useMemo(() => [...new Set((dataset?.materialPriceChanges ?? []).map((row) => row.materialCode).filter(Boolean))], [dataset]);
  const selectedMaterial = useMemo(() => materialCodes[0] ?? '', [materialCodes]);
  const supplierPriceComparisonRows = useMemo(() => {
    if (!selectedMaterial) return [];
    const history = dataset?.materialPriceHistory?.get(`${selectedMaterial}::${selectedCurrency}`) ?? [];
    const bySupplier = new Map();
    history.forEach((row) => bySupplier.set(row.supplierName, row));
    return Array.from(bySupplier.values()).sort((a, b) => Number(a.unitPrice ?? Infinity) - Number(b.unitPrice ?? Infinity));
  }, [dataset, selectedMaterial, selectedCurrency]);

  if (loading && !dataset) return <div className="panel se-loading-state">Loading procurement intelligence…</div>;
  if (error) return <div className="error-banner">{error}</div>;
  if (!dataset) return <div className="panel se-empty-state"><strong>No data</strong><span>No procurement intelligence data available.</span></div>;

  return (
    <section className="procurement-intelligence-page">
      <PageHeader
        eyebrow="Operations Intelligence"
        title="Procurement Intelligence"
        description="Read-only procurement-wide exceptions, spend, aging, risk, and commercial completeness from live data."
      />
      <div className="procurement-workspace">
        <ProcurementFilters
          rangeKey={rangeKey}
          currency={currency}
          supplierName={supplierName}
          supplierOptions={dataset.supplierOptions}
          onRangeChange={setRangeKey}
          onCurrencyChange={setCurrency}
          onSupplierChange={setSupplierName}
        />
        <ProcurementKpiCards counts={dataset.counts} spendByCurrency={dataset.spendByCurrency} commercialCompletionPercent={dataset.commercialCompleteness.completionPercent} />
        <div className="procurement-workflow-grid">
          <div className="panel procurement-wide-panel"><h2>Procurement Attention Queue</h2><ProcurementAttentionQueue rows={dataset.advancedAttentionQueue} /></div>
          <div className="panel"><h2>Supplier Risk Summary</h2><SupplierRiskSummary rows={dataset.supplierRiskSummary} /></div>
          <div className="panel"><h2>Supplier Concentration</h2><SupplierConcentration rows={dataset.concentration.rows} topSupplierShare={dataset.concentration.topSupplierShare} top3SupplierShare={dataset.concentration.top3SupplierShare} /></div>
          <div className="panel"><h2>Performance vs Spend Risk</h2><PerformanceSpendRisk rows={dataset.performanceSpendRisk} /></div>
          <div className="panel"><h2>Spend by Supplier</h2><SpendBySupplier rows={filteredSpendSupplierRows} currency={currency || dataset.selectedCurrency} /></div>
          <div className="panel"><h2>Spend by Material</h2><SpendByMaterial rows={materialRows} currency={currency || dataset.selectedCurrency} /></div>
          <div className="panel"><h2>Spend by Category / Item Group</h2><SpendByCategory rows={categoryRows} /></div>
          <div className="panel"><h2>Commercial Completeness</h2><CommercialCompleteness rows={dataset.commercialCompleteness.rows} completeOrders={dataset.commercialCompleteness.completeOrders} incompleteOrders={dataset.commercialCompleteness.incompleteOrders} completionPercent={dataset.commercialCompleteness.completionPercent} /></div>
          <div className="panel"><h2>Order Status</h2><OrderStatusBreakdown counts={dataset.counts} agingDistribution={dataset.agingDistribution} /></div>
          <div className="panel"><h2>Order Aging</h2><OrderAgingTable rows={dataset.oldestOpenOrders} /></div>
          <div className="panel"><h2>Material Price Intelligence</h2><MaterialPriceIntelligence rows={dataset.materialPriceChanges} /></div>
          <div className="panel"><h2>Supplier Price Comparison</h2><SupplierPriceComparison rows={supplierPriceComparisonRows} materialCode={selectedMaterial} currency={selectedCurrency} /></div>
          <div className="panel"><h2>Lead-Time Intelligence</h2><LeadTimeIntelligence supplierRows={dataset.leadTimeIntelligence.supplierRows} /></div>
          <div className="panel"><h2>Repeated Supplier Issues</h2><RepeatedSupplierIssues rows={dataset.repeatedSupplierIssues} /></div>
          <div className="panel"><h2>Procurement Exposure</h2><ProcurementExposure exposure={dataset.procurementExposure} /></div>
          <div className="panel"><h2>Top Procurement Exceptions</h2><ProcurementExceptionsPanel rows={dataset.exceptions} /></div>
        </div>
      </div>
    </section>
  );
}
