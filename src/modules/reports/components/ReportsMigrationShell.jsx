import React from 'react';
import { UtilityEmptyState } from '../../../components/ui/UtilityEmptyState.jsx';

const REPORT_ROWS = [
  { name: 'Procurement summary', scope: 'Orders, suppliers, spend', status: 'Pending migration' },
  { name: 'Supplier performance', scope: 'Evaluations, scores, trends', status: 'Pending migration' },
  { name: 'Order activity', scope: 'Status, aging, exceptions', status: 'Pending migration' },
  { name: 'Document exports', scope: 'Generated documents audit', status: 'Pending migration' },
];

export function ReportsMigrationShell() {
  return (
    <>
      <div className="utility-toolbar analytics-controls" aria-disabled="true">
        <label>
          Report type
          <select disabled defaultValue="">
            <option value="">Available after migration</option>
          </select>
        </label>
        <label>
          Date range
          <select disabled defaultValue="">
            <option value="">Available after migration</option>
          </select>
        </label>
        <label>
          Format
          <select disabled defaultValue="">
            <option value="">Available after migration</option>
          </select>
        </label>
        <div className="utility-toolbar-actions">
          <button type="button" className="secondary-button" disabled>Reset filters</button>
          <button type="button" className="primary-button" disabled>Export report</button>
        </div>
      </div>

      <div className="panel se-table-panel utility-table-panel">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Report catalog</p>
            <h2>Available reports</h2>
          </div>
          <span className="record-count">{REPORT_ROWS.length} planned</span>
        </div>
        <div className="table-wrap">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Report</th>
                <th>Scope</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {REPORT_ROWS.map((row) => (
                <tr key={row.name}>
                  <td className="primary-cell">{row.name}</td>
                  <td className="muted-cell">{row.scope}</td>
                  <td><span className="status-pill" data-tone="warning">{row.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel utility-info-panel">
        <UtilityEmptyState
          title="Reports module not yet migrated"
          message="This route is intentionally isolated and ready for module-by-module migration from V1."
          detail="Export controls and live report generation will activate once the V1 reports workflow is rebuilt in V2."
        />
      </div>
    </>
  );
}
