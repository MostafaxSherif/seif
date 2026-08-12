import { supplierEvaluationRepository } from '../data/supplierEvaluationRepository.js';
import { deriveEvaluationPayload } from '../utils/supplierScoring.js';

function clean(value) {
  return String(value ?? '').trim();
}

export const supplierEvaluationService = {
  listSuppliers: () => supplierEvaluationRepository.loadSuppliersWithWorkload(),

  async loadSupplier(supplierName) {
    return supplierEvaluationRepository.loadSupplierContext(supplierName);
  },

  async loadEvaluation(orderId) {
    return supplierEvaluationRepository.getEvaluationByOrderId(orderId);
  },

  async saveEvaluation(evaluation) {
    const payload = deriveEvaluationPayload({
      ...evaluation,
      supplierNameSnapshot: clean(evaluation.supplierNameSnapshot),
      overallComment: clean(evaluation.overallComment),
    });
    return supplierEvaluationRepository.saveEvaluation(payload);
  },
};

