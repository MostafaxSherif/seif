import React from 'react';

function LineChart({ points, color = '#0135a3', label = 'Trend chart' }) {
  if (!points.length) {
    return (
      <div className="se-empty-state chart-empty-state">
        <strong>No trend data</strong>
        <span>No trend data available.</span>
      </div>
    );
  }

  const width = 760;
  const height = 240;
  const pad = { top: 24, right: 24, bottom: 38, left: 44 };
  const plotWidth = width - pad.left - pad.right;
  const plotHeight = height - pad.top - pad.bottom;
  const xs = points.map((_, index) => pad.left + (index * (plotWidth / Math.max(points.length - 1, 1))));
  const ys = points.map((point) => pad.top + ((100 - Number(point.value ?? 0)) / 100) * plotHeight);
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${xs[index]} ${ys[index]}`).join(' ');
  const areaPath = `${linePath} L ${xs[xs.length - 1]} ${pad.top + plotHeight} L ${xs[0]} ${pad.top + plotHeight} Z`;
  const gridSteps = [0, 25, 50, 75, 100];

  return (
    <div className="chart-wrapper">
      <svg viewBox={`0 0 ${width} ${height}`} className="analytics-chart" role="img" aria-label={label}>
        {gridSteps.map((step) => {
          const y = pad.top + ((100 - step) / 100) * plotHeight;
          return (
            <g key={step}>
              <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="chart-grid-line" />
              <text x={pad.left - 8} y={y + 4} className="chart-axis-label" textAnchor="end">{step}</text>
            </g>
          );
        })}
        <line x1={pad.left} y1={pad.top} x2={pad.left} y2={pad.top + plotHeight} className="chart-axis" />
        <line x1={pad.left} y1={pad.top + plotHeight} x2={width - pad.right} y2={pad.top + plotHeight} className="chart-axis" />
        <path d={areaPath} fill={color} className="chart-area" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle cx={xs[index]} cy={ys[index]} r="4.5" fill="#fff" stroke={color} strokeWidth="2">
              <title>{`${point.label}: ${point.value}`}</title>
            </circle>
            {(points.length <= 8 || index === 0 || index === points.length - 1) && (
              <text x={xs[index]} y={height - 12} className="chart-axis-label" textAnchor="middle">{point.label}</text>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function SupplierPerformanceTrendChart({ points, color = '#0135a3', label = 'Performance trend chart' }) {
  return <LineChart points={points} color={color} label={label} />;
}
