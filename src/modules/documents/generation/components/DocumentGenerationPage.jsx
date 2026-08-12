import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { documentGenerationService } from '../services/documentGenerationService.js';
import { getPlaceholderKey, toDisplayLabel } from '../../shared/placeholderUtils.js';
import { PageHeader } from '../../../../components/ui/PageHeader.jsx';

function emptyItem() {
  return { id: crypto.randomUUID(), values: {} };
}

function isItemPlaceholder(row) {
  return row?.placeholderName === '#ITEMS' || /^ITEM_/.test(String(row?.placeholderName ?? '')) || row?.mappingMode === 'repeating_item' || row?.mappingMode === 'repeating_block';
}

function sanitizeFilenamePart(value) {
  return String(value ?? '')
    .trim()
    .replace(/[\/\\:*?"<>|]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function DocumentGenerationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [templates, setTemplates] = useState([]);
  const [templateId, setTemplateId] = useState(searchParams.get('templateId') || '');
  const [model, setModel] = useState(null);
  const [scalarValues, setScalarValues] = useState({});
  const [itemRows, setItemRows] = useState([]);
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [outputName, setOutputName] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    documentGenerationService.loadTemplates().then((rows) => {
      if (!active) return;
      setTemplates(rows);
      setLoading(false);
    }).catch((err) => {
      if (!active) return;
      setError(err.message || 'Failed to load templates.');
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!templateId) {
      setModel(null);
      setScalarValues({});
      setItemRows([]);
      return;
    }
    documentGenerationService.loadTemplate(templateId).then((next) => {
      setModel(next);
      const nextValues = {};
      for (const row of next.scalar) {
        nextValues[row.id] = '';
      }
      setScalarValues(nextValues);
      setItemRows(next.itemFields.length ? [emptyItem()] : []);
    }).catch((err) => setError(err.message || 'Failed to load template placeholders.'));
  }, [templateId]);

  useEffect(() => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (templateId) next.set('templateId', templateId); else next.delete('templateId');
      return next;
    }, { replace: true });
  }, [templateId, setSearchParams]);

  useEffect(() => () => { if (generatedUrl) URL.revokeObjectURL(generatedUrl); }, [generatedUrl]);

  const scalarRows = model?.scalar ?? [];
  const itemFields = model?.itemFields.filter((row) => row.placeholderName !== '#ITEMS') ?? [];
  const needsItems = (model?.itemFields.length ?? 0) > 0;
  const dateKeys = useMemo(() => new Set(scalarRows.filter(documentGenerationService.isDatePlaceholder).map((row) => row.id)), [scalarRows]);
  const scalarDisplayRows = scalarRows.filter((row) => !isItemPlaceholder(row));

  function updateScalar(key, value) {
    setScalarValues((current) => ({ ...current, [key]: value }));
  }

  function updateItem(itemId, key, value) {
    setItemRows((current) => current.map((item) => item.id === itemId ? { ...item, values: { ...item.values, [key]: value } } : item));
  }

  function addItem() {
    setItemRows((current) => [...current, emptyItem()]);
  }

  function removeItem(itemId) {
    setItemRows((current) => current.filter((item) => item.id !== itemId));
  }

  function buildDownloadFilename() {
    const orderNumber = sanitizeFilenamePart(scalarValues?.[scalarDisplayRows.find((row) => row.placeholderName === 'ORDER_NUMBER')?.id]);
    const supplierName = sanitizeFilenamePart(scalarValues?.[scalarDisplayRows.find((row) => row.placeholderName === 'SUPPLIER_NAME')?.id]);
    if (orderNumber && supplierName) return `${orderNumber} - ${supplierName}.docx`;
    if (orderNumber) return `${orderNumber}.docx`;
    if (supplierName) return `${supplierName}.docx`;
    return 'Purchase Order.docx';
  }

  async function generate() {
    if (!templateId) return;
    setBusy(true); setError('');
    try {
      const payloadScalarValues = Object.fromEntries(scalarDisplayRows.map((row) => [row.placeholderName, scalarValues[row.id] ?? '']));
      const payloadItems = itemRows.map((item) => Object.fromEntries(itemFields.map((row) => [row.placeholderName, item.values[row.id] ?? ''])));
      const generated = await documentGenerationService.generate({ templateId, scalarValues: payloadScalarValues, itemRows: payloadItems });
      if (generatedUrl) URL.revokeObjectURL(generatedUrl);
      const url = URL.createObjectURL(generated.blob);
      setGeneratedUrl(url);
      setOutputName(buildDownloadFilename());
      setResult(generated);
    } catch (err) {
      setError(err.message || 'Failed to generate document.');
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="panel loading-state">Loading document generation…</div>;

  return (
    <section className="generation-page">
      <PageHeader
        eyebrow="Documents"
        title="Generate DOCX"
        description="Fill the template fields manually, add item rows when needed, and download a generated DOCX in the browser."
      />
      {error && <div className="error-banner">{error}</div>}
      <div className="generation-layout">
        <div className="panel generation-panel generation-main-column">
          <div className="generation-template-picker">
            <label>
              Template
              <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                <option value="">Select a template</option>
                {templates.map((row) => <option key={row.id} value={row.id}>{row.templateName}</option>)}
              </select>
            </label>
          </div>
          {model && (
            <>
              <div className="form-section">
                <div className="section-heading">
                  <div>
                    <p className="section-kicker">Document Information</p>
                    <h2>Manual Fields</h2>
                  </div>
                </div>
                <div className="form-grid">
                  {scalarDisplayRows.map((row) => {
                    const isDate = dateKeys.has(row.id);
                    const placeholderKey = getPlaceholderKey(row);
                    if (!placeholderKey) throw new Error(`Placeholder row ${row.id} is missing placeholderName.`);
                    return (
                      <label key={row.id}>
                        <span>{toDisplayLabel(placeholderKey)}</span>
                        {isDate ? (
                          <input type="date" value={scalarValues[row.id] ?? ''} onChange={(e) => updateScalar(row.id, e.target.value)} />
                        ) : (
                          <input type="text" value={scalarValues[row.id] ?? ''} onChange={(e) => updateScalar(row.id, e.target.value)} />
                        )}
                      </label>
                    );
                  })}
                </div>
              </div>
              {needsItems && (
                <div className="form-section">
                  <div className="section-heading">
                    <div>
                      <p className="section-kicker">Items</p>
                      <h2>Manual Item Rows</h2>
                    </div>
                    <button className="secondary-button" type="button" onClick={addItem}>Add Item</button>
                  </div>
                  {itemRows.map((item, index) => (
                    <div className="item-card" key={item.id}>
                      <div className="section-heading">
                        <h3>Item {index + 1}</h3>
                        <button className="danger-button" type="button" onClick={() => removeItem(item.id)} disabled={itemRows.length === 1}>Remove</button>
                      </div>
                      <div className="form-grid">
                        {itemFields.map((row) => {
                          if (row.placeholderName === '#ITEMS') return null;
                          const isDate = /date/i.test(row.placeholderName);
                          const placeholderKey = getPlaceholderKey(row);
                          if (!placeholderKey) throw new Error(`Placeholder row ${row.id} is missing placeholderName.`);
                          return (
                            <label key={row.id}>
                              <span>{toDisplayLabel(placeholderKey)}</span>
                              {isDate ? (
                                <input type="date" value={item.values[row.id] ?? ''} onChange={(e) => updateItem(item.id, row.id, e.target.value)} />
                              ) : (
                                <input type="text" value={item.values[row.id] ?? ''} onChange={(e) => updateItem(item.id, row.id, e.target.value)} />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="generation-actions">
                <button className="primary-button" type="button" disabled={busy || !templateId} onClick={generate}>Generate DOCX</button>
              </div>
            </>
          )}
        </div>
        <aside className="panel generation-summary-panel">
          <p className="section-kicker">Template Snapshot</p>
          <div className="generation-summary">
            <div><strong>Template</strong><span>{model?.template?.templateName ?? '—'}</span></div>
            <div><strong>Scalar Fields</strong><span>{scalarRows.length}</span></div>
            <div><strong>Item Rows</strong><span>{itemRows.length}</span></div>
            <div><strong>Repeated Fields</strong><span>{itemFields.length}</span></div>
          </div>
          <p className="generation-note">Enter values in the manual fields above. Date placeholders use the native date picker for consistent formatting.</p>
        </aside>
      </div>
      {result && (
        <div className="panel generation-result">
          <div>
            <p className="section-kicker">Generated File</p>
            <h2>{outputName}</h2>
          </div>
          <a className="primary-button" href={generatedUrl} download={outputName}>Download DOCX</a>
        </div>
      )}
    </section>
  );
}
