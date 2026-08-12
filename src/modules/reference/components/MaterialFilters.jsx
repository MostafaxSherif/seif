import React from 'react';

export function MaterialFilters({ query, onQueryChange, showInactive, onShowInactiveChange }) {
  return (
    <div className="panel reference-filters">
      <label>
        Search materials
        <input value={query} onChange={(e) => onQueryChange(e.target.value)} placeholder="Code, description, supplier, unit, category..." />
      </label>
      <label className="checkbox-row">
        <input type="checkbox" checked={showInactive} onChange={(e) => onShowInactiveChange(e.target.checked)} />
        Show inactive materials
      </label>
    </div>
  );
}

