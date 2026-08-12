import React from 'react';

export function MigrationStatusBadge({ tone = 'warning', label = 'Migration pending' }) {
  return <span className="status-pill" data-tone={tone}>{label}</span>;
}
