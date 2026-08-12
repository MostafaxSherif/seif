import React, { useEffect, useState } from 'react';

const emptySupplier = { supplierCode: '', companyName: '', address: '', status: 'Active', preferred: false, notes: '' };

// Edit this file when you want to add/remove/reorder fields in the Supplier form.
export function SupplierForm({ supplier, onSave, onCancel, busy }) {
  const [form, setForm] = useState(emptySupplier);

  useEffect(() => setForm(supplier ? { ...emptySupplier, ...supplier } : emptySupplier), [supplier]);
  const set = (name, value) => setForm((old) => ({ ...old, [name]: value }));

  return (
    <form className="panel supplier-form" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <div className="form-grid">
        <label>Company Name<input value={form.companyName} onChange={(e) => set('companyName', e.target.value)} required /></label>
        <label>Supplier Code<input value={form.supplierCode} onChange={(e) => set('supplierCode', e.target.value)} /></label>
        <label className="span-2">Full Address<input value={form.address} onChange={(e) => set('address', e.target.value)} /></label>
        <label>Status<select value={form.status} onChange={(e) => set('status', e.target.value)}><option>Active</option><option>Inactive</option></select></label>
        <label className="checkbox-row"><input type="checkbox" checked={form.preferred} onChange={(e) => set('preferred', e.target.checked)} /> Preferred supplier</label>
        <label className="span-2">Notes<textarea rows="4" value={form.notes} onChange={(e) => set('notes', e.target.value)} /></label>
      </div>
      <div className="action-row"><button type="button" onClick={onCancel}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save Supplier'}</button></div>
    </form>
  );
}
