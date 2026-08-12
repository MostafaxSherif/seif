import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { correctiveActionService } from './services/correctiveActionService.js';
import { CorrectiveActionFilters } from './components/CorrectiveActionFilters.jsx';
import { CorrectiveActionSummary } from './components/CorrectiveActionSummary.jsx';
import { CorrectiveActionList } from './components/CorrectiveActionList.jsx';
import { CorrectiveActionDetails } from './components/CorrectiveActionDetails.jsx';
import { CorrectiveActionForm } from './components/CorrectiveActionForm.jsx';
import { getCorrectiveActionSummary, isCorrectiveActionOverdue } from './utils/correctiveActionCalculations.js';
import { useAuth } from '../../auth/AuthProvider.jsx';
import { evaluationStatusLabel } from '../supplier-evaluation/utils/evaluationCalculations.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

function buildOptions(actions = []) {
  const seen = new Map();
  actions.forEach((item) => {
    const label = String(item.supplierNameSnapshot ?? '').trim();
    if (!label) return;
    const key = label.toLowerCase();
    if (!seen.has(key)) seen.set(key, label);
  });
  return [...seen.values()].sort((a, b) => a.localeCompare(b));
}

function formatEvaluationLabel(evaluation, orderLookup = new Map(), supplierLookup = new Map()) {
  if (!evaluation) return 'Evaluation unavailable';
  const order = orderLookup.get(evaluation.order_id) ?? orderLookup.get(evaluation.orderId) ?? null;
  const supplierName = String(evaluation.supplier_name_snapshot ?? evaluation.supplierNameSnapshot ?? order?.supplier_name ?? order?.supplierName ?? '').trim();
  const orderNumber = String(order?.order_number ?? order?.orderNumber ?? '').trim();
  const status = evaluationStatusLabel(evaluation.evaluation_status ?? evaluation.evaluationStatus);
  const score = evaluation.overall_score ?? evaluation.overallScore;
  const scoreText = Number.isFinite(Number(score)) ? `${Number(score).toFixed(1)}%` : '';
  const readable = [orderNumber || supplierName, status, scoreText].filter(Boolean).join(' · ');
  return readable || evaluation.id || 'Evaluation unavailable';
}

function formatOrderLabel(order) {
  if (!order) return 'Order unavailable';
  const orderNumber = String(order.order_number ?? order.orderNumber ?? '').trim();
  const supplierName = String(order.supplier_name ?? order.supplierName ?? '').trim();
  return [orderNumber, supplierName].filter(Boolean).join(' · ') || order.id || 'Order unavailable';
}

function getProfileLabel(profile) {
  if (!profile) return '';
  return String(profile.full_name ?? profile.name ?? profile.displayName ?? profile.email ?? '').trim();
}

export function SupplierCorrectiveActionsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { actionId } = useParams();
  const [searchParams] = useSearchParams();
  const { session } = useAuth();
  const currentUserId = session?.user?.id ?? '';
  const [actions, setActions] = useState([]);
  const [formLookups, setFormLookups] = useState({ suppliers: [], orders: [], evaluations: [] });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [selectedAction, setSelectedAction] = useState(null);
  const [filters, setFilters] = useState({ supplierName: '', status: '', severity: '', issueCategory: '', overdueOnly: false });

  async function refresh() {
    setLoading(true);
    setError('');
    try {
      const lookups = await correctiveActionService.loadFormLookups();
      setFormLookups(lookups);
      const rows = await correctiveActionService.listActions();
      setActions(rows);
      if (actionId) {
        const row = rows.find((item) => item.id === actionId) || await correctiveActionService.loadAction(actionId);
        setSelectedAction(row);
      }
    } catch (err) {
      setError(err.message || 'Failed to load corrective actions.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { refresh(); }, [actionId, location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const supplierOptions = useMemo(() => buildOptions(actions), [actions]);
  const createSupplierOptions = useMemo(() => formLookups.suppliers, [formLookups.suppliers]);
  const summary = useMemo(() => getCorrectiveActionSummary(actions), [actions]);

  const filteredActions = useMemo(() => actions.filter((action) => {
    if (filters.supplierName && action.supplierNameSnapshot !== filters.supplierName) return false;
    if (filters.status && action.status !== filters.status) return false;
    if (filters.severity && action.severity !== filters.severity) return false;
    if (filters.issueCategory && action.issueCategory !== filters.issueCategory) return false;
    if (filters.overdueOnly && !isCorrectiveActionOverdue(action)) return false;
    return true;
  }), [actions, filters]);

  const profileOptions = useMemo(() => (formLookups.profiles ?? []).map((profile) => {
    const readable = getProfileLabel(profile);
    return {
      id: profile.id,
      label: readable || 'Unknown User',
      fallbackId: profile.id,
    };
  }), [formLookups.profiles]);
  const orderLookup = useMemo(() => new Map(formLookups.orders.map((item) => [item.id, item])), [formLookups.orders]);
  const createOrderOptions = useMemo(() => formLookups.orders.map((item) => ({ id: item.id, label: formatOrderLabel(item) })), [formLookups.orders]);
  const createEvaluationOptions = useMemo(() => formLookups.evaluations.map((item) => ({ id: item.id, orderId: item.order_id, label: formatEvaluationLabel(item, orderLookup) })), [formLookups.evaluations, orderLookup]);

  async function saveAction(form) {
    setBusy(true);
    setError('');
    try {
      await correctiveActionService.saveAction(form, currentUserId);
      await refresh();
      navigate('/supplier-corrective-actions');
      setSelectedAction(null);
    } catch (err) {
      setError(err.message || 'Failed to save corrective action.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteAction(actionToDelete) {
    if (!window.confirm('Delete this corrective action?')) return;
    setBusy(true);
    setError('');
    try {
      await correctiveActionService.deleteAction(actionToDelete.id);
      await refresh();
      navigate('/supplier-corrective-actions');
      setSelectedAction(null);
    } catch (err) {
      setError(err.message || 'Failed to delete corrective action.');
    } finally {
      setBusy(false);
    }
  }

  const isCreateRoute = location.pathname === '/supplier-corrective-actions/new';
  const isEditRoute = location.pathname.endsWith('/edit');

  if (isEditRoute || isCreateRoute) {
    const prefill = {
      supplierNameSnapshot: searchParams.get('supplierName') || '',
      orderId: searchParams.get('orderId') || '',
      evaluationId: searchParams.get('evaluationId') || '',
      status: 'open',
      issueCategory: searchParams.get('issueCategory') || 'other',
    };
    return (
      <section className="supplier-corrective-actions-page">
        <PageHeader
          eyebrow="Supplier Follow-Up"
          title="Supplier Corrective Actions"
          description="Track open issues, ownership, due dates, and resolutions against supplier evaluation history."
          action={<Link className="secondary-button table-action-button" to="/supplier-corrective-actions">Back to List</Link>}
        />
        {error && <div className="error-banner">{error}</div>}
        <CorrectiveActionForm
          action={isCreateRoute ? prefill : selectedAction}
          currentUserId={currentUserId}
          supplierOptions={createSupplierOptions}
          profileOptions={profileOptions}
          orderOptions={createOrderOptions}
          evaluationOptions={createEvaluationOptions}
          onSave={saveAction}
          onCancel={() => navigate('/supplier-corrective-actions')}
          busy={busy}
        />
      </section>
    );
  }

  return (
    <section className="supplier-corrective-actions-page">
      <PageHeader
        eyebrow="Supplier Follow-Up"
        title="Supplier Corrective Actions"
        description="Track corrective actions created from supplier evaluations and related order issues."
        action={<Link className="primary-button table-action-button" to={`/supplier-corrective-actions/new${searchParams.toString() ? `?${searchParams.toString()}` : ''}`}>New Corrective Action</Link>}
      />
      {error && <div className="error-banner">{error}</div>}
      <CorrectiveActionSummary summary={summary} />
      <CorrectiveActionFilters
        filters={filters}
        suppliers={supplierOptions}
        onChange={(key, value) => setFilters((prev) => ({ ...prev, [key]: value }))}
        onClear={() => setFilters({ supplierName: '', status: '', severity: '', issueCategory: '', overdueOnly: false })}
      />
      <div className="corrective-actions-workspace">
        <CorrectiveActionList actions={filteredActions} loading={loading} error={error} onSelectAction={(id) => navigate(`/supplier-corrective-actions/${id}`)} />
        {selectedAction && (
          <CorrectiveActionDetails
            action={selectedAction}
            onEdit={() => navigate(`/supplier-corrective-actions/${selectedAction.id}/edit`)}
            onDelete={() => deleteAction(selectedAction)}
          />
        )}
      </div>
    </section>
  );
}
