import { scanDocxPlaceholders } from './placeholderScanner.js';
import { templateScanRepository } from './templateScanRepository.js';
import { fromPlaceholderDb } from '../../shared/placeholderMapper.js';

export const templateScanService = {
  async scanTemplate(template) {
    if (!template?.relativePath) throw new Error('Missing template file path.');

    const blob = await templateScanRepository.downloadTemplate(template.relativePath);
    const buffer = await blob.arrayBuffer();
    const placeholders = await scanDocxPlaceholders(buffer);

    const scanStatus = placeholders.length ? 'scanned' : 'not_scanned';
    await templateScanRepository.replacePlaceholders(template.id, placeholders);
    await templateScanRepository.insertScanResult(template.id, {
      scanStatus,
      placeholderCount: placeholders.length,
      warnings: placeholders.length ? [] : ['No placeholders found.'],
      diff: { placeholderNames: placeholders.map((item) => item.placeholderName) },
    });
    const updated = await templateScanRepository.updateTemplate(template.id, {
      scan_status: scanStatus,
      validation_status: placeholders.length ? 'Scanned' : 'No Placeholders Found',
      placeholder_count: placeholders.length,
      last_scanned_at: new Date().toISOString(),
    });
    const rows = await templateScanRepository.listPlaceholders(template.id);
    return {
      template: updated,
      placeholders: rows.map(fromPlaceholderDb),
      placeholderCount: placeholders.length,
      scanStatus,
    };
  },
  async loadScanState(templateId) {
    const template = await templateScanRepository.getTemplateById(templateId);
    const rows = await templateScanRepository.listPlaceholders(templateId);
    return {
      template,
      placeholders: rows.map(fromPlaceholderDb),
    };
  },
};
