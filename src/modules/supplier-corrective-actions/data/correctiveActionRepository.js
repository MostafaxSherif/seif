import { supabase } from '../../../lib/supabase.js';
import { fromCorrectiveActionRow, toCorrectiveActionWriteDb } from './correctiveActionMapper.js';
import { isCorrectiveActionOverdue } from '../utils/correctiveActionCalculations.js';

async function loadLookups(actions = []) {
  const orderIds = [...new Set(actions.map((item) => item.order_id).filter(Boolean))];
  const evaluationIds = [...new Set(actions.map((item) => item.evaluation_id).filter(Boolean))];
  const profileIds = [...new Set(actions.flatMap((item) => [item.assigned_to, item.created_by]).filter(Boolean))];

  const [ordersRes, evaluationsRes, profilesRes] = await Promise.all([
    orderIds.length
      ? supabase.from('orders').select('id, order_number, supplier_name, issuing_date').in('id', orderIds)
      : Promise.resolve({ data: [] }),
    evaluationIds.length
      ? supabase.from('supplier_order_evaluations').select('id, evaluation_status, overall_score, supplier_name_snapshot, order_id').in('id', evaluationIds)
      : Promise.resolve({ data: [] }),
    profileIds.length
      ? supabase.from('profiles').select('id, full_name').in('id', profileIds)
      : Promise.resolve({ data: [] }),
  ]);

  if (ordersRes.error) throw ordersRes.error;
  if (evaluationsRes.error) throw evaluationsRes.error;
  if (profilesRes.error) throw profilesRes.error;

  return {
    ordersById: Object.fromEntries((ordersRes.data ?? []).map((row) => [row.id, row])),
    evaluationsById: Object.fromEntries((evaluationsRes.data ?? []).map((row) => [row.id, row])),
    profilesById: Object.fromEntries((profilesRes.data ?? []).map((row) => [row.id, row])),
  };
}

export const correctiveActionRepository = {
  async loadFormLookups() {
    const [{ data: suppliers, error: supplierError }, { data: orders, error: orderError }, { data: evaluations, error: evaluationError }, { data: profiles, error: profileError }] = await Promise.all([
      supabase.from('suppliers').select('id, company_name, supplier_code').order('company_name'),
      supabase.from('orders').select('id, order_number, supplier_name, issuing_date').order('issuing_date', { ascending: false }),
      supabase.from('supplier_order_evaluations').select('id, order_id, supplier_name_snapshot, evaluation_status, overall_score, created_at').order('created_at', { ascending: false }),
      supabase.from('profiles').select('id, full_name, email').order('full_name'),
    ]);

    if (supplierError) throw supplierError;
    if (orderError) throw orderError;
    if (evaluationError) throw evaluationError;
    if (profileError) throw profileError;

    return {
      suppliers: (suppliers ?? []).map((row) => row.company_name).filter(Boolean),
      orders: orders ?? [],
      evaluations: evaluations ?? [],
      profiles: profiles ?? [],
    };
  },

  async listActions() {
    const { data, error } = await supabase
      .from('supplier_corrective_actions')
      .select('*')
      .order('updated_at', { ascending: false });
    if (error) throw error;
    const lookups = await loadLookups(data ?? []);
    return (data ?? []).map((row) => fromCorrectiveActionRow({ ...row, isOverdue: isCorrectiveActionOverdue(fromCorrectiveActionRow(row, lookups)) }, lookups));
  },

  async getActionById(actionId) {
    const { data, error } = await supabase
      .from('supplier_corrective_actions')
      .select('*')
      .eq('id', actionId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const lookups = await loadLookups([data]);
    return fromCorrectiveActionRow({ ...data, isOverdue: isCorrectiveActionOverdue(fromCorrectiveActionRow(data, lookups)) }, lookups);
  },

  async saveAction(action) {
    const row = toCorrectiveActionWriteDb(action);
    const query = action.id
      ? supabase.from('supplier_corrective_actions').update(row).eq('id', action.id)
      : supabase.from('supplier_corrective_actions').insert(row);
    const { data, error } = await query.select('*').single();
    if (error) throw error;
    return this.getActionById(data.id);
  },

  async deleteAction(actionId) {
    const { error } = await supabase.from('supplier_corrective_actions').delete().eq('id', actionId);
    if (error) throw error;
  },
};
