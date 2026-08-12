export function validateCorrectiveAction(action) {
  const errors = {};
  if (!String(action.supplierNameSnapshot ?? '').trim()) errors.supplierNameSnapshot = 'Supplier is required.';
  if (!String(action.title ?? '').trim()) errors.title = 'Title is required.';
  if (!String(action.issueCategory ?? '').trim()) errors.issueCategory = 'Issue category is required.';
  if (!String(action.severity ?? '').trim()) errors.severity = 'Severity is required.';
  return errors;
}
