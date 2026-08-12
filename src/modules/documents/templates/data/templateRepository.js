import { supabase } from '../../../../lib/supabase.js';
import { fromTemplateDb, toTemplateDb } from './templateMapper.js';

const BUCKET = 'document-templates';

// This file is the only place Document Templates talks directly to Supabase.
export const templateRepository = {
  async list() {
    const { data, error } = await supabase
      .from('document_templates')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []).map(fromTemplateDb);
  },

  async create(record) {
    const { data, error } = await supabase.from('document_templates').insert(toTemplateDb(record)).select('*').single();
    if (error) throw error;
    return fromTemplateDb(data);
  },

  async update(id, record) {
    const { data, error } = await supabase.from('document_templates').update(toTemplateDb(record)).eq('id', id).select('*').single();
    if (error) throw error;
    return fromTemplateDb(data);
  },

  async uploadFile({ filePath, file }) {
    const { error } = await supabase.storage.from(BUCKET).upload(filePath, file, {
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      upsert: true,
    });
    if (error) throw error;
    return filePath;
  },

  async removeFile(filePath) {
    const { error } = await supabase.storage.from(BUCKET).remove([filePath]);
    if (error) throw error;
  },

  async createDownloadUrl(filePath) {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(filePath, 60);
    if (error) throw error;
    return data?.signedUrl ?? '';
  },

  async getPublicPath(filePath) {
    return `${BUCKET}/${filePath}`;
  },
};

