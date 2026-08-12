import React from 'react';
import { OrderItemRow } from './OrderItemRow.jsx';

export function OrderItemsEditor({ lines, materials, units, onAdd, onChange, onRemove, errors = {} }) {
  return (
    <div className="order-items-panel">
      <div className="items-toolbar">
        <p>Use real materials and units from the reference data.</p>
        <button type="button" className="secondary-button" onClick={onAdd}>Add Line</button>
      </div>
      <div className="table-wrap">
        <table className="order-items-table">
          <thead><tr><th>#</th><th>Material</th><th>Quantity</th><th>Unit</th><th>Unit Price</th><th>Currency</th><th>Line Total</th><th>Delivery Date</th><th>Actions</th></tr></thead>
          <tbody>
            {lines.map((line, index) => (
              <OrderItemRow
                key={line.rowKey}
                line={line}
                index={index}
                materials={materials}
                units={units}
                onChange={onChange}
                onRemove={onRemove}
                errors={errors[`line_${index}`] || {}}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
