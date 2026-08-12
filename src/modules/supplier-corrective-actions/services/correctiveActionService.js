import { correctiveActionRepository } from '../data/correctiveActionRepository.js';

function clean(value) {
  return String(value ?? '').trim();
}

function deriveClosedAt(status, currentValue) {
  if (status === 'closed') return currentValue || new Date().toISOString();
  return null;
}

export const correctiveActionService = {
  listActions: () => correctiveActionRepository.listActions(),
  loadAction: (actionId) => correctiveActionRepository.getActionById(actionId),
  loadFormLookups: () => correctiveActionRepository.loadFormLookups(),

  async saveAction(action, currentUserId) {
    const payload = {
      ...action,
      supplierNameSnapshot: clean(action.supplierNameSnapshot),
      title: clean(action.title),
      description: clean(action.description),
      resolutionNotes: clean(action.resolutionNotes),
      createdBy: action.createdBy || currentUserId,
      closedAt: deriveClosedAt(action.status, action.closedAt),
    };
    return correctiveActionRepository.saveAction(payload);
  },

  deleteAction: (actionId) => correctiveActionRepository.deleteAction(actionId),
};
