import React from 'react';

export function TemplateStatusBadge({ active, scanStatus }) {
  const label = active ? (scanStatus || 'Active') : 'Inactive';
  return <span className={active ? 'status-pill' : 'status-pill status-pill-muted'}>{label}</span>;
}

