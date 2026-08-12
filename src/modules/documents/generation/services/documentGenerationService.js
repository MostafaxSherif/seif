import { documentGenerationRepository } from '../data/documentGenerationRepository.js';
import { generateDocxFromTemplate } from '../engine/docxGenerator.js';
import { formatDocumentDate, parseDateInput } from '../formatting/documentDateFormatter.js';
import { placeholderMappingService } from '../../templates/mapping/placeholderMappingService.js';
import { getPlaceholderKey } from '../../shared/placeholderUtils.js';

function isDatePlaceholder(row) {
  return row.mappingMode === 'manual_input' && /date/i.test(`${row.placeholderName} ${row.rawToken}`);
}

function isRepeatable(row) {
  return row.mappingMode === 'repeating_block' || row.mappingMode === 'repeating_item' || /^ITEM_/.test(String(row.placeholderName ?? ''));
}

function buildTemplateModel(placeholders) {
  const scalar = placeholders.filter((row) => !isRepeatable(row));
  const itemFields = placeholders.filter(isRepeatable);
  const itemPlaceholderMap = {};
  for (const row of itemFields) {
    if (row.mappingMode === 'repeating_block' || row.placeholderName === '#ITEMS') continue;
    itemPlaceholderMap[getPlaceholderKey(row)] = row.itemFieldKey || row.mappedFieldKey || getPlaceholderKey(row);
  }
  return { scalar, itemFields, itemPlaceholderMap };
}

function isDateField(row) {
  return /date/i.test(`${row.placeholderName} ${row.rawToken}`);
}

function validateScalarValues(scalarRows, values) {
  const missing = [];
  for (const row of scalarRows) {
    const key = getPlaceholderKey(row);
    if (!values[key] && values[key] !== 0) missing.push(row.rawToken);
  }
  return missing;
}

function validateItems(itemRows, itemFields) {
  const requiredKeys = itemFields.filter((row) => row.mappingMode === 'repeating_item' || /^ITEM_/.test(String(row.placeholderName ?? ''))).map((row) => row.placeholderName);
  const missing = [];
  if (!itemRows.length && requiredKeys.length) missing.push('At least one item row is required.');
  for (const [index, item] of itemRows.entries()) {
    for (const key of requiredKeys) {
      if (!String(item[key] ?? '').trim()) missing.push(`Item ${index + 1}: ${key} is required.`);
    }
  }
  return missing;
}

export const documentGenerationService = {
  async loadTemplates() {
    return documentGenerationRepository.listTemplates();
  },

  async loadTemplate(templateId) {
    const template = await documentGenerationRepository.getTemplate(templateId);
    if (!template) return null;
    const placeholders = placeholderMappingService.hydrate(await documentGenerationRepository.listTemplatePlaceholders(templateId));
    return { template, placeholders, ...buildTemplateModel(placeholders) };
  },

  async generate({ templateId, scalarValues, itemRows }) {
    const model = await this.loadTemplate(templateId);
    if (!model?.template) throw new Error('Template not found.');
    if (!model.template.relativePath) throw new Error('Template file path is missing.');
    const scalarMissing = validateScalarValues(model.scalar, scalarValues);
    if (scalarMissing.length) throw new Error(`Fill all required fields: ${scalarMissing.join(', ')}`);
    const itemMissing = validateItems(itemRows, model.itemFields);
    if (itemMissing.length) throw new Error(itemMissing[0]);
    const dateKeys = new Set([...model.scalar.filter(isDateField), ...model.itemFields.filter(isDateField)].map((row) => row.placeholderName));
    const templateBlob = await documentGenerationRepository.downloadTemplate(model.template.relativePath);
    const blob = await generateDocxFromTemplate({
      templateBlob,
      scalarValues,
      itemRows,
      itemPlaceholderMap: model.itemPlaceholderMap,
      dateKeys,
    });
    return { template: model.template, blob, placeholderCount: model.placeholders.length, itemCount: itemRows.length };
  },
  formatDate: formatDocumentDate,
  isDatePlaceholder: isDateField,
  parseDateInput,
};
