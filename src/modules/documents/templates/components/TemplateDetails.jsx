import React from 'react';
import { TemplatePlaceholderMapping } from './TemplatePlaceholderMapping.jsx';

export function TemplateDetails({ template }) {
  if (!template) {
    return (
      <div className="panel empty-state template-empty-state">
        <div>
          <p className="section-kicker">Template Details</p>
          <h2>Select a template</h2>
          <p className="generation-note">Template metadata, status, and placeholder mapping will appear here.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="panel template-details-panel">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Template</p>
          <h2>{template.templateName}</h2>
        </div>
      </div>
      <div className="details-grid template-meta-grid">
        <div><strong>Type</strong><span>{template.documentType}</span></div>
        <div><strong>Version</strong><span>v{template.version}</span></div>
        <div><strong>File</strong><span>{template.originalFileName}</span></div>
        <div><strong>Status</strong><span>{template.isActive ? 'Active' : 'Inactive'}</span></div>
        <div><strong>Scan</strong><span>{template.scanStatus}</span></div>
        <div><strong>Placeholders</strong><span>{template.placeholderCount}</span></div>
      </div>
      <TemplatePlaceholderMapping template={template} />
    </div>
  );
}
