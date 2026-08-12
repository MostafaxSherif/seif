import { getPlaceholderFieldByKey, getPlaceholderFieldLabel, suggestPlaceholderField, suggestPlaceholderMode } from './placeholderFieldCatalog.js';
import { placeholderMappingRepository } from './placeholderMappingRepository.js';
import { fromPlaceholderDb } from '../../shared/placeholderMapper.js';

function normalizeStoredPlaceholder(row) {
  const normalized = fromPlaceholderDb(row);
  const mappingType = normalized.mappingType;
  const mappedFieldKey = normalized.source;
  const field = mappedFieldKey ? getPlaceholderFieldByKey(mappedFieldKey) : null;
  const suggestion = suggestPlaceholderField(normalized.placeholderName);
  const modeSuggestion = suggestPlaceholderMode(normalized.placeholderName, normalized.rawToken);
  const repeatingBlock = mappingType === 'repeating_block' || Boolean(normalized.metadata?.repeatingBlock) || modeSuggestion.mode === 'repeating_block';
  return {
    ...normalized,
    mappingType,
    mappingMode: repeatingBlock ? 'repeating_block' : mappingType === 'repeating_item' ? 'repeating_item' : mappingType === 'manual_input' ? 'manual_input' : mappingType === 'portal_field' ? 'portal_field' : 'unmapped',
    mappedFieldKey: field ? mappedFieldKey : '',
    mappedFieldLabel: field ? field.label : '',
    itemFieldKey: normalized.metadata?.itemFieldKey ?? (mappingType === 'repeating_item' ? mappedFieldKey : ''),
    itemFieldLabel: normalized.metadata?.itemFieldKey ? getPlaceholderFieldLabel(normalized.metadata.itemFieldKey) : '',
    repeatingBlock,
    isMapped: Boolean((mappingType === 'portal_field' || mappingType === 'repeating_item') && field && mappedFieldKey) || mappingType === 'manual_input' || repeatingBlock,
    isInvalid: Boolean(mappingType === 'portal_field' && mappedFieldKey && !field),
    suggestionKey: modeSuggestion.suggestedKey ?? suggestion?.key ?? '',
    suggestionLabel: modeSuggestion.suggestedLabel ?? suggestion?.label ?? '',
    pendingFieldKey: '',
  };
}

export const placeholderMappingService = {
  catalog: () => import('./placeholderFieldCatalog.js'),
  list(templateId) {
    return placeholderMappingRepository.list(templateId).then((rows) => rows.map(normalizeStoredPlaceholder));
  },
  saveMapping(templateId, placeholderId, fieldKey) {
    return placeholderMappingRepository.saveMapping(templateId, placeholderId, fieldKey).then(normalizeStoredPlaceholder);
  },
  saveManualInput(templateId, placeholderId) {
    return placeholderMappingRepository.saveManualInput(templateId, placeholderId).then(normalizeStoredPlaceholder);
  },
  saveRepeatingItem(templateId, placeholderId, fieldKey, isBlock = false) {
    return placeholderMappingRepository.saveRepeatingItem(templateId, placeholderId, fieldKey, isBlock).then(normalizeStoredPlaceholder);
  },
  clearMapping(templateId, placeholderId) {
    return placeholderMappingRepository.clearMapping(templateId, placeholderId).then(normalizeStoredPlaceholder);
  },
  hydrate(rows) {
    return rows.map(normalizeStoredPlaceholder);
  },
  labelForKey: getPlaceholderFieldLabel,
  suggestionForName: suggestPlaceholderField,
  fieldForKey: getPlaceholderFieldByKey,
};
