// Database <-> UI mapping lives here.
// Keep Supabase column names out of the React components so form edits stay simple.
export function fromOrderDb(row, lines = []) {
  const rawLines = lines.length ? lines : (row.order_lines ?? row.lines ?? []);
  return {
    id: row.id,
    orderNumber: row.order_number ?? '',
    issuingDate: row.issuing_date ?? '',
    supplierName: row.supplier_name ?? '',
    deliveryTerm: row.delivery_term ?? '',
    status: row.status ?? 'Draft',
    rdd: row.rdd ?? '',
    etsEtd: row.ets_etd ?? '',
    eta: row.eta ?? '',
    ata: row.ata ?? '',
    arrivedAtWarehouse: row.arrived_at_warehouse ?? '',
    notes: row.notes ?? '',
    archived: Boolean(row.archived),
    version: Number(row.version ?? 1),
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
    lines: rawLines.map(fromOrderLineDb),
  };
}

export function toOrderDb(order) {
  return {
    order_number: order.orderNumber.trim(),
    issuing_date: order.issuingDate || null,
    supplier_name: order.supplierName?.trim() ?? '',
    delivery_term: order.deliveryTerm?.trim() ?? '',
    status: order.status || 'Draft',
    rdd: order.rdd || null,
    ets_etd: order.etsEtd || null,
    eta: order.eta || null,
    ata: order.ata || null,
    arrived_at_warehouse: order.arrivedAtWarehouse || null,
    notes: order.notes?.trim() ?? '',
    archived: Boolean(order.archived),
    version: Number(order.version ?? 1),
  };
}

export function fromOrderLineDb(row) {
  return {
    id: row.id,
    lineNumber: Number(row.line_number ?? 1),
    materialId: row.material_id ?? null,
    materialCode: row.material_code ?? '',
    manufactureDescription: row.manufacture_description ?? '',
    supplierDescription: row.supplier_description ?? '',
    supplierName: row.supplier_name ?? '',
    quantity: Number(row.quantity ?? 0),
    unit: row.unit ?? '',
    itemGroup: row.item_group ?? '',
    category: row.category ?? '',
    deliveryDate: row.delivery_date ?? '',
    unitPrice: row.unit_price ?? null,
    currency: row.currency ?? '',
  };
}

export function toOrderLineDb(orderId, line) {
  const unitPrice = line.unitPrice === '' || line.unitPrice === null || line.unitPrice === undefined ? null : Number(line.unitPrice);
  const currency = String(line.currency ?? '').trim().toUpperCase();
  return {
    order_id: orderId,
    line_number: Number(line.lineNumber ?? 1),
    material_id: line.materialId || null,
    material_code: line.materialCode?.trim() ?? '',
    manufacture_description: line.manufactureDescription?.trim() ?? '',
    supplier_description: line.supplierDescription?.trim() ?? '',
    supplier_name: line.supplierName?.trim() ?? '',
    quantity: Number(line.quantity ?? 0),
    unit: line.unit?.trim() ?? '',
    unit_price: Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : null,
    currency: unitPrice === null ? (currency || null) : (currency || null),
    item_group: line.itemGroup?.trim() ?? '',
    category: line.category?.trim() ?? '',
    delivery_date: line.deliveryDate || null,
  };
}
