import React from 'react';
import { PROCUREMENT_INTELLIGENCE_CURRENCIES, PROCUREMENT_INTELLIGENCE_DATE_RANGES } from '../constants/procurementIntelligenceOptions.js';

export function ProcurementFilters({ rangeKey, currency, supplierName, supplierOptions, onRangeChange, onCurrencyChange, onSupplierChange }) {
  return (
    <div className="panel analytics-controls procurement-filters">
      <label>
        Date Range
        <select value={rangeKey} onChange={(e) => onRangeChange?.(e.target.value)}>
          {PROCUREMENT_INTELLIGENCE_DATE_RANGES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </label>
      <label>
        Supplier
        <select value={supplierName} onChange={(e) => onSupplierChange?.(e.target.value)}>
          <option value="">All Suppliers</option>
          {supplierOptions.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <label>
        Currency
        <select value={currency} onChange={(e) => onCurrencyChange?.(e.target.value)}>
          <option value="">All Currencies</option>
          {PROCUREMENT_INTELLIGENCE_CURRENCIES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
    </div>
  );
}
