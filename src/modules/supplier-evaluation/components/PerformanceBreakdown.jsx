import React, { useMemo } from 'react';
import { ScoreDisplay } from './ScoreDisplay.jsx';

export function PerformanceBreakdown({ evaluations }) {
  const metrics = useMemo(() => {
    const evaluated = evaluations.filter((item) => item.evaluationStatus === 'evaluated').length;
    const needsReview = evaluations.filter((item) => item.evaluationStatus === 'needs_review').length;
    const pending = evaluations.filter((item) => item.evaluationStatus === 'pending').length;
    const average = evaluations.length
      ? (evaluations.reduce((sum, item) => sum + Number(item.overallScore ?? 0), 0) / evaluations.length)
      : null;
    return { evaluated, needsReview, pending, average };
  }, [evaluations]);

  return (
    <div className="panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Performance</p>
          <h2>Performance Breakdown</h2>
        </div>
        <span className="record-count">{evaluations.length} evaluations</span>
      </div>
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', marginTop: '10px' }}>
        <div className="kpi-card"><strong>Evaluated</strong><span>{metrics.evaluated}</span></div>
        <div className="kpi-card"><strong>Needs Review</strong><span>{metrics.needsReview}</span></div>
        <div className="kpi-card"><strong>Pending</strong><span>{metrics.pending}</span></div>
        <div className="kpi-card"><strong>Average Score</strong><span><ScoreDisplay score={metrics.average} /></span></div>
      </div>
    </div>
  );
}
