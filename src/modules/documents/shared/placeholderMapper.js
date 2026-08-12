// ------------------------------------------------------------
// DOCUMENT PLACEHOLDER SHARED CONTRACT
//
// Raw Supabase shape:
// document_template_placeholders rows use snake_case fields such as
// placeholder_name, mapping_type, manual_value, is_repeatable, and
// metadata.
//
// Canonical app shape:
// {
//   id,
//   templateId,
//   placeholderName,
//   rawToken,
//   mappingType,
//   source,
//   manualValue,
//   required,
//   scope,
//   status,
//   isRepeatable,
//   metadata,
//   createdAt,
//   updatedAt
// }
//
// Manual edits:
// Add or rename placeholder fields here first. This mapper is the
// source of truth for scanning, mapping, and generation contracts.
// Changing canonical keys affects all document placeholder UIs.
// ------------------------------------------------------------

function clean(value) {
  return value ?? null;
}

export function fromPlaceholderDb(row) {
  return {
    id: row.id,
    templateId: row.template_id ?? null,
    placeholderName: row.placeholder_name ?? '',
    rawToken: row.raw_token ?? '',
    mappingType: row.mapping_type ?? 'dynamic',
    source: row.source ?? '',
    manualValue: row.manual_value ?? '',
    required: Boolean(row.required),
    scope: row.scope ?? 'order',
    status: row.status ?? 'detected',
    isRepeatable: Boolean(row.is_repeatable),
    metadata: row.metadata ?? {},
    createdAt: clean(row.created_at),
    updatedAt: clean(row.updated_at),
    sortOrder: row.sort_order ?? 0,
  };
}

export function toPlaceholderDb(placeholder) {
  return {
    template_id: placeholder.templateId,
    placeholder_name: placeholder.placeholderName,
    raw_token: placeholder.rawToken ?? '',
    mapping_type: placeholder.mappingType ?? 'dynamic',
    source: placeholder.source ?? '',
    manual_value: placeholder.manualValue ?? '',
    required: Boolean(placeholder.required),
    scope: placeholder.scope ?? 'order',
    status: placeholder.status ?? 'detected',
    is_repeatable: Boolean(placeholder.isRepeatable),
    metadata: placeholder.metadata ?? {},
    sort_order: placeholder.sortOrder ?? 0,
  };
}

export function getPlaceholderName(row) {
  return String(row?.placeholderName ?? row?.placeholder_name ?? '').trim();
}

