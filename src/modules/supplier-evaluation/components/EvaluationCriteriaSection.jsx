import React from 'react';

export function EvaluationCriteriaSection({ title, kicker, children }) {
  return (
    <section className="form-section">
      <div className="section-heading">
        <div>
          <p className="section-kicker">{kicker}</p>
          <h2>{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}

