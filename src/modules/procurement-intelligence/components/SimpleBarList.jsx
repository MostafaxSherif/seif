import React from 'react';

export function SimpleBarList({ rows, valueKey = 'amount', labelKey = 'name', suffix = '' }) {
  const max = Math.max(...rows.map((row) => Number(row[valueKey] ?? 0)), 0);
  if (!rows.length) {
    return (
      <div className="se-empty-state chart-empty-state">
        <strong>No data</strong>
        <span>No data available.</span>
      </div>
    );
  }

  return (
    <div className="simple-bar-list">
      {rows.map((row) => {
        const value = Number(row[valueKey] ?? 0);
        const width = max ? Math.max(4, (value / max) * 100) : 0;
        const formattedValue = Number.isFinite(value) ? `${value.toLocaleString()}${suffix}` : '—';
        return (
          <div key={`${row[labelKey]}-${row.currency ?? ''}`} className="simple-bar-row" title={`${row[labelKey]}: ${formattedValue}`}>
            <div className="simple-bar-label">{row[labelKey]}</div>
            <div className="simple-bar-track">
              <div className="simple-bar-fill" style={{ width: `${width}%` }} />
            </div>
            <div className="simple-bar-value">{formattedValue}</div>
          </div>
        );
      })}
    </div>
  );
}
