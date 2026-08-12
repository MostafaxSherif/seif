import { describe, expect, it } from 'vitest';
import { fromCorrectiveActionRow, toCorrectiveActionWriteDb } from './correctiveActionMapper.js';

describe('correctiveActionMapper', () => {
  it('maps db rows to app rows and validates UUID writes', () => {
    const mapped = fromCorrectiveActionRow({
      id: 'ca-1',
      supplier_name_snapshot: 'Supplier Alpha',
      order_id: 'order-1',
      evaluation_id: 'eval-1',
      title: 'Issue',
      issue_category: 'quality',
      description: '',
      severity: 'medium',
      assigned_to: 'profile-1',
      due_date: '2026-08-01',
      status: 'open',
      resolution_notes: '',
      closed_at: null,
      created_by: 'profile-1',
      created_at: '2026-08-01T00:00:00.000Z',
      updated_at: '2026-08-01T00:00:00.000Z',
    }, { ordersById: {}, evaluationsById: {}, profilesById: {} });

    expect(mapped.supplierNameSnapshot).toBe('Supplier Alpha');
    expect(() => toCorrectiveActionWriteDb({ assignedTo: 'Seif', orderId: '11111111-1111-4111-8111-111111111111', evaluationId: '22222222-2222-4222-8222-222222222222', createdBy: '33333333-3333-4333-8333-333333333333' })).toThrow('Invalid UUID for assignedTo.');
  });
});
