import { SUPPLIER_SCORING_BANDS, SUPPLIER_SCORING_WEIGHTS } from '../constants/supplierScoringConfig.js';
import { absoluteVariance, toNumberOrNull } from './evaluationCalculations.js';

function clean(value) {
  return String(value ?? '').trim();
}

function average(values) {
  const eligible = values.filter((value) => value !== null && value !== undefined);
  if (!eligible.length) return null;
  return eligible.reduce((sum, value) => sum + value, 0) / eligible.length;
}

function bandScore(bands, value) {
  const amount = absoluteVariance(value);
  if (amount === null) return null;
  for (const band of bands) {
    if (amount <= band.max) return band.score;
  }
  return null;
}

function criterionWeight(key) {
  return SUPPLIER_SCORING_WEIGHTS[key] ?? 0;
}

function lineQuantityScore(line) {
  if (line.receivedQuantity === null || line.receivedQuantity === undefined || line.receivedQuantity === '') return null;
  return bandScore(SUPPLIER_SCORING_BANDS.quantity, line.quantityVariancePercentage);
}

function lineDeliveryScore(line) {
  if (!line.actualDeliveryDate) return null;
  return bandScore(SUPPLIER_SCORING_BANDS.deliveryTime, line.deliveryDaysVariance);
}

function criterionOutcome(score, weightedKey, exists) {
  const weight = criterionWeight(weightedKey);
  if (!exists) return { score: null, weight: 0, weightedWeight: 0 };
  return { score, weight, weightedWeight: weight };
}

function computeCriterionScores(evaluation) {
  const lineQuantityScores = (evaluation.lines ?? []).map((line) => lineQuantityScore(line));
  const lineDeliveryScores = (evaluation.lines ?? []).map((line) => lineDeliveryScore(line));

  const itemsScore = (() => {
    switch (clean(evaluation.itemsStatus)) {
      case 'correct': return 100;
      case 'partial_issue': return 60;
      case 'wrong': return 0;
      default: return null;
    }
  })();

  const qualityScore = toNumberOrNull(evaluation.qualityPercentage);
  const deliveryPlaceScore = (() => {
    switch (clean(evaluation.deliveryPlaceStatus)) {
      case 'compliant': return 100;
      case 'not_compliant': return 0;
      default: return null;
    }
  })();
  const conditionsScore = (() => {
    switch (clean(evaluation.conditionsStatus)) {
      case 'compliant': return 100;
      case 'partial_issue': return 60;
      case 'not_compliant': return 0;
      default: return null;
    }
  })();
  const packagingScore = (() => {
    switch (clean(evaluation.packagingStatus)) {
      case 'good': return 100;
      case 'minor_damage': return 75;
      case 'major_damage': return 40;
      case 'unacceptable': return 0;
      default: return null;
    }
  })();
  const documentationScore = (() => {
    switch (clean(evaluation.documentationStatus)) {
      case 'complete_correct': return 100;
      case 'partial': return 70;
      case 'incorrect': return 40;
      case 'missing': return 0;
      default: return null;
    }
  })();
  const invoiceScore = bandScore(SUPPLIER_SCORING_BANDS.invoice, evaluation.invoiceVariancePercentage);
  const quantityScore = average(lineQuantityScores);
  const deliveryScore = average(lineDeliveryScores);

  return {
    itemsScore,
    qualityScore,
    quantityScore,
    deliveryScore,
    deliveryPlaceScore,
    conditionsScore,
    packagingScore,
    documentationScore,
    invoiceScore,
  };
}

export function deriveEvaluationPayload(form) {
  const criterionScores = computeCriterionScores(form);
  const criteria = [
    { key: 'items', score: criterionScores.itemsScore, weight: criterionWeight('items') },
    { key: 'quality', score: criterionScores.qualityScore, weight: criterionWeight('quality') },
    { key: 'quantity', score: criterionScores.quantityScore, weight: criterionWeight('quantity') },
    { key: 'deliveryTime', score: criterionScores.deliveryScore, weight: criterionWeight('deliveryTime') },
    { key: 'deliveryPlace', score: criterionScores.deliveryPlaceScore, weight: criterionWeight('deliveryPlace') },
    { key: 'conditions', score: criterionScores.conditionsScore, weight: criterionWeight('conditions') },
    { key: 'packaging', score: criterionScores.packagingScore, weight: criterionWeight('packaging') },
    { key: 'documentation', score: criterionScores.documentationScore, weight: criterionWeight('documentation') },
    { key: 'invoice', score: criterionScores.invoiceScore, weight: criterionWeight('invoice') },
  ];

  const applicable = criteria.filter((criterion) => criterion.score !== null && criterion.score !== undefined);
  const weightedDenominator = applicable.reduce((sum, criterion) => sum + criterion.weight, 0);
  const weightedScore = weightedDenominator
    ? applicable.reduce((sum, criterion) => sum + (criterion.score * criterion.weight), 0) / weightedDenominator
    : null;
  const overallScore = weightedScore === null ? null : Number(weightedScore.toFixed(1));
  const recommendation = overallScore === null
    ? 'Incomplete'
    : overallScore >= 80 ? 'Good'
      : overallScore >= 70 ? 'Monitor'
        : overallScore >= 60 ? 'Needs Attention'
          : 'Critical';
  const reviewIndicators = [
    criterionScores.qualityScore !== null && criterionScores.qualityScore < 70,
    criterionScores.deliveryScore !== null && criterionScores.deliveryScore < 60,
  ].some(Boolean);

  return {
    ...form,
    ...criterionScores,
    overallScore,
    recommendation,
    reviewIndicators,
    itemsComment: clean(form.itemsComment),
    qualityComment: clean(form.qualityComment),
    deliveryPlaceComment: clean(form.deliveryPlaceComment),
    conditionsComment: clean(form.conditionsComment),
    packagingComment: clean(form.packagingComment),
    documentationComment: clean(form.documentationComment),
    invoiceComment: clean(form.invoiceComment),
    overallComment: clean(form.overallComment),
  };
}

export function computeSupplierAggregatePerformance(evaluations = []) {
  const completed = evaluations.filter((item) => clean(item.evaluationStatus) === 'evaluated' && item.overallScore !== null && item.overallScore !== undefined);
  if (!completed.length) {
    return { performanceScore: null, completedCount: 0 };
  }
  const performanceScore = Number((completed.reduce((sum, item) => sum + Number(item.overallScore), 0) / completed.length).toFixed(1));
  return { performanceScore, completedCount: completed.length };
}

export function getEvaluationRecommendation(overallScore) {
  if (overallScore === null || overallScore === undefined) return 'Incomplete';
  if (overallScore >= 80) return 'Good';
  if (overallScore >= 70) return 'Monitor';
  if (overallScore >= 60) return 'Needs Attention';
  return 'Critical';
}

