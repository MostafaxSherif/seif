import React from 'react';
import { calculateLineTotal, calculateOrderTotalsByCurrency, detectIncompleteCommercialData, formatCommercialValue } from '../utils/orderCommercialCalculations.js';

export function OrderDetails({ order }) {
  if (!order) return <div className="panel empty-state order-details-empty">Select an order to view details.</div>;
  const totals = calculateOrderTotalsByCurrency(order.lines);
  const incomplete = detectIncompleteCommercialData(order.lines);
  return (
    <div className="panel order-details-card">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Preview</p>
          <h2>Order Details</h2>
        </div>
        <span className="status-pill">{order.status}</span>
      </div>
      <div className="details-grid">
        <div><strong>Order #</strong><span>{order.orderNumber}</span></div>
        <div><strong>Supplier</strong><span>{order.supplierName || '—'}</span></div>
        <div><strong>Issuing Date</strong><span>{order.issuingDate || '—'}</span></div>
        <div><strong>Updated</strong><span>{order.updatedAt ? new Date(order.updatedAt).toLocaleDateString() : '—'}</span></div>
      </div>
      <div className="commercial-summary">
        <div><strong>Order Total</strong><span>{totals.totals.length ? totals.totals.map((item) => formatCommercialValue(item.amount, item.currency)).join(' / ') : 'Not available'}</span></div>
        <div><strong>Commercial Status</strong><span>{totals.totals.length && incomplete ? 'Commercial data incomplete' : totals.totals.length ? 'Complete' : 'Not available'}</span></div>
      </div>
      <div className="details-lines">
        <h3>Lines</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Material</th><th>Qty</th><th>Unit</th><th>Unit Price</th><th>Currency</th><th>Line Total</th><th>Delivery</th></tr></thead>
            <tbody>
              {order.lines.map((line) => {
                const lineTotal = calculateLineTotal(line);
                return <tr key={line.id || line.lineNumber}><td>{line.lineNumber}</td><td>{line.materialCode} {line.manufactureDescription}</td><td>{line.quantity}</td><td>{line.unit}</td><td>{line.unitPrice ?? '—'}</td><td>{line.currency || '—'}</td><td>{formatCommercialValue(lineTotal.amount, lineTotal.currency)}</td><td>{line.deliveryDate || '—'}</td></tr>;
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
