import { supabase } from '../../../lib/supabase.js';
import { fromOrderDb, fromOrderLineDb, toOrderDb, toOrderLineDb } from './orderMapper.js';

// This file is the only place Orders talks directly to Supabase.
export const orderRepository = {
  async list({ query = '', status = '', archived = false } = {}) {
    let request = supabase
      .from('orders')
      .select('*, order_lines(*)')
      .eq('archived', archived)
      .order('issuing_date', { ascending: false })
      .order('line_number', { foreignTable: 'order_lines', ascending: true });
    const search = query.trim();
    if (search) {
      request = request.or([
        `order_number.ilike.%${search}%`,
        `supplier_name.ilike.%${search}%`,
        `delivery_term.ilike.%${search}%`,
        `status.ilike.%${search}%`,
        `notes.ilike.%${search}%`,
      ].join(','));
    }
    if (status) request = request.eq('status', status);
    const { data, error } = await request;
    if (error) throw error;
    return (data ?? []).map((row) => fromOrderDb(row));
  },

  async getById(id) {
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*, order_lines(*)')
      .eq('id', id)
      .order('line_number', { foreignTable: 'order_lines', ascending: true })
      .single();
    if (orderError) throw orderError;
    return fromOrderDb(orderData);
  },

  async create(order) {
    const { lines = [], ...header } = order;
    const { data: savedOrder, error: orderError } = await supabase.from('orders').insert(toOrderDb(header)).select('*').single();
    if (orderError) throw orderError;
    const payload = lines.map((line) => toOrderLineDb(savedOrder.id, line));
    if (payload.length) {
      const { error: lineError } = await supabase.from('order_lines').insert(payload);
      if (lineError) throw lineError;
    }
    return this.getById(savedOrder.id);
  },

  async update(id, order) {
    const { lines = [], ...header } = order;
    const { data: savedOrder, error: orderError } = await supabase.from('orders').update(toOrderDb(header)).eq('id', id).select('*').single();
    if (orderError) throw orderError;
    const { error: deleteError } = await supabase.from('order_lines').delete().eq('order_id', id);
    if (deleteError) throw deleteError;
    const payload = lines.map((line) => toOrderLineDb(savedOrder.id, line));
    if (payload.length) {
      const { error: lineError } = await supabase.from('order_lines').insert(payload);
      if (lineError) throw lineError;
    }
    return this.getById(savedOrder.id);
  },

  async archive(id, archived) {
    const { data, error } = await supabase.from('orders').update({ archived, status: archived ? 'Archived' : 'Draft' }).eq('id', id).select('*').single();
    if (error) throw error;
    return fromOrderDb(data);
  },
};
