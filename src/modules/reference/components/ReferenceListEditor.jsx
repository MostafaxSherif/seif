import React, { useEffect, useState } from 'react';

const emptyItem = { value: '', status: 'Active', active: true, displayOrder: 0 };

// Reuse this editor for Units, Delivery Terms, and Status Values.
export function ReferenceListEditor({ title, itemLabel = 'Item', valueLabel = 'Value', items, loading, error, onSave, onDelete, onRefresh }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => { setEditing(null); setForm(emptyItem); setFormError(''); }, [title]);
  const set = (name, value) => setForm((old) => ({ ...old, [name]: value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setFormError('');
    try {
      await onSave({ ...form, id: editing?.id }, items);
      setEditing(null); setForm(emptyItem);
    } catch (err) {
      setFormError(err.details?.value || err.message || 'Save failed.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="panel">Loading {title.toLowerCase()}…</div>;
  return (
    <section className="reference-section">
      <div className="panel reference-toolbar">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Reference Data</p>
            <h2>{title}</h2>
          </div>
          <div className="toolbar-actions">
            <button className="secondary-button table-action-button" type="button" onClick={onRefresh}>Refresh</button>
            <button className="primary-button table-action-button" type="button" onClick={() => { setEditing({}); setForm(emptyItem); }}>Add {itemLabel}</button>
          </div>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      {(editing !== null) && (
        <form className="panel reference-form" onSubmit={submit}>
          <div className="form-grid">
            <label>{valueLabel}<input value={form.value} onChange={(e) => set('value', e.target.value)} required />{formError && <span className="error-text">{formError}</span>}</label>
            <label>Status<select value={form.status} onChange={(e) => set('status', e.target.value)}><option>Active</option><option>Inactive</option></select></label>
            <label>Display Order<input type="number" value={form.displayOrder} onChange={(e) => set('displayOrder', e.target.value)} min="0" /></label>
            <label className="checkbox-row"><input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} /> Active</label>
          </div>
          <div className="action-row">
            <button type="button" className="secondary-button" onClick={() => setEditing(null)}>Cancel</button>
            <button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save Item'}</button>
          </div>
        </form>
      )}
      <div className="panel table-wrap">
        <table className="premium-table">
          <thead><tr><th>Name</th><th>Status</th><th>Order</th><th>Actions</th></tr></thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className={!item.active ? 'muted-row' : ''}>
                <td>{item.label}</td>
                <td><span className="status-pill" data-tone={item.active ? 'success' : 'neutral'}>{item.active ? item.status : 'Inactive'}</span></td>
                <td>{item.displayOrder}</td>
                <td className="row-actions">
                  <button className="table-action-button secondary-button" type="button" onClick={() => { setEditing(item); setForm(item); setFormError(''); }}>Edit</button>
                  <button className="table-action-button danger-button" type="button" onClick={() => onDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!items.length && <div className="empty-state">No {title.toLowerCase()} yet.</div>}
      </div>
    </section>
  );
}
