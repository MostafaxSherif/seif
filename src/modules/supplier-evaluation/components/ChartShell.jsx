import React from 'react';

export function ChartShell({ title, subtitle, children, empty }) {
  return (
    <div className="panel se-chart-panel chart-shell">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Analytics</p>
          <h2>{title}</h2>
          {subtitle ? <p className="generation-note">{subtitle}</p> : null}
        </div>
      </div>
      {empty ? (
        <div className="se-empty-state chart-empty-state">
          <strong>No data</strong>
          <span>{empty}</span>
        </div>
      ) : children}
    </div>
  );
}
