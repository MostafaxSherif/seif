import React, { useEffect, useMemo, useState } from 'react';
import { templateService } from './services/templateService.js';
import { TemplateUploadForm } from './components/TemplateUploadForm.jsx';
import { TemplateTable } from './components/TemplateTable.jsx';
import { TemplateDetails } from './components/TemplateDetails.jsx';
import { templateScanService } from './scanning/templateScanService.js';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../components/ui/PageHeader.jsx';

const allowedTypes = ['purchase-order', 'contract', 'supplier-letter', 'reference', 'other'];

export function DocumentTemplatesPage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);

  async function refresh() {
    setLoading(true); setError('');
    try { setTemplates(await templateService.list()); }
    catch (err) { setError(err.message || 'Failed to load templates.'); }
    finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, []);

  const visibleTemplates = useMemo(() => templates, [templates]);

  async function saveTemplate(form) {
    setBusy(true); setFormError('');
    try {
      const saved = await templateService.save({ ...form, existingTemplate: editing });
      setTemplates((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)]);
      setSelected(saved);
      setEditing(null);
    } catch (err) {
      if (err.details) setFormError(Object.values(err.details)[0] || 'Validation failed.');
      else setFormError(err.message || 'Failed to save template.');
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(template) {
    try {
      const saved = await templateService.setActive(template, !template.isActive);
      setTemplates((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)]);
      if (selected?.id === saved.id) setSelected(saved);
    } catch (err) {
      setError(err.message || 'Failed to update template.');
    }
  }

  async function downloadTemplate(template) {
    try {
      const signedUrl = await templateService.download(template);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.message || 'Failed to download template.');
    }
  }

  async function scanTemplate(template) {
    setBusy(true); setError('');
    try {
      const result = await templateScanService.scanTemplate(template);
      setTemplates((rows) => [result.template, ...rows.filter((row) => row.id !== result.template.id)]);
      setSelected(result.template);
    } catch (err) {
      setError(err.message || 'Failed to scan template.');
    } finally {
      setBusy(false);
    }
  }

  async function openTemplate(template) {
    setSelected(template);
    try {
      if (template.scanStatus === 'scanned' || template.placeholderCount > 0 || template.lastScannedAt) {
        const hydrated = await templateScanService.loadScanState(template.id);
        setSelected(hydrated.template);
      } else {
        setSelected(template);
      }
    } catch (err) {
      setError(err.message || 'Failed to load template scan state.');
    }
  }

  return (
    <section className="templates-page">
      <PageHeader
        eyebrow="Documents"
        title="Document Templates"
        description="Upload, version, activate, and download DOCX templates stored in Supabase Storage."
        action={<button className="primary-button" type="button" onClick={() => setEditing({})}>Upload Template</button>}
      />
      {error && <div className="error-banner">{error}</div>}
      <div className="documents-workspace">
        <TemplateUploadForm
          open={Boolean(editing)}
          template={editing}
          onSave={(form) => saveTemplate({ ...form, mode: editing?.id ? 'replace' : 'new' })}
          onCancel={() => { setEditing(null); setFormError(''); }}
          busy={busy}
          error={formError}
          allowedTypes={allowedTypes}
        />
        <div className="documents-dashboard-grid">
          <div className="documents-main-column">
            {loading ? <div className="panel loading-state">Loading templates…</div> : <TemplateTable templates={visibleTemplates} onOpen={openTemplate} onEdit={(template, mode) => mode === 'scan' ? scanTemplate(template) : setEditing(template)} onToggleActive={toggleActive} onDownload={downloadTemplate} onGenerate={(template) => navigate(`/document-generation?templateId=${template.id}`)} />}
          </div>
          <div className="documents-side-column">
            <TemplateDetails template={selected} />
          </div>
        </div>
      </div>
    </section>
  );
}
