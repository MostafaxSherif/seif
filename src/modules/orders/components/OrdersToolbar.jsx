import React from 'react';

export function OrdersToolbar({ query, onQueryChange, status, onStatusChange, onCreate, statuses }) {
  return (
    <div className="panel orders-toolbar">
      <label className="control-group">
        Search orders
        <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Order number, supplier, notes..." />
      </label>
      <label className="control-group">
        Status
        <select value={status} onChange={(e) => onStatusChange(e.target.value)}>
          <option value="">All statuses</option>
          {statuses.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <div className="toolbar-actions">
        <button className="primary-button" type="button" onClick={onCreate}>Create Order</button>
      </div>
    </div>
  );
}
