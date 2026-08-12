import React from 'react';

export function PlaceholderMappingRow({
  placeholder,
  options,
  onSelectField,
  onSelectType,
  onSave,
  onClear,
  saving,
}) {
  const mappingMode = placeholder.mappingMode || 'unmapped';
  const value = placeholder.pendingFieldKey || placeholder.mappedFieldKey || placeholder.suggestionKey || '';
  const showPortalField = mappingMode === 'portal_field';
  const showRepeatingField = mappingMode === 'repeating_item';
  const isBlock = mappingMode === 'repeating_block';
  const canSave = mappingMode === 'manual_input' || isBlock || showPortalField || showRepeatingField;
  return (
    <tr className={placeholder.isInvalid ? 'mapping-invalid-row' : ''}>
      <td>
        <strong>{placeholder.rawToken}</strong>
        <div className="helper-text">{placeholder.placeholderName}</div>
      </td>
      <td>
        <select value={mappingMode} onChange={(e) => onSelectType(placeholder.id, e.target.value)}>
          <option value="unmapped">Unmapped</option>
          <option value="portal_field">Portal Field</option>
          <option value="manual_input">Manual Input</option>
          <option value="repeating_item">Repeating Item</option>
        </select>
        {isBlock && <div className="helper-text">Type: Repeating Block. Block: Order Items.</div>}
      </td>
      <td>
        {mappingMode === 'manual_input' ? 'Manual value required at generation' : isBlock ? 'Repeating block' : placeholder.isMapped ? 'Mapped' : 'Unmapped'}
        {placeholder.isInvalid && <div className="error-text">Stored mapping key is no longer valid.</div>}
      </td>
      <td className="row-actions">
        {showPortalField && (
          <select value={value} onChange={(e) => onSelectField(placeholder.id, e.target.value)}>
            <option value="">Select portal field</option>
            {options.scalarFields.map((field) => <option key={field.key} value={field.key}>{field.label}</option>)}
          </select>
        )}
        {showRepeatingField && (
          <select value={value} onChange={(e) => onSelectField(placeholder.id, e.target.value)}>
            <option value="">Select repeating item field</option>
            {options.repeatingFields.map((field) => <option key={field.key} value={field.key}>{field.label}</option>)}
          </select>
        )}
        {mappingMode === 'manual_input' && <div className="helper-text">Value will be entered later during generation.</div>}
        <button className="secondary-button" type="button" disabled={saving || !canSave || ((showPortalField || showRepeatingField) && !value)} onClick={() => onSave(placeholder.id)}>Save Mapping</button>
        <button className="secondary-button" type="button" disabled={saving || mappingMode === 'unmapped'} onClick={() => onClear(placeholder.id)}>Clear Mapping</button>
      </td>
    </tr>
  );
}
