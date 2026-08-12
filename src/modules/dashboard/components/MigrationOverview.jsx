import React from 'react';

const MODULE_ROWS = [
  { module: 'Auth, shell & routing', status: 'Live', tone: 'success' },
  { module: 'Suppliers', status: 'Live', tone: 'success' },
  { module: 'Orders', status: 'Live', tone: 'success' },
  { module: 'Reference Management', status: 'Live', tone: 'success' },
  { module: 'Document Templates & Generation', status: 'Live', tone: 'success' },
  { module: 'Procurement Intelligence', status: 'Live', tone: 'success' },
  { module: 'Supplier Evaluation & Analytics', status: 'Live', tone: 'success' },
  { module: 'Supplier Corrective Actions', status: 'Live', tone: 'success' },
  { module: 'Reports', status: 'Migration pending', tone: 'warning' },
  { module: 'Settings', status: 'Migration pending', tone: 'warning' },
  { module: 'Contracts / Purchase Orders', status: 'Migration pending', tone: 'warning' },
  { module: 'Master Data', status: 'Migration pending', tone: 'warning' },
  { module: 'Procurement Analytics', status: 'Migration pending', tone: 'warning' },
];

const KPI_ITEMS = [
  { label: 'Live modules', value: '8', note: 'Fully migrated in V2' },
  { label: 'Pending migration', value: '5', note: 'Placeholder routes remain' },
  { label: 'Architecture', value: 'V2', note: 'Page → Service → Repository' },
];

export function MigrationOverview() {
  const liveCount = MODULE_ROWS.filter((row) => row.tone === 'success').length;
  const pendingCount = MODULE_ROWS.filter((row) => row.tone === 'warning').length;

  return (
    <>
      <div className="kpi-grid utility-kpi-strip">
        {KPI_ITEMS.map((item) => (
          <div className="kpi-card" key={item.label}>
            <span className="kpi-label">{item.label}</span>
            <strong className="kpi-value">{item.value}</strong>
            <span className="generation-note">{item.note}</span>
          </div>
        ))}
      </div>

      <div className="panel utility-summary-panel">
        <div className="utility-summary-copy">
          <p className="section-kicker">Migration status</p>
          <p><strong>{liveCount} modules live</strong> · Auth, shell, routing and Suppliers are separated into dedicated modules.</p>
          <p className="generation-note">{pendingCount} routes remain intentionally isolated for module-by-module migration from V1.</p>
        </div>
        <div className="utility-summary-badges">
          <span className="status-pill" data-tone="success">{liveCount} live</span>
          <span className="status-pill" data-tone="warning">{pendingCount} pending</span>
        </div>
      </div>

      <div className="panel se-table-panel utility-table-panel">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Module tracker</p>
            <h2>Migration progress</h2>
          </div>
          <span className="record-count">{MODULE_ROWS.length} modules</span>
        </div>
        <div className="table-wrap">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Module</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {MODULE_ROWS.map((row) => (
                <tr key={row.module}>
                  <td className="primary-cell">{row.module}</td>
                  <td><span className="status-pill" data-tone={row.tone}>{row.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
