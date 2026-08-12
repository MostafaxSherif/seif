import React from 'react';

export function OrdersTable({ orders, onOpen, onEdit, onArchive }) {
  if (!orders.length) return <div className="panel empty-state orders-empty">No orders found.</div>;
  return (
    <div className="panel table-wrap orders-table-card">
      <table className="premium-table">
        <thead><tr><th>Order #</th><th>Supplier</th><th>Status</th><th>Issuing Date</th><th>Updated</th><th>Actions</th></tr></thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id} className={order.archived ? 'muted-row' : ''}>
              <td>
                <div className="table-title-cell">
                  <div className="primary-cell">{order.orderNumber}</div>
                  <div className="muted-cell">{order.deliveryTerm || '—'}</div>
                </div>
              </td>
              <td>
                <div className="table-title-cell">
                  <div className="primary-cell">{order.supplierName || '—'}</div>
                  <div className="muted-cell">{order.notes || 'Order summary'}</div>
                </div>
              </td>
              <td><span className="status-pill" data-tone="accent">{order.status}</span></td>
              <td>{order.issuingDate || '—'}</td>
              <td>{order.updatedAt ? new Date(order.updatedAt).toLocaleDateString() : '—'}</td>
              <td className="row-actions">
                <button className="table-action-button secondary-button" type="button" onClick={() => onOpen(order)}>Open</button>
                <button className="table-action-button secondary-button" type="button" onClick={() => onEdit(order)}>Edit</button>
                <button className="table-action-button danger-button" type="button" onClick={() => onArchive(order)}>{order.archived ? 'Restore' : 'Archive'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
