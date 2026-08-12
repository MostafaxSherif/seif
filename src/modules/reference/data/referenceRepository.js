import { supabase } from '../../../lib/supabase.js';
import { buildReferenceMapper } from './referenceMapper.js';

const configs = {
  units: { table: 'units', valueKey: 'unit_name' },
  deliveryTerms: { table: 'delivery_terms', valueKey: 'delivery_term' },
  statusValues: { table: 'status_values', valueKey: 'status_value' },
};

function makeRepository({ table, valueKey }) {
  const { fromDb, toDb } = buildReferenceMapper({ valueKey });
  return {
    async list() {
      const { data, error } = await supabase.from(table).select('*').order('display_order', { ascending: true }).order(valueKey);
      if (error) throw error;
      return (data ?? []).map(fromDb);
    },
    async create(item) {
      const { data, error } = await supabase.from(table).insert(toDb(item)).select('*').single();
      if (error) throw error;
      return fromDb(data);
    },
    async update(id, item) {
      const { data, error } = await supabase.from(table).update(toDb(item)).eq('id', id).select('*').single();
      if (error) throw error;
      return fromDb(data);
    },
    async remove(id) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
    },
  };
}

export const referenceRepository = {
  units: makeRepository(configs.units),
  deliveryTerms: makeRepository(configs.deliveryTerms),
  statusValues: makeRepository(configs.statusValues),
};

