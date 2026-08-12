import React from 'react';

export function MaterialsTable({ materials, onEdit, onArchive, onRefresh, showInactive }) {
  if (!materials.length) return <div className="panel empty-state">No materials found.</div>;
  return (
    <div className="panel table-wrap">
      <table>
        <thead><tr><th>Code</th><th>Description</th><th>Supplier</th><th>Unit</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {materials.map((material) => (
            <tr key={material.id} className={!material.active ? 'muted-row' : ''}>
              <td>{material.materialCode}</td>
              <td>{material.manufactureDescription}</td>
              <td>{material.supplierName || '—'}</td>
              <td>{material.unit || '—'}</td>
              <td>{material.category || '—'}</td>
              <td>{material.active ? material.status : 'Inactive'}</td>
              <td><button onClick={() => onEdit(material)}>Edit</button> <button onClick={() => onArchive(material)}>{material.active ? 'Archive' : 'Restore'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="table-footer"><button type="button" onClick={onRefresh}>Refresh</button>{showInactive && <span>Showing inactive materials</span>}</div>
    </div>
  );
}

