import { templateRepository } from '../data/templateRepository.js';
import { validateTemplateDraft } from '../validation/templateValidation.js';

function clean(value) {
  return String(value ?? '').trim();
}

function slugify(value) {
  return clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'template';
}

function parseVersion(template) {
  return Number(template?.version ?? 1);
}

export const templateService = {
  list: () => templateRepository.list(),
  validate(draft) {
    return validateTemplateDraft(draft);
  },
  async save(draft) {
    const errors = this.validate(draft);
    if (Object.keys(errors).length) {
      const error = new Error('Validation failed.');
      error.details = errors;
      throw error;
    }

    const existingVersion = parseVersion(draft.existingTemplate);
    const version = draft.mode === 'replace' ? existingVersion + 1 : existingVersion || 1;
    const storedFileName = `${slugify(draft.templateName)}-v${version}.docx`;
    const relativePath = `${slugify(draft.documentType)}/${storedFileName}`;

    // ------------------------------------------------------------
    // UPLOAD TEMPLATE
    // Validates the DOCX file, uploads it to Supabase Storage,
    // then persists its metadata.
    //
    // Manual edits:
    // - File validation: validation/templateValidation.js
    // - Storage/database queries: data/templateRepository.js
    // - Business rules: services/templateService.js
    // ------------------------------------------------------------
    await templateRepository.uploadFile({ filePath: relativePath, file: draft.file });

    const payload = {
      templateName: draft.templateName,
      documentType: draft.documentType,
      originalFileName: draft.file.name,
      storedFileName,
      relativePath,
      fileSize: draft.file.size,
      scanStatus: 'not_scanned',
      validationStatus: 'Not Validated',
      placeholderCount: 0,
      lastModifiedAt: new Date().toISOString(),
      deletedAt: draft.active ? null : new Date().toISOString(),
      version,
      metadata: { version },
    };

    if (draft.mode === 'replace' && draft.existingTemplate?.id) {
      await templateRepository.update(draft.existingTemplate.id, {
        ...draft.existingTemplate,
        deletedAt: new Date().toISOString(),
      });
    }
    const saved = await templateRepository.create(payload);
    return saved;
  },
  async setActive(template, active) {
    return templateRepository.update(template.id, {
      ...template,
      deletedAt: active ? null : new Date().toISOString(),
    });
  },
  async download(template) {
    return templateRepository.createDownloadUrl(template.relativePath);
  },
};
