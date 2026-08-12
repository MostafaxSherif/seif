import { supabase } from '../../../../lib/supabase.js';

const PLACEHOLDERS_TABLE = 'document_template_placeholders';

export const placeholderMappingRepository = {
  async list(templateId) {
    const { data, error } = await supabase
      .from(PLACEHOLDERS_TABLE)
      .select('*')
      .eq('template_id', templateId)
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async saveMapping(templateId, placeholderId, fieldKey) {
    const { data, error } = await supabase
      .from(PLACEHOLDERS_TABLE)
      .update({
        mapping_type: 'portal_field',
        source: fieldKey,
        manual_value: '',
        required: true,
        scope: 'order',
        status: 'mapped',
      })
      .eq('id', placeholderId)
      .eq('template_id', templateId)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },

  async saveManualInput(templateId, placeholderId) {
    const { data, error } = await supabase
      .from(PLACEHOLDERS_TABLE)
      .update({
        mapping_type: 'manual_input',
        source: '',
        manual_value: '',
        required: true,
        scope: 'order',
        status: 'manual_input',
      })
      .eq('id', placeholderId)
      .eq('template_id', templateId)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },

  async saveRepeatingItem(templateId, placeholderId, fieldKey, isBlock = false) {
    const { data, error } = await supabase
      .from(PLACEHOLDERS_TABLE)
      .update({
        mapping_type: isBlock ? 'repeating_block' : 'repeating_item',
        source: isBlock ? 'order.items' : fieldKey,
        manual_value: '',
        required: true,
        scope: 'order_line',
        is_repeatable: true,
        status: isBlock ? 'block' : 'mapped',
        metadata: {
          mappingScope: 'order_line',
          repeatingBlock: isBlock,
          itemFieldKey: isBlock ? '' : fieldKey,
        },
      })
      .eq('id', placeholderId)
      .eq('template_id', templateId)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },

  async clearMapping(templateId, placeholderId) {
    const { data, error } = await supabase
      .from(PLACEHOLDERS_TABLE)
      .update({
        mapping_type: 'dynamic',
        source: '',
        manual_value: '',
        required: true,
        scope: 'order',
        is_repeatable: false,
        status: 'missing_mapping',
      })
      .eq('id', placeholderId)
      .eq('template_id', templateId)
      .select('*')
      .single();
    if (error) throw error;
    return data;
  },
};
