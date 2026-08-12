import React from 'react';
import { UtilityEmptyState } from '../../../components/ui/UtilityEmptyState.jsx';

export function SettingsMigrationShell() {
  return (
    <>
      <div className="settings-sections">
        <section className="form-section utility-form-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Data exchange</p>
              <h2>Excel import / export</h2>
            </div>
            <span className="status-pill" data-tone="warning">Pending migration</span>
          </div>
          <p className="generation-note">Bulk spreadsheet import and export settings from V1 will be restored here after migration.</p>
          <div className="form-grid">
            <label>
              Default export format
              <select disabled defaultValue="">
                <option value="">Available after migration</option>
              </select>
            </label>
            <label>
              Date format
              <select disabled defaultValue="">
                <option value="">Available after migration</option>
              </select>
            </label>
            <label className="span-2">
              Import template path
              <input type="text" disabled placeholder="Available after migration" />
            </label>
          </div>
          <div className="action-row action-row-spaced">
            <button type="button" className="secondary-button" disabled>Download template</button>
            <button type="button" className="primary-button" disabled>Save settings</button>
          </div>
        </section>

        <section className="form-section utility-form-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Workspace</p>
              <h2>Portal preferences</h2>
            </div>
            <span className="status-pill" data-tone="accent">Read-only preview</span>
          </div>
          <div className="form-grid compact-grid">
            <label className="checkbox-row">
              <input type="checkbox" disabled />
              Show migration notices on dashboard
            </label>
            <label className="checkbox-row">
              <input type="checkbox" disabled />
              Enable compact table density
            </label>
          </div>
        </section>

        <section className="form-section utility-form-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Connection</p>
              <h2>Database & services</h2>
            </div>
            <span className="status-pill" data-tone="success">Connected</span>
          </div>
          <div className="details-grid">
            <div>
              <strong>Supabase</strong>
              <span>Live connection via V2 auth layer</span>
            </div>
            <div>
              <strong>Schema</strong>
              <span>Preserved from V1 — no redesign</span>
            </div>
          </div>
        </section>
      </div>

      <div className="panel utility-info-panel">
        <UtilityEmptyState
          title="Settings module not yet migrated"
          message="This route is intentionally isolated and ready for module-by-module migration from V1."
          detail="Excel import/export workflows and editable preferences will activate once the V1 settings module is rebuilt in V2."
        />
      </div>
    </>
  );
}
