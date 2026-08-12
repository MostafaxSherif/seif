import { supplierEvaluationRepository } from '../data/supplierEvaluationRepository.js';
import { buildSupplierAnalyticsDataset, getDateRangeBounds } from './supplierAnalyticsCalculations.js';
import { mapRankingRows, mapSpendRankingRows } from './supplierAnalyticsMapper.js';

export const supplierAnalyticsService = {
  async loadDashboard({ rangeKey = 'all' } = {}) {
    const { suppliers, orders, evaluations } = await supplierEvaluationRepository.loadAnalyticsData();
    const dataset = buildSupplierAnalyticsDataset({ suppliers, orders, evaluations }, getDateRangeBounds(rangeKey));
    const performanceRanking = mapRankingRows(dataset.suppliersEvaluated);
    return { ...dataset, performanceRanking };
  },
  mapSpendRankingRows,
  getDateRangeBounds,
};
