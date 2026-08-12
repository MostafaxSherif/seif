import React from 'react';
import { correctiveActionIssueCategories, correctiveActionSeverities, correctiveActionStatuses } from '../constants/correctiveActionOptions.js';

export function CorrectiveActionFilters({ filters, suppliers, onChange, onClear }) {
  return (
    <div className="panel corrective-action-filters">
      <label>
        Supplier
        <select value={filters.supplierName} onChange={(e) => onChange('supplierName', e.target.value)}>
          <option value="">All suppliers</option>
          {suppliers.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </label>
      <label>
        Status
        <select value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
          <option value="">All statuses</option>
          {correctiveActionStatuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <label>
        Severity
        <select value={filters.severity} onChange={(e) => onChange('severity', e.target.value)}>
          <option value="">All severities</option>
          {correctiveActionSeverities.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <label>
        Issue Category
        <select value={filters.issueCategory} onChange={(e) => onChange('issueCategory', e.target.value)}>
          <option value="">All categories</option>
          {correctiveActionIssueCategories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <label className="checkbox-row corrective-action-overdue-filter">
        <input type="checkbox" checked={filters.overdueOnly} onChange={(e) => onChange('overdueOnly', e.target.checked)} />
        Overdue only
      </label>
      <div className="toolbar-actions corrective-action-clear">
        <button type="button" className="secondary-button table-action-button" onClick={onClear}>Clear</button>
      </div>
    </div>
  );
}
