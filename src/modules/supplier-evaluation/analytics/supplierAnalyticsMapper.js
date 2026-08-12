import { getEvaluationRecommendation } from '../utils/supplierScoring.js';

export function mapRankingRows(rows = []) {
  return rows
    .map((row) => ({ ...row, recommendation: getEvaluationRecommendation(row.performanceScore) }))
    .sort((a, b) => {
      const scoreDelta = Number(b.performanceScore ?? -1) - Number(a.performanceScore ?? -1);
      if (scoreDelta !== 0) return scoreDelta;
      const evaluatedDelta = Number(b.evaluatedOrders ?? 0) - Number(a.evaluatedOrders ?? 0);
      if (evaluatedDelta !== 0) return evaluatedDelta;
      return String(a.supplierName).localeCompare(String(b.supplierName));
    });
}

export function mapSpendRankingRows(spendBySupplierByCurrency = new Map(), currency = '') {
  const rows = [];
  for (const [supplierName, currencyMap] of spendBySupplierByCurrency.entries()) {
    const amount = Number(currencyMap.get(currency) ?? 0);
    if (amount > 0) rows.push({ supplierName, amount });
  }
  return rows.sort((a, b) => b.amount - a.amount || a.supplierName.localeCompare(b.supplierName));
}

