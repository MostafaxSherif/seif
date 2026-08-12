import { supplierEvaluationRepository } from '../data/supplierEvaluationRepository.js';

export const supplierPerformanceService = {
  loadSupplier: (supplierName) => supplierEvaluationRepository.loadSupplierContext(supplierName),
};

