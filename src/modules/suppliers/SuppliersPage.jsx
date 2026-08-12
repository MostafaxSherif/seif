import React, { useEffect, useState } from 'react';
import { SupplierForm } from './components/SupplierForm.jsx';
import { SupplierTable } from './components/SupplierTable.jsx';
import { supplierService } from './supplierService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

// SuppliersPage owns page-level state only. React keeps event handlers attached;
// there is no root.innerHTML replacement and no manual DOM lifecycle to debug.
export function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [editing, setEditing] = useState(undefined); // undefined=list, null=new, object=edit
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function refresh() {
    setLoading(true); setError('');
    try { setSuppliers(await supplierService.list()); }
    catch (err) { setError(err.message || 'Failed to load suppliers.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, []);

  async function saveSupplier(form) {
    setBusy(true); setError('');
    try {
      const saved = await supplierService.save({ ...form, id: editing?.id }, suppliers);
      setSuppliers((rows) => {
        const without = rows.filter((row) => row.id !== saved.id);
        return [saved, ...without];
      });
      setEditing(undefined);
    } catch (err) { setError(err.message || 'Failed to save supplier.'); }
    finally { setBusy(false); }
  }

  async function deleteSupplier(supplier) {
    if (!window.confirm(`Delete ${supplier.companyName}?`)) return;
    try { await supplierService.remove(supplier.id); setSuppliers((rows) => rows.filter((row) => row.id !== supplier.id)); }
    catch (err) { setError(err.message || 'Failed to delete supplier.'); }
  }

  const summary = {
    total: suppliers.length,
    active: suppliers.filter((supplier) => String(supplier.status ?? '').toLowerCase() === 'active').length,
    preferred: suppliers.filter((supplier) => supplier.preferred).length,
  };

  return (
    <section className="supplier-list-page">
      <PageHeader
        eyebrow="Supplier Directory"
        title="Suppliers"
        description="Supplier directory and profile management."
        action={editing === undefined && <button className="primary-button" onClick={() => setEditing(null)}>Create Supplier</button>}
      />
      {error && <div className="error-banner">{error}</div>}
      {editing !== undefined ? (
        <SupplierForm supplier={editing} onSave={saveSupplier} onCancel={() => setEditing(undefined)} busy={busy} />
      ) : loading ? (
        <div className="panel loading-state">Loading suppliers…</div>
      ) : (
        <div className="supplier-workspace">
          <div className="kpi-grid supplier-summary-strip">
            <div className="kpi-card"><strong>Total Suppliers</strong><span>{summary.total}</span></div>
            <div className="kpi-card"><strong>Active Suppliers</strong><span>{summary.active}</span></div>
            <div className="kpi-card"><strong>Preferred Suppliers</strong><span>{summary.preferred}</span></div>
          </div>
          <div className="panel supplier-table-panel">
            <div className="section-heading">
              <div>
                <p className="section-kicker">Directory</p>
                <h2>Supplier Directory</h2>
              </div>
              <span className="muted-cell">{suppliers.length} records</span>
            </div>
            <SupplierTable suppliers={suppliers} onEdit={setEditing} onDelete={deleteSupplier} />
          </div>
        </div>
      )}
    </section>
  );
}
