export function isCorrectiveActionOverdue(action, today = new Date()) {
  if (!action?.dueDate) return false;
  if (['closed', 'cancelled'].includes(action.status)) return false;
  const due = new Date(action.dueDate);
  const current = new Date(today);
  due.setHours(0, 0, 0, 0);
  current.setHours(0, 0, 0, 0);
  return due < current;
}

export function getCorrectiveActionSummary(actions = [], today = new Date()) {
  return {
    open: actions.filter((item) => item.status === 'open').length,
    inProgress: actions.filter((item) => item.status === 'in_progress').length,
    waitingSupplier: actions.filter((item) => item.status === 'waiting_supplier').length,
    overdue: actions.filter((item) => isCorrectiveActionOverdue(item, today)).length,
    critical: actions.filter((item) => item.severity === 'critical').length,
  };
}

export function getResolvedCorrectiveActionSupplierName(action) {
  return String(action?.supplierNameSnapshot ?? action?.supplierName ?? '').trim();
}
