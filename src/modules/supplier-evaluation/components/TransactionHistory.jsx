import React from 'react';
import { formatDate } from '../utils/evaluationCalculations.js';

export function TransactionHistory({ orders }) {
  if (!orders.length) {
    return (
      <div className="se-empty-state panel">
        <strong>No transaction history</strong>
        <span>Supplier order transactions will appear here.</span>
      </div>
    );
  }

  return (
    <div className="se-table-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">History</p>
          <h2>Transaction History</h2>
        </div>
        <span className="record-count">{orders.length} records</span>
      </div>
      <div className="table-wrap">
        <table className="premium-table">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Supplier</th>
              <th>Issuing Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="primary-cell">{order.orderNumber}</td>
                <td>{order.supplierName}</td>
                <td className="muted-cell">{formatDate(order.issuingDate)}</td>
                <td>{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
