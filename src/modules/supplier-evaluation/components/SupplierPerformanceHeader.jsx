import React from 'react';
import { Link } from 'react-router-dom';
import { ScoreDisplay } from './ScoreDisplay.jsx';

export function SupplierPerformanceHeader({ supplier, summary, correctiveActionHref }) {
  return (
    <div className="panel se-performance-header">
      <div className="se-performance-header-top">
        <div>
          <p className="section-kicker">Supplier Profile</p>
          <h2>{supplier?.companyName || 'Supplier Performance'}</h2>
          <p className="se-performance-meta">
            {supplier?.supplierCode ? `Code ${supplier.supplierCode}` : 'Performance summary and evaluation workflow'}
          </p>
        </div>
        <div className="se-hero-score">
          <strong>Overall Score</strong>
          <ScoreDisplay score={summary.performanceScore} className="se-score-lg" />
        </div>
      </div>
      <div className="kpi-grid se-kpi-strip-6">
        <div className="kpi-card"><strong>Total Orders</strong><span>{summary.totalOrders}</span></div>
        <div className="kpi-card"><strong>Pending</strong><span>{summary.pendingEvaluations}</span></div>
        <div className="kpi-card"><strong>Evaluated</strong><span>{summary.evaluatedOrders}</span></div>
        <div className="kpi-card"><strong>Needs Review</strong><span>{summary.needsReview}</span></div>
        <div className="kpi-card"><strong>Recommendation</strong><span style={{ fontSize: '16px' }}>{summary.recommendation ?? 'Incomplete'}</span></div>
        <div className="kpi-card" style={{ display: 'flex', alignItems: 'flex-end' }}>
          {correctiveActionHref ? (
            <Link className="secondary-button table-action-button" to={correctiveActionHref}>Create Corrective Action</Link>
          ) : (
            <span className="muted-cell">—</span>
          )}
        </div>
      </div>
    </div>
  );
}
