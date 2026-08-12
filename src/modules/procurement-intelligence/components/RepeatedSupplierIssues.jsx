import React from 'react';

export function RepeatedSupplierIssues({ rows }) {
  if (!rows.length) return <div className="panel empty-state">No repeated supplier issues found.</div>;
  return <div className="panel table-wrap"><table><thead><tr><th>Supplier</th><th>Issue Type</th><th>Occurrences</th><th>Latest Occurrence</th><th>Open Corrective Actions</th></tr></thead><tbody>{rows.map((row) => <tr key={`${row.supplierName}-${row.issueType}`}><td>{row.supplierName}</td><td>{row.issueType}</td><td>{row.occurrences}</td><td>{row.latestOccurrence || '—'}</td><td>{row.openCorrectiveActions}</td></tr>)}</tbody></table></div>;
}
