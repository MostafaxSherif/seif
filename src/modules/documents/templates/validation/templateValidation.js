const MAX_SIZE_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXTENSION = '.docx';

function clean(value) {
  return String(value ?? '').trim();
}

// ------------------------------------------------------------
// TEMPLATE VALIDATION
// Manual edits:
// - Allowed file types: this file
// - File name / size rules: this file
// ------------------------------------------------------------
export function validateTemplateDraft(draft) {
  const errors = {};
  if (!clean(draft.templateName)) errors.templateName = 'Template name is required.';
  if (!clean(draft.documentType)) errors.documentType = 'Document type is required.';
  if (!draft.file && !clean(draft.relativePath)) errors.file = 'A DOCX file is required.';

  if (draft.file) {
    const name = draft.file.name || '';
    if (!name.toLowerCase().endsWith(ALLOWED_EXTENSION)) errors.file = 'Only .docx files are allowed.';
    if (draft.file.size > MAX_SIZE_BYTES) errors.file = 'Template file is too large.';
  }

  return errors;
}

