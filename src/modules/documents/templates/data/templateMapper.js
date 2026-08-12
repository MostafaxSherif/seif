// Database <-> UI mapping lives here.
// Keep Supabase column names out of the React components so template edits stay simple.
export function fromTemplateDb(row) {
  return {
    id: row.id,
    templateName: row.template_name ?? '',
    documentType: row.category ?? '',
    originalFileName: row.original_file_name ?? '',
    storedFileName: row.stored_file_name ?? '',
    relativePath: row.relative_path ?? '',
    fileSize: Number(row.file_size ?? 0),
    scanStatus: row.scan_status ?? 'not_scanned',
    validationStatus: row.validation_status ?? 'Not Validated',
    placeholderCount: Number(row.placeholder_count ?? 0),
    lastScannedAt: row.last_scanned_at ?? null,
    lastModifiedAt: row.last_modified_at ?? null,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
    deletedAt: row.deleted_at ?? null,
    isActive: !row.deleted_at,
    uploadedBy: row.created_by ?? null,
    version: Number(row.metadata?.version ?? 1),
    metadata: row.metadata ?? {},
  };
}

export function toTemplateDb(template) {
  return {
    template_name: template.templateName.trim(),
    category: template.documentType.trim(),
    original_file_name: template.originalFileName.trim(),
    stored_file_name: template.storedFileName.trim(),
    relative_path: template.relativePath.trim(),
    file_size: Number(template.fileSize ?? 0),
    scan_status: template.scanStatus || 'not_scanned',
    validation_status: template.validationStatus || 'Not Validated',
    placeholder_count: Number(template.placeholderCount ?? 0),
    last_modified_at: template.lastModifiedAt || null,
    deleted_at: template.deletedAt ?? null,
    metadata: { ...(template.metadata ?? {}), version: Number(template.version ?? 1) },
  };
}
