import React from 'react';

export function OrderLineEvaluationTable({ lines, onChange }) {
  if (!lines.length) {
    return <div className="se-empty-state"><strong>No line items</strong><span>Order lines will appear here for quantity and delivery evaluation.</span></div>;
  }
  return (
    <div className="table-wrap">
      <table className="order-items-table premium-table">
        <thead><tr><th>#</th><th>Material</th><th>Description</th><th>Ordered</th><th>Received</th><th>Expected Date</th><th>Actual Date</th><th>Comment</th></tr></thead>
        <tbody>
          {lines.map((line, index) => (
            <tr key={line.rowKey || line.id || index} className="order-line-row">
              <td className="line-number">{line.lineNumberSnapshot}</td>
              <td className="line-material">{line.materialCodeSnapshot}</td>
              <td>{line.descriptionSnapshot}</td>
              <td className="line-quantity"><input type="number" step="0.0001" value={line.orderedQuantity ?? ''} readOnly /></td>
              <td className="line-quantity"><input type="number" step="0.0001" value={line.receivedQuantity ?? ''} onChange={(e) => onChange(index, 'receivedQuantity', e.target.value)} /></td>
              <td className="line-date"><input type="date" value={line.expectedDeliveryDate || ''} readOnly /></td>
              <td className="line-date"><input type="date" value={line.actualDeliveryDate || ''} onChange={(e) => onChange(index, 'actualDeliveryDate', e.target.value)} /></td>
              <td><input value={line.comment || ''} onChange={(e) => onChange(index, 'comment', e.target.value)} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

