import React from 'react';

export function ReferenceTabs({ value, onChange }) {
  return (
    <div className="reference-tabs panel">
      {[
        ['materials', 'Materials'],
        ['units', 'Units'],
        ['deliveryTerms', 'Delivery Terms'],
        ['statusValues', 'Status Values'],
      ].map(([key, label]) => (
        <button key={key} type="button" className={value === key ? 'tab-button active' : 'tab-button'} onClick={() => onChange(key)}>
          {label}
        </button>
      ))}
    </div>
  );
}

