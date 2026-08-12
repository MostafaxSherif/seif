import React from 'react';

export function SupplierPerformanceVsSpend({ points, currency }) {
  if (!points.length) {
    return (
      <div className="se-empty-state chart-empty-state">
        <strong>No comparison data</strong>
        <span>No comparison data for {currency}.</span>
      </div>
    );
  }

  const width = 760;
  const height = 300;
  const pad = { top: 28, right: 28, bottom: 44, left: 52 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const maxSpend = Math.max(...points.map((point) => Number(point.spend ?? 0)), 1);
  const performanceSteps = [0, 25, 50, 75, 100];

  return (
    <div className="chart-wrapper">
      <div className="chart-legend">
        <span className="chart-legend-item"><i className="chart-legend-dot" style={{ background: '#0135a3' }} />Supplier score vs spend ({currency})</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="analytics-chart" role="img" aria-label="Performance versus spend chart">
        {performanceSteps.map((step) => {
          const y = pad.top + ((100 - step) / 100) * plotHeight;
          return (
            <g key={step}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="chart-grid-line" />
              <text x={pad.left - 8} y={y + 4} className="chart-axis-label" textAnchor="end">{step}%</text>
            </g>
          );
        })}
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotHeight} className="chart-axis" />
        <line x1={pad.left} y1={pad.top + plotHeight} x2={width - pad.right} y2={pad.top + plotHeight} className="chart-axis" />
        <text x={width / 2} y={height - 10} className="chart-axis-title" textAnchor="middle">Spend ({currency})</text>
        <text x={14} y={pad.top + plotHeight / 2} className="chart-axis-title" textAnchor="middle" transform={`rotate(-90 14 ${pad.top + plotHeight / 2})`}>Performance</text>
        {points.map((point) => {
          const x = pad.left + ((Number(point.spend ?? 0) / maxSpend) * plotWidth);
          const y = pad.top + ((100 - Number(point.performance ?? 0)) / 100) * plotHeight;
          return (
            <g key={point.supplierName}>
              <circle cx={x} cy={y} r="5.5" fill="#fff" stroke="#0135a3" strokeWidth="2">
                <title>{`${point.supplierName}: ${point.spend} ${currency}, ${point.performance}%`}</title>
              </circle>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
