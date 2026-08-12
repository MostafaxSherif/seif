import React from 'react';

export function ProcurementAttentionQueue({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No high-priority exceptions.</div>;
  return <div className="panel table-wrap"><table><thead><tr><th>Priority</th><th>Type</th><th>Supplier</th><th>Reference</th><th>Message</th><th>Date</th></tr></thead><tbody>{rows.map((row, index) => <tr key={`${row.type}-${row.reference}-${index}`}><td>{row.priority}</td><td>{row.type}</td><td>{row.supplier || '—'}</td><td>{row.reference || '—'}</td><td>{row.message}</td><td>{row.relevantDate || '—'}</td></tr>)}</tbody></table></div>;
}
