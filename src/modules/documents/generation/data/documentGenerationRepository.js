import { supabase } from '../../../../lib/supabase.js';
import { templateRepository } from '../../templates/data/templateRepository.js';
import { placeholderMappingRepository } from '../../templates/mapping/placeholderMappingRepository.js';

export const documentGenerationRepository = {
  listTemplates() {
    return templateRepository.list().then((rows) => rows.filter((row) => row.isActive));
  },

  getTemplate(id) {
    return templateRepository.list().then((rows) => rows.find((row) => row.id === id) ?? null);
  },

  listTemplatePlaceholders(templateId) {
    return placeholderMappingRepository.list(templateId);
  },

  async downloadTemplate(filePath) {
    const { data, error } = await supabase.storage.from('document-templates').download(filePath);
    if (error) throw error;
    return data;
  },
};
