import React, { useEffect, useState } from 'react';
import { OrderItemsEditor } from './OrderItemsEditor.jsx';
import { calculateOrderTotalsByCurrency, detectIncompleteCommercialData, formatCommercialValue } from '../utils/orderCommercialCalculations.js';

const emptyOrder = {
  orderNumber: '',
  issuingDate: '',
  supplierName: '',
  deliveryTerm: '',
  status: 'Draft',
  rdd: '',
  etsEtd: '',
  eta: '',
  ata: '',
  arrivedAtWarehouse: '',
  notes: '',
  archived: false,
  version: 1,
  lines: [],
};

// ------------------------------------------------------------
// SAVE ORDER
// Validates the header and line items, then delegates persistence
// to the service layer.
//
// Manual edits:
// - Validation rules: validation/orderValidation.js
// - Supabase queries: data/orderRepository.js
// - Database mapping: data/orderMapper.js
// ------------------------------------------------------------
export function OrderForm({ order, options, onSave, onCancel, busy, errors = {} }) {
  const [form, setForm] = useState(emptyOrder);
  const statusOptions = options.statusValues?.length ? options.statusValues : ['Draft'];
  const commercialSummary = calculateOrderTotalsByCurrency(form.lines);
  const commercialIncomplete = detectIncompleteCommercialData(form.lines);

  useEffect(() => {
    if (!order) {
      setForm({ ...emptyOrder, status: statusOptions[0] || 'Draft' });
      return;
    }
    setForm({
      ...emptyOrder,
      ...order,
      lines: order.lines?.length ? order.lines.map((line, idx) => ({
        ...line,
        rowKey: line.id || `${idx}-${Date.now()}`,
        quantity: line.quantity ?? '',
        unitPrice: line.unitPrice ?? '',
        currency: line.currency ?? '',
        deliveryDate: line.deliveryDate ?? '',
      })) : [],
    });
  }, [order, statusOptions]);

  const set = (name, value) => setForm((old) => ({ ...old, [name]: value }));
  const addLine = () => setForm((old) => ({ ...old, lines: [...old.lines, { rowKey: crypto.randomUUID(), materialId: '', materialCode: '', manufactureDescription: '', supplierDescription: '', supplierName: '', quantity: 1, unit: '', unitPrice: '', currency: '', itemGroup: '', category: '', deliveryDate: '' }] }));
  const changeLine = (index, field, value) => setForm((old) => ({ ...old, lines: old.lines.map((line, i) => i === index ? { ...line, [field]: value, ...(field === 'materialId' ? hydrateMaterial(value) : {}) } : line) }));
  const removeLine = (index) => setForm((old) => ({ ...old, lines: old.lines.filter((_, i) => i !== index) }));

  function hydrateMaterial(materialId) {
    const material = options.materials.find((item) => item.id === materialId);
    if (!material) return { materialId: '', materialCode: '', manufactureDescription: '', supplierDescription: '', supplierName: '', unit: '', itemGroup: '', category: '' };
    return {
      materialId: material.id,
      materialCode: material.materialCode,
      manufactureDescription: material.manufactureDescription,
      supplierDescription: material.supplierDescription,
      supplierName: material.supplierName,
      unit: material.unit,
      itemGroup: material.itemGroup,
      category: material.category,
    };
  }

  return (
    <form className="panel order-form" onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
      <section className="form-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Header</p>
            <h2>Order Information</h2>
          </div>
        </div>
        <div className="form-grid">
          <label>Order Number<input value={form.orderNumber} onChange={(e) => set('orderNumber', e.target.value)} required />{errors.orderNumber && <span className="error-text">{errors.orderNumber}</span>}</label>
          <label>Status<select value={form.status} onChange={(e) => set('status', e.target.value)}>{statusOptions.map((item) => <option key={item} value={item}>{item}</option>)}</select>{errors.status && <span className="error-text">{errors.status}</span>}</label>
          <label>Issuing Date<input type="date" value={form.issuingDate} onChange={(e) => set('issuingDate', e.target.value)} /></label>
          <label>Delivery Term<select value={form.deliveryTerm} onChange={(e) => set('deliveryTerm', e.target.value)}><option value="">Select delivery term</option>{options.deliveryTerms.map((item) => <option key={item.id} value={item.value}>{item.value}</option>)}</select></label>
          <label>RDD<input type="date" value={form.rdd} onChange={(e) => set('rdd', e.target.value)} /></label>
          <label>ETS / ETD<input type="date" value={form.etsEtd} onChange={(e) => set('etsEtd', e.target.value)} /></label>
          <label>ETA<input type="date" value={form.eta} onChange={(e) => set('eta', e.target.value)} /></label>
          <label>ATA<input type="date" value={form.ata} onChange={(e) => set('ata', e.target.value)} /></label>
          <label>Arrived at Warehouse<input type="date" value={form.arrivedAtWarehouse} onChange={(e) => set('arrivedAtWarehouse', e.target.value)} /></label>
        </div>
      </section>
      <section className="form-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Supplier</p>
            <h2>Supplier & Status</h2>
          </div>
        </div>
        <div className="form-grid compact-grid">
          <label className="span-2">Supplier<select value={form.supplierName} onChange={(e) => set('supplierName', e.target.value)} required><option value="">Select supplier</option>{options.suppliers.map((item) => <option key={item.id} value={item.companyName}>{item.companyName}</option>)}</select>{errors.supplierName && <span className="error-text">{errors.supplierName}</span>}</label>
        </div>
      </section>
      <section className="form-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Lines</p>
            <h2>Order Items</h2>
          </div>
        </div>
        {errors.lines && <div className="error-banner">{errors.lines}</div>}
        <OrderItemsEditor lines={form.lines} materials={options.materials} units={options.units} onAdd={addLine} onChange={changeLine} onRemove={removeLine} errors={errors} />
        <div className="commercial-summary">
          <div><strong>Order Total</strong><span>{commercialSummary.totals.length ? commercialSummary.totals.map((item) => formatCommercialValue(item.amount, item.currency)).join(' / ') : 'Not available'}</span></div>
          <div><strong>Commercial Status</strong><span>{commercialSummary.totals.length && commercialIncomplete ? 'Commercial data incomplete' : commercialSummary.totals.length ? 'Complete' : 'Not available'}</span></div>
        </div>
      </section>
      <section className="form-section">
        <div className="section-heading">
          <div>
            <p className="section-kicker">Notes</p>
            <h2>Notes / Additional Information</h2>
          </div>
        </div>
        <label className="full-width-field">Notes<textarea rows="4" value={form.notes} onChange={(e) => set('notes', e.target.value)} /></label>
      </section>
      <div className="action-row action-row-spaced"><button type="button" className="secondary-button" onClick={onCancel}>Cancel</button><button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save Order'}</button></div>
    </form>
  );
}
