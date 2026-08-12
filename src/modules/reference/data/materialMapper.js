// Database <-> UI mapping lives here.
// Keep Supabase column names out of the React components so form edits stay simple.
export function fromMaterialDb(row) {
  return {
    id: row.id,
    materialCode: row.material_code ?? '',
    manufactureDescription: row.manufacture_description ?? '',
    supplierDescription: row.supplier_description ?? '',
    supplierName: row.supplier_name ?? '',
    unit: row.unit ?? '',
    itemGroup: row.item_group ?? '',
    category: row.category ?? '',
    status: row.status ?? 'Active',
    active: Boolean(row.active),
    deletedAt: row.deleted_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
}

export function toMaterialDb(material) {
  return {
    material_code: material.materialCode.trim(),
    manufacture_description: material.manufactureDescription.trim(),
    supplier_description: material.supplierDescription?.trim() ?? '',
    supplier_name: material.supplierName?.trim() ?? '',
    unit: material.unit?.trim() ?? '',
    item_group: material.itemGroup?.trim() ?? '',
    category: material.category?.trim() ?? '',
    status: material.status || 'Active',
    active: Boolean(material.active),
    deleted_at: material.deletedAt ?? null,
  };
}

