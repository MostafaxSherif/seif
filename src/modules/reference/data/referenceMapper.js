// One shared mapper per reference list keeps the CRUD tabs consistent.
export function buildReferenceMapper({ valueKey, labelKey }) {
  return {
    fromDb(row) {
      return {
        id: row.id,
        value: row[valueKey] ?? '',
        label: row[valueKey] ?? '',
        status: row.status ?? 'Active',
        active: Boolean(row.active),
        displayOrder: Number(row.display_order ?? 0),
        deletedAt: row.deleted_at ?? null,
        updatedAt: row.updated_at ?? null,
      };
    },
    toDb(item) {
      return {
        [valueKey]: item.value.trim(),
        status: item.status || 'Active',
        active: Boolean(item.active),
        display_order: Number(item.displayOrder ?? 0),
        deleted_at: item.deletedAt ?? null,
      };
    },
  };
}

