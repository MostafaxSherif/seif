function clean(value) {
  return String(value ?? '').trim();
}

// ------------------------------------------------------------
// MATERIAL VALIDATION
// Manual validation changes:
// materialValidation.js
// ------------------------------------------------------------
export function validateMaterial(material, existing = []) {
  const errors = {};
  const materialCode = clean(material.materialCode);
  const manufactureDescription = clean(material.manufactureDescription);

  if (!materialCode) errors.materialCode = 'Material code is required.';
  if (!manufactureDescription) errors.manufactureDescription = 'Manufacture description is required.';
  if (existing.some((row) => row.id !== material.id && clean(row.materialCode).toLowerCase() === materialCode.toLowerCase())) {
    errors.materialCode = 'Material code must be unique.';
  }
  return errors;
}

export function validateReferenceItem(item, existing = []) {
  const errors = {};
  const value = clean(item.value);
  if (!value) errors.value = 'Value is required.';
  if (existing.some((row) => row.id !== item.id && clean(row.value).toLowerCase() === value.toLowerCase())) {
    errors.value = 'Value must be unique.';
  }
  return errors;
}

