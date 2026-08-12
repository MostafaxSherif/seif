import React from 'react';
import { COMMERCIAL_CURRENCIES } from '../constants/orderCommercialOptions.js';
import { calculateLineTotal, formatCommercialValue } from '../utils/orderCommercialCalculations.js';

export function OrderItemRow({ line, index, materials, units, onChange, onRemove, errors = {} }) {
  const lineTotal = calculateLineTotal(line);
  return (
    <tr className="order-line-row">
      <td className="line-number">{index + 1}</td>
      <td className="line-material">
        <select value={line.materialId ?? ''} onChange={(e) => onChange(index, 'materialId', e.target.value)}>
          <option value="">Select material</option>
          {materials.map((item) => <option key={item.id} value={item.id}>{item.materialCode} - {item.manufactureDescription}</option>)}
        </select>
        {errors.materialId && <div className="error-text">{errors.materialId}</div>}
      </td>
      <td className="line-quantity"><input value={line.quantity ?? ''} onChange={(e) => onChange(index, 'quantity', e.target.value)} type="number" min="0" step="0.0001" />{errors.quantity && <div className="error-text">{errors.quantity}</div>}</td>
      <td className="line-unit">
        <select value={line.unit ?? ''} onChange={(e) => onChange(index, 'unit', e.target.value)}>
          <option value="">Select unit</option>
          {units.map((item) => <option key={item.id} value={item.value}>{item.value}</option>)}
        </select>
        {errors.unit && <div className="error-text">{errors.unit}</div>}
      </td>
      <td className="line-price"><input value={line.unitPrice ?? ''} onChange={(e) => onChange(index, 'unitPrice', e.target.value)} type="number" min="0" step="0.0001" />{errors.unitPrice && <div className="error-text">{errors.unitPrice}</div>}</td>
      <td className="line-currency">
        <select value={line.currency ?? ''} onChange={(e) => onChange(index, 'currency', e.target.value)}>
          <option value="">Select currency</option>
          {COMMERCIAL_CURRENCIES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        {errors.currency && <div className="error-text">{errors.currency}</div>}
      </td>
      <td className="line-total">{formatCommercialValue(lineTotal.amount, lineTotal.currency)}</td>
      <td className="line-date"><input value={line.deliveryDate ?? ''} onChange={(e) => onChange(index, 'deliveryDate', e.target.value)} type="date" /></td>
      <td className="line-actions"><button type="button" className="danger-button" onClick={() => onRemove(index)}>Remove</button></td>
    </tr>
  );
}
