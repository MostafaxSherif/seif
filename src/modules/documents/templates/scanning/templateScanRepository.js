import { fromTemplateDb } from '../data/templateMapper.js';
import { fromPlaceholderDb, toPlaceholderDb } from '../../shared/placeholderMapper.js';
import { supabase } from '../../../../lib/supabase.js';

const PLACEHOLDERS_TABLE = 'document_template_placeholders';
const RESULTS_TABLE = 'document_template_scan_results';

export const templateScanRepository = {
  async getTemplateById(id) {
    const { data, error } = await supabase.from('document_templates').select('*').eq('id', id).single();
    if (error) throw error;
    return fromTemplateDb(data);
  },

  async downloadTemplate(filePath) {
    const { data, error } = await supabase.storage.from('document-templates').download(filePath);
    if (error) throw error;
    return data;
  },

  async replacePlaceholders(templateId, placeholders) {
    const { error: deleteError } = await supabase.from(PLACEHOLDERS_TABLE).delete().eq('template_id', templateId);
    if (deleteError) throw deleteError;

    if (!placeholders.length) return;

    const payload = placeholders.map((placeholder, index) => toPlaceholderDb({
      templateId,
      placeholderName: placeholder.placeholderName,
      rawToken: placeholder.rawToken,
      mappingType: 'dynamic',
      source: 'scan',
      manualValue: '',
      required: true,
      scope: 'order',
      status: 'detected',
      isRepeatable: false,
      sortOrder: index,
    }));

    const { error: insertError } = await supabase.from(PLACEHOLDERS_TABLE).insert(payload);
    if (insertError) throw insertError;
  },

  async insertScanResult(templateId, result) {
    const { error } = await supabase.from(RESULTS_TABLE).insert({
      template_id: templateId,
      scan_status: result.scanStatus,
      placeholder_count: result.placeholderCount,
      warnings: result.warnings ?? [],
      diff: result.diff ?? {},
      detected_at: new Date().toISOString(),
    });
    if (error) throw error;
  },

  async updateTemplate(templateId, patch) {
    const { data, error } = await supabase.from('document_templates').update(patch).eq('id', templateId).select('*').single();
    if (error) throw error;
    return fromTemplateDb(data);
  },

  async listPlaceholders(templateId) {
    const { data, error } = await supabase
      .from(PLACEHOLDERS_TABLE)
      .select('*')
      .eq('template_id', templateId)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return (data ?? []).map(fromPlaceholderDb);
  },
};
