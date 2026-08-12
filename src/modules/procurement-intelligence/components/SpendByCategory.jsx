import React from 'react';
import { SimpleBarList } from './SimpleBarList.jsx';

export function SpendByCategory({ rows }) {
  if (!rows.length) return <div className="se-empty-state chart-empty-state"><strong>No category spend</strong><span>No category spend data available.</span></div>;
  return <SimpleBarList rows={rows} />;
}
