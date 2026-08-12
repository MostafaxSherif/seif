// ------------------------------------------------------------
// PLACEHOLDER FIELD CATALOG
// Defines which Portal fields can be selected for DOCX mapping.
//
// Manual edits:
// Add/remove supported document fields in this file.
// Do not change stored keys casually because existing mappings
// may depend on them.
// ------------------------------------------------------------

const scalarGroups = [
  {
    key: 'order',
    label: 'Order',
    fields: [
      { key: 'order.orderNumber', label: 'Order — Order Number', aliases: ['PO_NUMBER', 'ORDER_NUMBER', 'PO_NO', 'PONUMBER'] },
      { key: 'order.issuingDate', label: 'Order — Issuing Date', aliases: ['ORDER_DATE', 'ISSUING_DATE', 'DATE'] },
      { key: 'order.rdd', label: 'Order — RDD', aliases: ['RDD', 'REQUIRED_DELIVERY_DATE'] },
      { key: 'order.etsEtd', label: 'Order — ETS / ETD', aliases: ['ETS_ETD', 'ETD', 'ETS'] },
      { key: 'order.eta', label: 'Order — ETA', aliases: ['ETA'] },
      { key: 'order.ata', label: 'Order — ATA', aliases: ['ATA'] },
      { key: 'order.arrivedAtWarehouse', label: 'Order — Arrived at Warehouse', aliases: ['ARRIVED_AT_WAREHOUSE', 'WAREHOUSE_DATE'] },
      { key: 'order.deliveryTerm', label: 'Order — Delivery Term', aliases: ['DELIVERY_TERM', 'INCOTERM'] },
      { key: 'order.status', label: 'Order — Status', aliases: ['ORDER_STATUS', 'STATUS'] },
      { key: 'order.notes', label: 'Order — Notes', aliases: ['NOTES', 'ORDER_NOTES'] },
    ],
  },
  {
    key: 'supplier',
    label: 'Supplier',
    fields: [
      { key: 'supplier.companyName', label: 'Supplier — Company Name', aliases: ['SUPPLIER_NAME', 'COMPANY_NAME', 'VENDOR_NAME'] },
      { key: 'supplier.supplierCode', label: 'Supplier — Supplier Code', aliases: ['SUPPLIER_CODE', 'VENDOR_CODE'] },
      { key: 'supplier.status', label: 'Supplier — Status', aliases: ['SUPPLIER_STATUS'] },
    ],
  },
];

const repeatingGroups = [
  {
    key: 'orderLine',
    label: 'Order Line',
    fields: [
      { key: 'orderLine.lineNumber', label: 'Order Line — Line Number', aliases: ['ITEM_NUMBER', 'LINE_NUMBER', 'ROW_NUMBER'] },
      { key: 'orderLine.materialCode', label: 'Order Line — Material Code', aliases: ['MATERIAL_CODE', 'ITEM_CODE', 'SKU'] },
      { key: 'orderLine.description', label: 'Order Line — Description', aliases: ['ITEM_DESCRIPTION', 'DESCRIPTION', 'LINE_DESCRIPTION'] },
      { key: 'orderLine.quantity', label: 'Order Line — Quantity', aliases: ['ITEM_QUANTITY', 'QTY', 'QUANTITY'] },
      { key: 'orderLine.unit', label: 'Order Line — Unit', aliases: ['ITEM_UNIT', 'UNIT', 'UOM'] },
      { key: 'orderLine.deliveryDate', label: 'Order Line — Delivery Date', aliases: ['ITEM_DELIVERY_DATE', 'DELIVERY_DATE'] },
    ],
  },
];

export const scalarPlaceholderFieldCatalog = scalarGroups.flatMap((group) => group.fields.map((field) => ({ ...field, groupKey: group.key, groupLabel: group.label, catalogType: 'scalar' })));
export const repeatingPlaceholderFieldCatalog = repeatingGroups.flatMap((group) => group.fields.map((field) => ({ ...field, groupKey: group.key, groupLabel: group.label, catalogType: 'repeating' })));
export const placeholderFieldCatalog = [...scalarPlaceholderFieldCatalog, ...repeatingPlaceholderFieldCatalog];

export function getPlaceholderFieldLabel(fieldKey) {
  return placeholderFieldCatalog.find((field) => field.key === fieldKey)?.label ?? fieldKey;
}

export function getPlaceholderFieldByKey(fieldKey) {
  return placeholderFieldCatalog.find((field) => field.key === fieldKey) ?? null;
}

export function suggestPlaceholderField(placeholderName) {
  const normalized = String(placeholderName ?? '').trim().toUpperCase();
  const compact = normalized.replace(/[^A-Z0-9]+/g, '_');
  return placeholderFieldCatalog.find((field) => field.aliases.includes(compact)) ?? null;
}

export function suggestPlaceholderMode(placeholderName, rawToken = '') {
  const raw = String(rawToken ?? '').toUpperCase();
  const normalized = String(placeholderName ?? '').trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_');
  if (raw.startsWith('{{#') || normalized === 'ITEMS' || normalized === '#ITEMS') {
    return { mode: 'repeating_block', label: 'Repeating Block', itemLabel: 'Order Items' };
  }
  const repeating = repeatingPlaceholderFieldCatalog.find((field) => field.aliases.includes(normalized));
  if (repeating) {
    return { mode: 'repeating_item', label: 'Repeating Item', suggestedKey: repeating.key, suggestedLabel: repeating.label };
  }
  const scalar = scalarPlaceholderFieldCatalog.find((field) => field.aliases.includes(normalized));
  if (scalar) {
    return { mode: 'portal_field', label: 'Portal Field', suggestedKey: scalar.key, suggestedLabel: scalar.label };
  }
  return { mode: 'manual_input', label: 'Manual Input' };
}
