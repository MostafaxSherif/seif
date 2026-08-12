import React, { useEffect, useMemo, useState } from 'react';
import { ReferenceTabs } from './components/ReferenceTabs.jsx';
import { MaterialFilters } from './components/MaterialFilters.jsx';
import { MaterialForm } from './components/MaterialForm.jsx';
import { MaterialsTable } from './components/MaterialsTable.jsx';
import { ReferenceListEditor } from './components/ReferenceListEditor.jsx';
import { materialService } from './services/materialService.js';
import { createReferenceService } from './services/referenceService.js';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

const referenceServices = {
  units: createReferenceService('units'),
  deliveryTerms: createReferenceService('deliveryTerms'),
  statusValues: createReferenceService('statusValues'),
};

// ReferenceManagementPage owns page-level state only.
export function ReferenceManagementPage() {
  const [tab, setTab] = useState('materials');
  const [materials, setMaterials] = useState([]);
  const [materialQuery, setMaterialQuery] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [materialEditing, setMaterialEditing] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [referenceItems, setReferenceItems] = useState({ units: [], deliveryTerms: [], statusValues: [] });
  const [referenceLoading, setReferenceLoading] = useState({ units: true, deliveryTerms: true, statusValues: true });
  const [referenceErrors, setReferenceErrors] = useState({ units: '', deliveryTerms: '', statusValues: '' });

  async function refreshMaterials() {
    setLoading(true); setError('');
    try { setMaterials(await materialService.list()); }
    catch (err) { setError(err.message || 'Failed to load materials.'); }
    finally { setLoading(false); }
  }

  async function refreshReference(key) {
    setReferenceLoading((old) => ({ ...old, [key]: true }));
    setReferenceErrors((old) => ({ ...old, [key]: '' }));
    try {
      const rows = await referenceServices[key].list();
      setReferenceItems((old) => ({ ...old, [key]: rows }));
    }
    catch (err) { setReferenceErrors((old) => ({ ...old, [key]: err.message || `Failed to load ${key}.` })); }
    finally { setReferenceLoading((old) => ({ ...old, [key]: false })); }
  }

  useEffect(() => {
    refreshMaterials();
    refreshReference('units');
    refreshReference('deliveryTerms');
    refreshReference('statusValues');
  }, []);

  const visibleMaterials = useMemo(() => {
    const filtered = materials.filter((row) => showInactive || row.active);
    return filtered.filter((row) => materialService.matchesQuery(row, materialQuery));
  }, [materials, materialQuery, showInactive]);

  async function saveMaterial(form) {
    setBusy(true); setError(''); setValidationErrors({});
    try {
      const saved = await materialService.save({ ...form, id: materialEditing?.id }, materials);
      setMaterials((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)]);
      setMaterialEditing(undefined);
    } catch (err) {
      if (err.details) setValidationErrors(err.details);
      else setError(err.message || 'Failed to save material.');
    } finally { setBusy(false); }
  }

  async function archiveMaterial(material) {
    if (!window.confirm(`${material.active ? 'Archive' : 'Restore'} ${material.materialCode}?`)) return;
    try {
      const saved = await materialService.archive(material);
      setMaterials((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)]);
    } catch (err) { setError(err.message || 'Failed to update material status.'); }
  }

  async function saveReference(key, form, existing) {
    const saved = await referenceServices[key].save(form, existing);
    setReferenceItems((old) => ({ ...old, [key]: [saved, ...old[key].filter((row) => row.id !== saved.id)] }));
  }

  async function deleteReference(key, id) {
    if (!window.confirm('Delete this reference item?')) return;
    try {
      await referenceServices[key].remove(id);
      setReferenceItems((old) => ({ ...old, [key]: old[key].filter((row) => row.id !== id) }));
    } catch (err) {
      setReferenceErrors((old) => ({ ...old, [key]: err.message || 'Delete failed.' }));
    }
  }

  return (
    <section className="reference-page">
      <PageHeader
        eyebrow="Reference Data"
        title="Reference Management"
        description="Materials, units, delivery terms, and status values."
        action={tab === 'materials' && materialEditing === undefined && <button className="primary-button" onClick={() => setMaterialEditing(null)}>Create Material</button>}
      />
      {error && <div className="error-banner">{error}</div>}
      <div className="reference-workspace">
        <ReferenceTabs value={tab} onChange={setTab} />
        {tab === 'materials' ? (
          <div className="reference-content-grid">
            {materialEditing !== undefined ? (
              <MaterialForm material={materialEditing} onSave={saveMaterial} onCancel={() => { setMaterialEditing(undefined); setValidationErrors({}); }} busy={busy} errors={validationErrors} />
            ) : (
              <>
                <MaterialFilters query={materialQuery} onQueryChange={setMaterialQuery} showInactive={showInactive} onShowInactiveChange={setShowInactive} />
                {loading ? <div className="panel loading-state">Loading materials…</div> : <MaterialsTable materials={visibleMaterials} onEdit={setMaterialEditing} onArchive={archiveMaterial} onRefresh={refreshMaterials} showInactive={showInactive} />}
              </>
            )}
          </div>
        ) : (
          <ReferenceListEditor
            title={tab === 'units' ? 'Units' : tab === 'deliveryTerms' ? 'Delivery Terms' : 'Status Values'}
            itemLabel={tab === 'units' ? 'Unit' : tab === 'deliveryTerms' ? 'Delivery Term' : 'Status Value'}
            valueLabel={tab === 'units' ? 'Unit name' : tab === 'deliveryTerms' ? 'Delivery term' : 'Status value'}
            items={referenceItems[tab]}
            loading={referenceLoading[tab]}
            error={referenceErrors[tab]}
            onSave={(form, existing) => saveReference(tab, form, existing)}
            onDelete={(id) => deleteReference(tab, id)}
            onRefresh={() => refreshReference(tab)}
          />
        )}
      </div>
    </section>
  );
}
