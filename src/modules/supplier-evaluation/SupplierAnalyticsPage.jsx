import React, { useEffect, useState } from 'react';
import { supplierAnalyticsService } from './analytics/supplierAnalyticsService.js';
import { SupplierAnalyticsDashboard } from './components/SupplierAnalyticsDashboard.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

export function SupplierAnalyticsPage() {
  const [rangeKey, setRangeKey] = useState('all');
  const [dataset, setDataset] = useState({
    suppliersEvaluated: [],
    pendingEvaluations: [],
    spendByCurrency: new Map(),
    spendBySupplierByCurrency: new Map(),
    incompleteCommercialData: false,
    supplierOptions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function refresh(nextRangeKey = rangeKey) {
    setLoading(true); setError('');
    try {
      setDataset(await supplierAnalyticsService.loadDashboard({ rangeKey: nextRangeKey }));
    } catch (err) {
      setError(err.message || 'Failed to load supplier analytics.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [rangeKey]);

  if (loading) return <div className="panel se-loading-state">Loading supplier analytics…</div>;
  if (error) return <div className="error-banner">{error}</div>;

  return (
    <section className="supplier-analytics-page">
      <PageHeader
        eyebrow="Supplier Performance"
        title="Supplier Analytics"
        description="Read-only analytics derived from live orders, commercial fields, and completed supplier evaluations."
      />
      <SupplierAnalyticsDashboard dataset={dataset} rangeKey={rangeKey} onRangeChange={setRangeKey} />
    </section>
  );
}
