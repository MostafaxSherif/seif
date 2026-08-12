import { supabase } from '../../../lib/supabase.js';
import { fromMaterialDb, toMaterialDb } from './materialMapper.js';

// This file is the only place Materials talks directly to Supabase.
export const materialRepository = {
  async list({ query = '' } = {}) {
    let request = supabase.from('materials').select('*').order('manufacture_description');
    const search = query.trim();
    if (search) {
      request = request.or([
        `material_code.ilike.%${search}%`,
        `manufacture_description.ilike.%${search}%`,
        `supplier_description.ilike.%${search}%`,
        `supplier_name.ilike.%${search}%`,
        `unit.ilike.%${search}%`,
        `item_group.ilike.%${search}%`,
        `category.ilike.%${search}%`,
        `status.ilike.%${search}%`,
      ].join(','));
    }
    const { data, error } = await request;
    if (error) throw error;
    return (data ?? []).map(fromMaterialDb);
  },
  async create(material) {
    const { data, error } = await supabase.from('materials').insert(toMaterialDb(material)).select('*').single();
    if (error) throw error;
    return fromMaterialDb(data);
  },
  async update(id, material) {
    const { data, error } = await supabase.from('materials').update(toMaterialDb(material)).eq('id', id).select('*').single();
    if (error) throw error;
    return fromMaterialDb(data);
  },
  async archive(id) {
    const { data, error } = await supabase.from('materials').update({ active: false, status: 'Inactive', deleted_at: new Date().toISOString() }).eq('id', id).select('*').single();
    if (error) throw error;
    return fromMaterialDb(data);
  },
};

