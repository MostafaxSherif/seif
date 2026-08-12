function clean(value) {
  return String(value ?? '').trim();
}

function parseNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function validateSupplierEvaluation(form) {
  const errors = {};
  if (!clean(form.orderId)) errors.orderId = 'Order is required.';
  if (!clean(form.evaluatedBy)) errors.evaluatedBy = 'Evaluator is required.';
  if (!clean(form.supplierNameSnapshot)) errors.supplierNameSnapshot = 'Supplier snapshot is required.';
  if (!clean(form.evaluationStatus)) errors.evaluationStatus = 'Status is required.';
  const quality = parseNumber(form.qualityPercentage);
  if (quality !== null && (quality < 0 || quality > 100)) errors.qualityPercentage = 'Quality must be 0 to 100.';
  return errors;
}

