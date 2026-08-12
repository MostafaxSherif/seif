import React, { useEffect, useMemo, useState } from 'react';
import { repeatingPlaceholderFieldCatalog, scalarPlaceholderFieldCatalog } from '../mapping/placeholderFieldCatalog.js';
import { placeholderMappingService } from '../mapping/placeholderMappingService.js';
import { PlaceholderMappingRow } from './PlaceholderMappingRow.jsx';

export function TemplatePlaceholderMapping({ template }) {
  const [placeholders, setPlaceholders] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState({});

  async function refresh() {
    if (!template?.id) return;
    setBusy(true); setError('');
    try {
      setPlaceholders(await placeholderMappingService.list(template.id));
      setPending({});
    } catch (err) {
      setError(err.message || 'Failed to load placeholder mappings.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { refresh(); }, [template?.id]);

  const options = useMemo(() => ({
    scalarFields: scalarPlaceholderFieldCatalog,
    repeatingFields: repeatingPlaceholderFieldCatalog,
  }), []);

  function selectField(placeholderId, fieldKey) {
    setPending((old) => ({ ...old, [placeholderId]: fieldKey }));
    setPlaceholders((rows) => rows.map((row) => row.id === placeholderId ? { ...row, pendingFieldKey: fieldKey } : row));
  }

  function selectType(placeholderId, mappingMode) {
    setPlaceholders((rows) => rows.map((row) => {
      if (row.id !== placeholderId) return row;
      if (mappingMode === 'unmapped') return { ...row, mappingMode, pendingFieldKey: '', mappedFieldKey: '', mappedFieldLabel: '' };
      if (mappingMode === 'manual_input') return { ...row, mappingMode, pendingFieldKey: '', mappedFieldKey: '', mappedFieldLabel: '' };
      if (mappingMode === 'repeating_item') return { ...row, mappingMode, pendingFieldKey: row.itemFieldKey || row.suggestionKey || '', mappedFieldKey: row.itemFieldKey || '', mappedFieldLabel: row.itemFieldLabel || '' };
      return { ...row, mappingMode, pendingFieldKey: row.mappedFieldKey || row.suggestionKey || '', mappedFieldKey: row.mappedFieldKey || '', mappedFieldLabel: row.mappedFieldLabel || '' };
    }));
    setPending((old) => ({ ...old, [placeholderId]: '' }));
  }

  async function saveMapping(placeholderId) {
    const row = placeholders.find((item) => item.id === placeholderId);
    if (!row) return;
    setBusy(true); setError('');
    try {
      let updated;
      if (row.mappingMode === 'manual_input') {
        updated = await placeholderMappingService.saveManualInput(template.id, placeholderId);
      } else if (row.mappingMode === 'repeating_block') {
        updated = await placeholderMappingService.saveRepeatingItem(template.id, placeholderId, '', true);
      } else if (row.mappingMode === 'repeating_item') {
        const key = row.pendingFieldKey || row.itemFieldKey || row.suggestionKey;
        if (!key) throw new Error('Select a repeating item field.');
        updated = await placeholderMappingService.saveRepeatingItem(template.id, placeholderId, key, false);
      } else if (row.mappingMode === 'portal_field') {
        const fieldKey = row.pendingFieldKey || pending[placeholderId];
        if (!fieldKey) throw new Error('Select a portal field.');
        updated = await placeholderMappingService.saveMapping(template.id, placeholderId, fieldKey);
      } else {
        throw new Error('Select a mapping type.');
      }
      setPlaceholders((rows) => rows.map((item) => item.id === placeholderId ? { ...updated, pendingFieldKey: '' } : item));
      setPending((old) => {
        const next = { ...old };
        delete next[placeholderId];
        return next;
      });
    } catch (err) {
      setError(err.message || 'Failed to save mapping.');
    } finally {
      setBusy(false);
    }
  }

  async function clearMapping(placeholderId) {
    setBusy(true); setError('');
    try {
      const updated = await placeholderMappingService.clearMapping(template.id, placeholderId);
      setPlaceholders((rows) => rows.map((row) => row.id === placeholderId ? { ...updated, pendingFieldKey: '' } : row));
      setPending((old) => {
        const next = { ...old };
        delete next[placeholderId];
        return next;
      });
    } catch (err) {
      setError(err.message || 'Failed to clear mapping.');
    } finally {
      setBusy(false);
    }
  }

  if (!template) return null;

  return (
    <div className="panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Mapping</p>
          <h2>Placeholder Mapping</h2>
        </div>
      </div>
      {error && <div className="error-banner">{error}</div>}
      {busy && <div className="helper-text">Updating mappings…</div>}
      {!placeholders.length ? (
        <div className="empty-state">No placeholders available for mapping.</div>
      ) : (
        <div className="table-wrap table-scroll mapping-table-wrap">
          <table className="mapping-table">
            <thead>
              <tr>
                <th>Placeholder</th>
                <th>Mapped Field</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {placeholders.map((placeholder) => (
                <PlaceholderMappingRow
                  key={placeholder.id}
                  placeholder={placeholder}
                  options={options}
                  onSelectField={selectField}
                  onSelectType={selectType}
                  onSave={saveMapping}
                  onClear={clearMapping}
                  saving={busy}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
