import React from 'react';
import { EvaluationStatusBadge } from './EvaluationStatusBadge.jsx';

export function SupplierOrdersTable({ orders, evaluations, onOpenOrder }) {
  if (!orders.length) {
    return (
      <div className="se-empty-state panel">
        <strong>No orders for this supplier</strong>
        <span>Orders linked to this supplier will appear here for evaluation.</span>
      </div>
    );
  }

  const evaluationsByOrder = new Map(evaluations.map((item) => [item.orderId, item]));
  const pendingCount = orders.filter((order) => !evaluationsByOrder.get(order.id) || evaluationsByOrder.get(order.id)?.evaluationStatus === 'pending').length;

  return (
    <div className="se-table-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Operations</p>
          <h2>Pending Evaluations</h2>
        </div>
        <span className="record-count">{orders.length} orders · {pendingCount} pending</span>
      </div>
      <div className="table-wrap">
        <table className="premium-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Issuing Date</th>
              <th>Order Status</th>
              <th>Evaluation</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const evaluation = evaluationsByOrder.get(order.id);
              const evaluationStatus = evaluation?.evaluationStatus || 'pending';
              return (
                <tr key={order.id}>
                  <td className="primary-cell">{order.orderNumber}</td>
                  <td className="muted-cell">{order.issuingDate || '—'}</td>
                  <td>{order.status || '—'}</td>
                  <td><EvaluationStatusBadge status={evaluationStatus} /></td>
                  <td>
                    <div className="row-actions">
                      <button type="button" className="secondary-button table-action-button" onClick={() => onOpenOrder(order)}>
                        {evaluationStatus === 'pending' ? 'Evaluate' : 'Open'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
