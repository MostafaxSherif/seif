export const correctiveActionIssueCategories = [
  { value: 'quality', label: 'Quality' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'specification', label: 'Specification' },
  { value: 'packaging', label: 'Packaging' },
  { value: 'documentation', label: 'Documentation' },
  { value: 'invoice', label: 'Invoice' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'other', label: 'Other' },
];

export const correctiveActionSeverities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export const correctiveActionStatuses = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting_supplier', label: 'Waiting Supplier' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function getCorrectiveActionStatusLabel(status) {
  return correctiveActionStatuses.find((item) => item.value === status)?.label || 'Open';
}
