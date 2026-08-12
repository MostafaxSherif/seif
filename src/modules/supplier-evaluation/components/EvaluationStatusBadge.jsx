import React from 'react';

const STATUS_TONES = {
  evaluated: 'success',
  needs_review: 'warning',
  pending: 'accent',
};

export function EvaluationStatusBadge({ status }) {
  const label = status === 'evaluated' ? 'Evaluated' : status === 'needs_review' ? 'Needs Review' : 'Pending';
  return (
    <span className="status-pill evaluation-status-badge" data-tone={STATUS_TONES[status] || 'accent'}>
      {label}
    </span>
  );
}
