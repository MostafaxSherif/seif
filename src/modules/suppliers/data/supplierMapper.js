// Database <-> UI mapping lives here. UI components never need to know Supabase column names.
export function fromDb(row, contacts = []) {
  return {
    id: row.id,
    supplierCode: row.supplier_code ?? '',
    companyName: row.company_name ?? '',
    address: row.full_address ?? '',
    status: row.status ?? 'Active',
    preferred: Boolean(row.preferred_supplier),
    notes: row.notes ?? '',
    contacts,
    updatedAt: row.updated_at ?? null,
  };
}

export function toDb(supplier) {
  return {
    supplier_code: supplier.supplierCode.trim(),
    company_name: supplier.companyName.trim(),
    full_address: supplier.address?.trim() ?? '',
    status: supplier.status || 'Active',
    preferred_supplier: Boolean(supplier.preferred),
    notes: supplier.notes?.trim() ?? '',
  };
}
