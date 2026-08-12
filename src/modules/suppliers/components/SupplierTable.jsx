import React from 'react';

export function SupplierTable({ suppliers, onEdit, onDelete }) {
  if (!suppliers.length) return <div className="panel empty-state">No suppliers yet.</div>;
  return (
    <div className="panel table-wrap">
      <table className="premium-table">
        <thead>
          <tr>
            <th>Code</th>
            <th>Company</th>
            <th>Status</th>
            <th>Preferred</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((supplier) => (
            <tr key={supplier.id}>
              <td className="muted-cell">{supplier.supplierCode || '—'}</td>
              <td>
                <div className="table-title-cell">
                  <div className="primary-cell">{supplier.companyName}</div>
                  <div className="muted-cell">{supplier.contactName || supplier.email || 'Supplier profile'}</div>
                </div>
              </td>
              <td><span className="status-pill" data-tone={String(supplier.status ?? '').toLowerCase() === 'active' ? 'success' : 'neutral'}>{supplier.status || 'Inactive'}</span></td>
              <td>{supplier.preferred ? <span className="status-pill" data-tone="accent">Preferred</span> : <span className="muted-cell">No</span>}</td>
              <td className="row-actions">
                <button className="table-action-button secondary-button" type="button" onClick={() => onEdit(supplier)}>Edit</button>
                <button className="table-action-button danger-button" type="button" onClick={() => onDelete(supplier)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
