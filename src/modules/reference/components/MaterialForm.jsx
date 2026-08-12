import React, { useEffect, useState } from 'react';

const emptyMaterial = {
  materialCode: '',
  manufactureDescription: '',
  supplierDescription: '',
  supplierName: '',
  unit: '',
  itemGroup: '',
  category: '',
  status: 'Active',
  active: true,
};

// Edit this file to add, remove, or reorder material form fields.
export function MaterialForm({ material, onSave, onCancel, busy, errors = {} }) {
  const [form, setForm] = useState(emptyMaterial);
  useEffect(() => setForm(material ? { ...emptyMaterial, ...material } : emptyMaterial), [material]);
  const set = (name, value) => setForm((old) => ({ ...old, [name]: value }));

  return (
    <form className="panel reference-form" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <div className="form-grid">
        <label>Material Code<input value={form.materialCode} onChange={(e) => set('materialCode', e.target.value)} required />{errors.materialCode && <span className="error-text">{errors.materialCode}</span>}</label>
        <label>Status<select value={form.status} onChange={(e) => set('status', e.target.value)}><option>Active</option><option>Inactive</option></select></label>
        <label className="span-2">Manufacture Description<input value={form.manufactureDescription} onChange={(e) => set('manufactureDescription', e.target.value)} required />{errors.manufactureDescription && <span className="error-text">{errors.manufactureDescription}</span>}</label>
        <label className="span-2">Supplier Description<input value={form.supplierDescription} onChange={(e) => set('supplierDescription', e.target.value)} /></label>
        <label>Supplier Name<input value={form.supplierName} onChange={(e) => set('supplierName', e.target.value)} /></label>
        <label>Unit<input value={form.unit} onChange={(e) => set('unit', e.target.value)} /></label>
        <label>Item Group<input value={form.itemGroup} onChange={(e) => set('itemGroup', e.target.value)} /></label>
        <label>Category<input value={form.category} onChange={(e) => set('category', e.target.value)} /></label>
        <label className="checkbox-row"><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} /> Active</label>
      </div>
      <div className="action-row"><button type="button" onClick={onCancel}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save Material'}</button></div>
    </form>
  );
}

