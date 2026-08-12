import { supabase } from '../../../lib/supabase.js';
import { fromDb, toDb } from './supplierMapper.js';

// This file is the ONLY Suppliers file that talks directly to Supabase.
export const supplierRepository = {
  async list() {
    const { data, error } = await supabase.from('suppliers').select('*').order('company_name');
    if (error) throw error;
    return (data ?? []).map((row) => fromDb(row));
  },

  async create(supplier) {
    const { data, error } = await supabase.from('suppliers').insert(toDb(supplier)).select('*').single();
    if (error) throw error;
    return fromDb(data);
  },

  async update(id, supplier) {
    const { data, error } = await supabase.from('suppliers').update(toDb(supplier)).eq('id', id).select('*').single();
    if (error) throw error;
    return fromDb(data);
  },

  async remove(id) {
    const { error } = await supabase.from('suppliers').delete().eq('id', id);
    if (error) throw error;
  },
};
