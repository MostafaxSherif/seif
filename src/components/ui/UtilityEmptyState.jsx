import React from 'react';

export function UtilityEmptyState({ title, message, detail }) {
  return (
    <div className="se-empty-state utility-empty-state">
      {title ? <strong>{title}</strong> : null}
      {message ? <p>{message}</p> : null}
      {detail ? <span className="generation-note">{detail}</span> : null}
    </div>
  );
}
