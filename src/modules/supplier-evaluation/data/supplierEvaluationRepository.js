import { supabase } from '../../../lib/supabase.js';
import { fromOrderDb } from '../../orders/data/orderMapper.js';
import { fromEvaluationRow, fromSupplierSummaryRow, toEvaluationLineWriteDb, toEvaluationWriteDb } from './supplierEvaluationMapper.js';

export const supplierEvaluationRepository = {
  async loadAnalyticsData() {
    const [{ data: suppliers, error: supplierError }, { data: orders, error: orderError }, { data: evaluations, error: evaluationError }] = await Promise.all([
      supabase.from('suppliers').select('id, supplier_code, company_name').order('company_name'),
      supabase.from('orders').select('*, order_lines(*)').eq('archived', false).order('issuing_date', { ascending: false }).order('line_number', { foreignTable: 'order_lines', ascending: true }),
      supabase.from('supplier_order_evaluations').select('*, supplier_order_evaluation_lines!supplier_order_evaluation_lines_evaluation_id_fk(*)').order('created_at', { ascending: false }),
    ]);
    if (supplierError) throw supplierError;
    if (orderError) throw orderError;
    if (evaluationError) throw evaluationError;
    return {
      suppliers: suppliers ?? [],
      orders: (orders ?? []).map((row) => fromOrderDb(row)),
      evaluations: (evaluations ?? []).map((row) => fromEvaluationRow(row)),
    };
  },

  async loadSuppliersWithWorkload() {
    const { suppliers, orders, evaluations } = await this.loadAnalyticsData();
    return suppliers.map((row) => fromSupplierSummaryRow(row, orders, evaluations));
  },

  async loadSupplierContext(supplierName) {
    const [{ data: suppliers, error: supplierError }, { data: orders, error: orderError }, { data: evaluations, error: evaluationError }] = await Promise.all([
      supabase.from('suppliers').select('id, supplier_code, company_name').eq('company_name', supplierName).maybeSingle(),
      supabase.from('orders').select('*, order_lines(*)').eq('supplier_name', supplierName).eq('archived', false).order('issuing_date', { ascending: false }).order('line_number', { foreignTable: 'order_lines', ascending: true }),
      supabase.from('supplier_order_evaluations').select('*, supplier_order_evaluation_lines!supplier_order_evaluation_lines_evaluation_id_fk(*)').eq('supplier_name_snapshot', supplierName).order('created_at', { ascending: false }),
    ]);
    if (supplierError) throw supplierError;
    if (orderError) throw orderError;
    if (evaluationError) throw evaluationError;
    return {
      supplier: suppliers,
      orders: (orders ?? []).map((row) => fromOrderDb(row)),
      evaluations: (evaluations ?? []).map((row) => fromEvaluationRow(row)),
    };
  },

  async getEvaluationByOrderId(orderId) {
    const { data, error } = await supabase
      .from('supplier_order_evaluations')
      .select('*, supplier_order_evaluation_lines!supplier_order_evaluation_lines_evaluation_id_fk(*)')
      .eq('order_id', orderId)
      .maybeSingle();
    if (error) throw error;
    return data ? fromEvaluationRow(data) : null;
  },

  async saveEvaluation(payload) {
    const { lines = [], ...evaluation } = payload;
    const row = toEvaluationWriteDb(evaluation);
    const { data, error } = await supabase
      .from('supplier_order_evaluations')
      .upsert(row, { onConflict: 'order_id' })
      .select('*, supplier_order_evaluation_lines!supplier_order_evaluation_lines_evaluation_id_fk(*)')
      .single();
    if (error) throw error;

    if (lines.length) {
      const { error: deleteError } = await supabase.from('supplier_order_evaluation_lines').delete().eq('evaluation_id', data.id);
      if (deleteError) throw deleteError;
      const lineRows = lines.map((line) => toEvaluationLineWriteDb(data.id, line));
      const { error: lineError } = await supabase.from('supplier_order_evaluation_lines').insert(lineRows);
      if (lineError) throw lineError;
    }
    return this.getEvaluationByOrderId(evaluation.orderId);
  },
};
