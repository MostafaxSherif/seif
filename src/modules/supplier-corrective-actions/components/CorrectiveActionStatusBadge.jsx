import React from 'react';
import { getCorrectiveActionStatusLabel } from '../constants/correctiveActionOptions.js';

const STATUS_TONES = {
  open: 'accent',
  in_progress: 'accent',
  waiting_supplier: 'warning',
  resolved: 'success',
  closed: 'success',
  cancelled: 'muted',
};

export function CorrectiveActionStatusBadge({ status }) {
  return (
    <span className="status-pill corrective-action-status-pill" data-tone={STATUS_TONES[status] || 'accent'}>
      {getCorrectiveActionStatusLabel(status)}
    </span>
  );
}
