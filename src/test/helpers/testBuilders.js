export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function buildOrderLine(overrides = {}) {
  return {
    id: 'line-1',
    lineNumber: 1,
    materialId: 'material-1',
    materialCode: 'M001',
    manufactureDescription: 'M001 desc',
    supplierDescription: '',
    supplierName: 'Supplier Alpha',
    quantity: 100,
    unit: 'KG',
    itemGroup: 'Group 1',
    category: 'Category 1',
    deliveryDate: '2026-07-10',
    unitPrice: 10,
    currency: 'EGP',
    ...overrides,
  };
}

export function buildEvaluation(overrides = {}) {
  return {
    id: 'eval-1',
    orderId: 'order-1',
    evaluatedBy: 'profile-1',
    supplierNameSnapshot: 'Supplier Alpha',
    evaluationStatus: 'evaluated',
    itemsStatus: 'correct',
    itemsComment: '',
    qualityPercentage: 100,
    qualityComment: '',
    deliveryPlaceStatus: 'compliant',
    deliveryPlaceComment: '',
    conditionsStatus: 'compliant',
    conditionsComment: '',
    packagingStatus: 'good',
    packagingComment: '',
    documentationStatus: 'complete_correct',
    documentationComment: '',
    expectedInvoiceValue: 100,
    actualInvoiceValue: 100,
    invoiceVariance: 0,
    invoiceVariancePercentage: 0,
    invoiceStatus: 'accurate',
    invoiceComment: '',
    overallComment: '',
    overallScore: 100,
    needsReview: false,
    evaluatedAt: '2026-08-01T00:00:00.000Z',
    createdAt: '2026-08-01T00:00:00.000Z',
    updatedAt: '2026-08-01T00:00:00.000Z',
    lines: [],
    ...overrides,
  };
}

export function buildCorrectiveAction(overrides = {}) {
  return {
    id: 'ca-1',
    supplierNameSnapshot: 'Supplier Alpha',
    orderId: 'order-1',
    evaluationId: 'eval-1',
    title: 'Issue',
    issueCategory: 'quality',
    description: '',
    severity: 'medium',
    assignedTo: 'profile-1',
    dueDate: '2026-08-01',
    status: 'open',
    resolutionNotes: '',
    closedAt: null,
    createdBy: 'profile-1',
    createdAt: '2026-08-01T00:00:00.000Z',
    updatedAt: '2026-08-01T00:00:00.000Z',
    ...overrides,
  };
}
