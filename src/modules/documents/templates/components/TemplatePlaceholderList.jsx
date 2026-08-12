import React from 'react';

export function TemplatePlaceholderList({ placeholders }) {
  if (!placeholders?.length) return <div className="panel empty-state">No placeholders detected.</div>;
  return (
    <div className="panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Detected</p>
          <h2>Placeholders</h2>
        </div>
      </div>
      <div className="placeholder-chip-grid">
        {placeholders.map((item) => (
          <div className="placeholder-chip" key={`${item.placeholderName}-${item.rawToken}`}>
            <strong>{item.placeholderName}</strong>
            <span>{item.rawToken}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

