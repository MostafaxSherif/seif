import React, { useEffect, useState } from 'react';

const empty = {
  templateName: '',
  documentType: '',
  file: null,
};

export function TemplateUploadForm({ open, template, onSave, onCancel, busy, error, allowedTypes }) {
  const [form, setForm] = useState(empty);

  useEffect(() => {
    setForm(template ? { templateName: template.templateName, documentType: template.documentType, file: null } : empty);
  }, [template, open]);

  if (!open) return null;

  const set = (name, value) => setForm((old) => ({ ...old, [name]: value }));

  return (
    <form className="panel template-form" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <div className="form-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Upload</p>
            <h2>{template ? 'Replace Template' : 'Upload Template'}</h2>
          </div>
        </div>
        <div className="form-grid">
          <label>Template Name<input value={form.templateName} onChange={(e) => set('templateName', e.target.value)} /></label>
          <label>Document Type
            <select value={form.documentType} onChange={(e) => set('documentType', e.target.value)}>
              <option value="">Select type</option>
              {allowedTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
          </label>
          <label className="span-2">DOCX File<input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(e) => set('file', e.target.files?.[0] ?? null)} /></label>
        </div>
        {error && <div className="error-banner">{error}</div>}
      </div>
      <div className="action-row action-row-spaced">
        <button type="button" className="secondary-button" onClick={onCancel}>Cancel</button>
        <button className="primary-button" disabled={busy}>{busy ? 'Saving…' : (template ? 'Save New Version' : 'Upload Template')}</button>
      </div>
    </form>
  );
}

