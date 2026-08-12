import React from 'react';

export function getScoreTone(score) {
  const value = Number(score);
  if (!Number.isFinite(value)) return 'muted';
  if (value >= 80) return 'success';
  if (value >= 70) return 'accent';
  if (value >= 60) return 'warning';
  return 'danger';
}

export function formatScore(score, { suffix = '' } = {}) {
  const value = Number(score);
  if (!Number.isFinite(value)) return '—';
  return `${value.toFixed(Number.isInteger(value) ? 0 : 1)}${suffix}`;
}

export function ScoreDisplay({ score, suffix = '', className = '' }) {
  const tone = getScoreTone(score);
  return (
    <span className={`se-score-value${className ? ` ${className}` : ''}`} data-tone={tone}>
      {formatScore(score, { suffix })}
    </span>
  );
}
