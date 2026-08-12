import { supabase } from '../../../lib/supabase.js';
import { fromOrderDb } from '../../orders/data/orderMapper.js';
import { fromEvaluationRow } from '../../supplier-evaluation/data/supplierEvaluationMapper.js';
import { fromCorrectiveActionRow } from '../../supplier-corrective-actions/data/correctiveActionMapper.js';

async function loadCorrectiveActionLookups(actions = []) {
  const orderIds = [...new Set(actions.map((item) => item.order_id).filter(Boolean))];
  const evaluationIds = [...new Set(actions.map((item) => item.evaluation_id).filter(Boolean))];
  const profileIds = [...new Set(actions.flatMap((item) => [item.assigned_to, item.created_by]).filter(Boolean))];

  const [ordersRes, evaluationsRes, profilesRes] = await Promise.all([
    orderIds.length ? supabase.from('orders').select('id, order_number, supplier_name').in('id', orderIds) : Promise.resolve({ data: [] }),
    evaluationIds.length ? supabase.from('supplier_order_evaluations').select('id, order_id, evaluation_status, overall_score, supplier_name_snapshot').in('id', evaluationIds) : Promise.resolve({ data: [] }),
    profileIds.length ? supabase.from('profiles').select('id, full_name, email').in('id', profileIds) : Promise.resolve({ data: [] }),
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

export const procurementIntelligenceRepository = {
  async loadDashboardData() {
    const [{ data: orders, error: orderError }, { data: evaluations, error: evaluationError }, { data: actions, error: actionError }] = await Promise.all([
      supabase.from('orders').select('*, order_lines(*)').order('issuing_date', { ascending: false }).order('line_number', { foreignTable: 'order_lines', ascending: true }),
      supabase.from('supplier_order_evaluations').select('*, supplier_order_evaluation_lines!supplier_order_evaluation_lines_evaluation_id_fk(*)').order('created_at', { ascending: false }),
      supabase.from('supplier_corrective_actions').select('*').order('updated_at', { ascending: false }),
    ]);
    if (orderError) throw orderError;
    if (evaluationError) throw evaluationError;
    if (actionError) throw actionError;

    const actionLookups = await loadCorrectiveActionLookups(actions ?? []);

    return {
      orders: (orders ?? []).map((row) => fromOrderDb(row)),
      evaluations: (evaluations ?? []).map((row) => fromEvaluationRow(row)),
      correctiveActions: (actions ?? []).map((row) => fromCorrectiveActionRow(row, actionLookups)),
    };
  },
};
