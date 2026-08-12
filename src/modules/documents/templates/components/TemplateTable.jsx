import React from 'react';
import { TemplateStatusBadge } from './TemplateStatusBadge.jsx';

export function TemplateTable({ templates, onOpen, onEdit, onToggleActive, onDownload, onGenerate }) {
  if (!templates.length) return <div className="panel empty-state">No templates uploaded yet.</div>;

  return (
    <div className="panel table-wrap templates-table-card">
      <div className="table-scroll">
      <table className="premium-table templates-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Version</th>
            <th>Status</th>
            <th>Uploaded</th>
            <th>File</th>
            <th>Scan</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {templates.map((template) => (
            <tr key={template.id} className={!template.isActive ? 'muted-row' : ''}>
              <td>
                <button className="text-button" type="button" onClick={() => onOpen(template)}>{template.templateName}</button>
                <div className="muted-cell">{template.originalFileName}</div>
              </td>
              <td>{template.documentType}</td>
              <td>v{template.version}</td>
              <td><TemplateStatusBadge active={template.isActive} scanStatus={template.scanStatus} /></td>
              <td>{template.createdAt ? new Date(template.createdAt).toLocaleDateString() : '—'}</td>
              <td>{template.originalFileName}</td>
              <td>
                <button className="secondary-button table-action-button" type="button" onClick={() => onEdit(template, 'scan')}>Scan Placeholders</button>
              </td>
              <td className="row-actions">
                <button className="secondary-button table-action-button" type="button" onClick={() => onEdit(template)}>Replace</button>
                <button className="secondary-button table-action-button" type="button" onClick={() => onGenerate(template)}>Generate</button>
                <button className="secondary-button table-action-button" type="button" onClick={() => onDownload(template)}>Download</button>
                <button className="danger-button table-action-button" type="button" onClick={() => onToggleActive(template)}>{template.isActive ? 'Deactivate' : 'Activate'}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
