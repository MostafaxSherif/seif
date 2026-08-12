import { getCorrectiveActionStatusLabel } from '../constants/correctiveActionOptions.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function clean(value) {
  return String(value ?? '').trim();
}

function toNullableUuid(value) {
  return value ? String(value) : null;
}

function assertUuid(value, fieldName) {
  const text = clean(value);
  if (!text) return null;
  if (!UUID_RE.test(text)) {
    throw new Error(`Invalid UUID for ${fieldName}.`);
  }
  return text;
}

export function fromCorrectiveActionRow(row, lookups = {}) {
  const order = lookups.ordersById?.[row.order_id] ?? null;
  const evaluation = lookups.evaluationsById?.[row.evaluation_id] ?? null;
  const assignedProfile = lookups.profilesById?.[row.assigned_to] ?? null;
  const createdByProfile = lookups.profilesById?.[row.created_by] ?? null;

  return {
    id: row.id,
    supplierNameSnapshot: clean(row.supplier_name_snapshot),
    orderId: row.order_id,
    evaluationId: row.evaluation_id,
    title: clean(row.title),
    issueCategory: row.issue_category ?? 'other',
    description: clean(row.description),
    severity: row.severity ?? 'medium',
    assignedTo: row.assigned_to ?? null,
    assignedToName: clean(assignedProfile?.full_name) || row.assigned_to || '—',
    dueDate: row.due_date ?? null,
    status: row.status ?? 'open',
    statusLabel: getCorrectiveActionStatusLabel(row.status),
    resolutionNotes: clean(row.resolution_notes),
    closedAt: row.closed_at ?? null,
    createdBy: row.created_by,
    createdByName: clean(createdByProfile?.full_name) || row.created_by || '—',
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
    isOverdue: Boolean(row.isOverdue),
    orderNumber: order?.orderNumber ?? order?.order_number ?? '',
    orderSupplierName: order?.supplierName ?? order?.supplier_name ?? '',
    evaluationStatus: evaluation?.evaluationStatus ?? evaluation?.evaluation_status ?? '',
    evaluationScore: evaluation?.overallScore ?? evaluation?.overall_score ?? null,
  };
}

export function toCorrectiveActionWriteDb(action) {
  return {
    supplier_name_snapshot: clean(action.supplierNameSnapshot),
    order_id: assertUuid(action.orderId, 'orderId'),
    evaluation_id: assertUuid(action.evaluationId, 'evaluationId'),
    title: clean(action.title),
    issue_category: action.issueCategory,
    description: clean(action.description),
    severity: action.severity,
    assigned_to: assertUuid(action.assignedTo, 'assignedTo'),
    due_date: action.dueDate || null,
    status: action.status,
    resolution_notes: clean(action.resolutionNotes),
    closed_at: action.closedAt || null,
    created_by: assertUuid(action.createdBy, 'createdBy'),
  };
}
