import React from 'react';

export function CommercialCompleteness({ rows, completeOrders, incompleteOrders, completionPercent }) {
  return (
    <div className="panel table-wrap">
      <div className="generation-summary">
        <div><strong>Complete Orders</strong><span>{completeOrders}</span></div>
        <div><strong>Incomplete Orders</strong><span>{incompleteOrders}</span></div>
        <div><strong>Completion %</strong><span>{completionPercent ?? '—'}</span></div>
      </div>
      <table>
        <thead>
          <tr>
            <th>Order</th>
            <th>Supplier</th>
            <th>Missing Fields</th>
          </tr>
        </thead>
        <tbody>
          {rows.filter((row) => row.incomplete).map((row) => (
            <tr key={row.order.id}>
              <td>{row.order.orderNumber}</td>
              <td>{row.order.supplierName}</td>
              <td>{row.missingFields.join(', ') || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
