function clean(value) {
  return String(value ?? '').trim();
}

// ------------------------------------------------------------
// ORDER VALIDATION
// Manual edits:
// - Validation rules: validation/orderValidation.js
// ------------------------------------------------------------
export function validateOrder(order) {
  const errors = {};
  if (!clean(order.orderNumber)) errors.orderNumber = 'Order number is required.';
  if (!clean(order.supplierName)) errors.supplierName = 'Supplier is required.';
  if (!clean(order.status)) errors.status = 'Status is required.';
  if (!Array.isArray(order.lines) || !order.lines.length) errors.lines = 'Add at least one order line.';
  const seen = new Set();
  order.lines?.forEach((line, index) => {
    const lineErrors = {};
    if (!clean(line.materialId)) lineErrors.materialId = 'Material is required.';
    if (!Number.isFinite(Number(line.quantity)) || Number(line.quantity) <= 0) lineErrors.quantity = 'Quantity must be greater than zero.';
    if (!clean(line.unit)) lineErrors.unit = 'Unit is required.';
    const unitPrice = line.unitPrice === '' || line.unitPrice === null || line.unitPrice === undefined ? null : Number(line.unitPrice);
    const currency = clean(line.currency).toUpperCase();
    if (unitPrice !== null && (!Number.isFinite(unitPrice) || unitPrice < 0)) lineErrors.unitPrice = 'Unit price must be zero or greater.';
    if (unitPrice !== null && !currency) lineErrors.currency = 'Currency is required when Unit Price is entered.';
    if (unitPrice === null && currency) lineErrors.currency = 'Currency requires a Unit Price.';
    const key = clean(line.materialId).toLowerCase();
    if (key) {
      if (seen.has(key)) lineErrors.materialId = 'Duplicate materials are not allowed.';
      seen.add(key);
    }
    if (Object.keys(lineErrors).length) errors[`line_${index}`] = lineErrors;
  });
  return errors;
}
