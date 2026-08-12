import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { supplierEvaluationService } from './services/supplierEvaluationService.js';
import { SupplierEvaluationList } from './components/SupplierEvaluationList.jsx';
import { SupplierPerformanceHeader } from './components/SupplierPerformanceHeader.jsx';
import { SupplierOrdersTable } from './components/SupplierOrdersTable.jsx';
import { TransactionHistory } from './components/TransactionHistory.jsx';
import { PerformanceBreakdown } from './components/PerformanceBreakdown.jsx';
import { OrderEvaluationForm } from './components/OrderEvaluationForm.jsx';
import { useAuth } from '../../auth/AuthProvider.jsx';
import { computeSupplierAggregatePerformance, getEvaluationRecommendation } from './utils/supplierScoring.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

function buildQueryParam(value) {
  const text = String(value ?? '').trim();
  if (!text || text === 'undefined' || text === 'null') return '';
  return text;
}

export function SupplierEvaluationPage() {
  const navigate = useNavigate();
  const { supplierName } = useParams();
  const { session } = useAuth();
  const currentUserId = session?.user?.id ?? '';
  const [suppliers, setSuppliers] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [supplierContext, setSupplierContext] = useState({ supplier: null, orders: [], evaluations: [] });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    setLoading(true); setError('');
    try {
      const rows = await supplierEvaluationService.listSuppliers();
      setSuppliers(rows);
      if (supplierName) {
        const decoded = decodeURIComponent(supplierName);
        const context = await supplierEvaluationService.loadSupplier(decoded);
        setSupplierContext(context);
        setSelectedSupplier(context.supplier || { companyName: decoded, supplierCode: '' });
      }
    } catch (err) {
      setError(err.message || 'Failed to load supplier evaluations.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [supplierName]);

  const visibleSuppliers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return suppliers.filter((supplier) => {
      const matchesQuery = !q || [supplier.companyName, supplier.supplierCode]
        .some((value) => String(value ?? '').toLowerCase().includes(q));
      if (!matchesQuery) return false;
      if (!statusFilter) return true;
      if (statusFilter === 'pending') return supplier.pendingEvaluations > 0;
      if (statusFilter === 'evaluated') return supplier.pendingEvaluations === 0 && supplier.evaluatedOrders > 0;
      if (statusFilter === 'needs_review') return supplier.needsReview > 0;
      return true;
    });
  }, [suppliers, query, statusFilter]);

  async function openSupplier(name) {
    navigate(`/supplier-evaluation/${encodeURIComponent(name)}`);
  }

  async function openOrder(order) {
    setSelectedOrder(order);
    setEditing(true);
  }

  async function saveEvaluation(form) {
    setBusy(true); setError('');
    try {
      await supplierEvaluationService.saveEvaluation(form);
      const context = await supplierEvaluationService.loadSupplier(selectedSupplier.companyName);
      setSupplierContext(context);
      setEditing(false);
      setSelectedOrder(null);
      await refresh();
    } catch (err) {
      setError(err.message || 'Failed to save evaluation.');
    } finally {
      setBusy(false);
    }
  }

  if (!supplierName) {
    const listSummary = {
      total: visibleSuppliers.length,
      pending: visibleSuppliers.reduce((sum, item) => sum + Number(item.pendingEvaluations ?? 0), 0),
      needsReview: visibleSuppliers.reduce((sum, item) => sum + Number(item.needsReview ?? 0), 0),
    };

    return (
      <section className="supplier-evaluation-page">
        <PageHeader
          eyebrow="Supplier Performance"
          title="Supplier Evaluation"
          description="Orders automatically appear under each supplier. Pending evaluations are derived from existing order records."
          action={<Link className="secondary-button table-action-button" to="/suppliers">View Suppliers</Link>}
        />
        <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="kpi-card"><strong>Suppliers</strong><span>{listSummary.total}</span></div>
          <div className="kpi-card"><strong>Pending Evaluations</strong><span>{listSummary.pending}</span></div>
          <div className="kpi-card"><strong>Needs Review</strong><span>{listSummary.needsReview}</span></div>
        </div>
        <div className="panel supplier-filter-bar">
          <label>
            Search
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Supplier name or code" />
          </label>
          <label>
            Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="evaluated">Evaluated</option>
              <option value="needs_review">Needs Review</option>
            </select>
          </label>
        </div>
        {error && <div className="error-banner">{error}</div>}
        <SupplierEvaluationList suppliers={visibleSuppliers} loading={loading} error={error} onOpenSupplier={openSupplier} />
      </section>
    );
  }
  const supplier = selectedSupplier || supplierContext.supplier || { companyName: decodeURIComponent(supplierName), supplierCode: '' };
  const orders = supplierContext.orders;
  const evaluations = supplierContext.evaluations;
  const evaluationForOrder = selectedOrder ? evaluations.find((item) => item.orderId === selectedOrder.id) : null;
  const aggregate = computeSupplierAggregatePerformance(evaluations);
  const latestEvaluation = evaluations[0] ?? null;
  const supplierNameParam = buildQueryParam(latestEvaluation?.supplierNameSnapshot || supplier.companyName);
  const orderIdParam = buildQueryParam(latestEvaluation?.orderId);
  const evaluationIdParam = buildQueryParam(latestEvaluation?.id);
  const correctiveActionQuery = new URLSearchParams();
  if (supplierNameParam) correctiveActionQuery.set('supplierName', supplierNameParam);
  if (orderIdParam) correctiveActionQuery.set('orderId', orderIdParam);
  if (evaluationIdParam) correctiveActionQuery.set('evaluationId', evaluationIdParam);
  const correctiveActionHref = `/supplier-corrective-actions/new${correctiveActionQuery.toString() ? `?${correctiveActionQuery.toString()}` : ''}`;

  return (
    <section className="supplier-evaluation-page">
      <PageHeader
        eyebrow="Supplier Performance"
        title={supplier.companyName}
        description={supplier.supplierCode ? `Code ${supplier.supplierCode}` : 'Performance summary, transaction history, and order evaluations.'}
        action={<Link className="secondary-button table-action-button" to="/supplier-evaluation">Back to Supplier List</Link>}
      />
      {error && <div className="error-banner">{error}</div>}
      {editing && selectedOrder ? (
        <OrderEvaluationForm
          order={selectedOrder}
          currentUserId={currentUserId}
          existingEvaluation={evaluationForOrder}
          onSave={saveEvaluation}
          onCancel={() => setEditing(false)}
          busy={busy}
        />
      ) : loading ? (
        <div className="se-loading-state panel" role="status" aria-live="polite">
          <strong>Loading supplier context</strong>
          <span>Fetching orders, evaluations, and performance metrics…</span>
        </div>
      ) : (
        <div className="supplier-evaluation-grid">
          <SupplierPerformanceHeader supplier={supplier} summary={{
            totalOrders: orders.length,
            pendingEvaluations: orders.filter((order) => !evaluations.some((item) => item.orderId === order.id)).length,
            evaluatedOrders: evaluations.filter((item) => item.evaluationStatus === 'evaluated').length,
            needsReview: evaluations.filter((item) => item.evaluationStatus === 'needs_review').length,
            performanceScore: aggregate.performanceScore,
            recommendation: getEvaluationRecommendation(latestEvaluation?.overallScore ?? null),
          }} correctiveActionHref={correctiveActionHref} />
          <SupplierOrdersTable orders={orders} evaluations={evaluations} onOpenOrder={openOrder} />
          <TransactionHistory orders={orders} />
          <PerformanceBreakdown evaluations={evaluations} />
        </div>
      )}
    </section>
  );
}
