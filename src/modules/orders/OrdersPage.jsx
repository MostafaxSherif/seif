import React, { useEffect, useMemo, useState } from 'react';
import { orderService } from './services/orderService.js';
import { OrdersToolbar } from './components/OrdersToolbar.jsx';
import { OrdersTable } from './components/OrdersTable.jsx';
import { OrderForm } from './components/OrderForm.jsx';
import { OrderDetails } from './components/OrderDetails.jsx';
import { PageHeader } from '../../components/ui/PageHeader.jsx';

const defaultStatus = 'Draft';

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [options, setOptions] = useState({ suppliers: [], materials: [], units: [], deliveryTerms: [], statusValues: [] });
  const [formErrors, setFormErrors] = useState({});

  async function refresh() {
    setLoading(true); setError('');
    try { setOrders(await orderService.list({ query, status, archived: false })); }
    catch (err) { setError(err.message || 'Failed to load orders.'); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    Promise.all([orderService.loadOptions(), refresh()]).then(([loadedOptions]) => {
      setOptions({
        ...loadedOptions,
        statusValues: loadedOptions.statusValues.length ? loadedOptions.statusValues.map((item) => item.value) : [defaultStatus],
      });
    }).catch((err) => setError(err.message || 'Failed to initialize orders.'));
  }, []);

  const statusOptions = useMemo(() => {
    const values = options.statusValues.length ? options.statusValues : [defaultStatus];
    return Array.from(new Set(values.filter(Boolean)));
  }, [options.statusValues]);

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesQuery = !q || [order.orderNumber, order.supplierName, order.deliveryTerm, order.status, order.notes]
        .some((value) => String(value ?? '').toLowerCase().includes(q));
      const matchesStatus = !status || order.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [orders, query, status]);

  const summary = useMemo(() => {
    const activeOrders = visibleOrders.filter((order) => !order.archived);
    return {
      totalActive: activeOrders.length,
      overdue: activeOrders.filter((order) => String(order.status ?? '').toLowerCase().includes('overdue')).length,
      incompleteCommercial: activeOrders.filter((order) => (order.lines ?? []).some((line) => line.unitPrice === null || line.unitPrice === '' || !line.currency)).length,
    };
  }, [visibleOrders]);

  async function saveOrder(draft) {
    setBusy(true); setError(''); setFormErrors({});
    try {
      const saved = await orderService.save({ ...draft, id: editing?.id }, orders);
      setOrders((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)]);
      setSelected(saved);
      setEditing(undefined);
    } catch (err) {
      if (err.details) setFormErrors(err.details);
      else setError(err.message || 'Failed to save order.');
    } finally {
      setBusy(false);
    }
  }

  async function archiveOrder(order) {
    if (!window.confirm(`${order.archived ? 'Restore' : 'Archive'} ${order.orderNumber}?`)) return;
    try {
      const saved = await orderService.archive(order.id, !order.archived);
      setOrders((rows) => [saved, ...rows.filter((row) => row.id !== saved.id)]);
      if (selected?.id === saved.id) setSelected(saved);
    } catch (err) {
      setError(err.message || 'Failed to update order.');
    }
  }

  const pageTitle = editing !== undefined ? (editing ? 'Edit Order' : 'Create Order') : 'Orders';

  return (
    <section className="orders-page">
      <PageHeader
        eyebrow="Procurement"
        title={pageTitle}
        description="Purchase order intake, line items, and fulfillment tracking."
      />
      {error && <div className="error-banner">{error}</div>}
      {editing !== undefined ? (
        <OrderForm
          order={editing}
          options={options}
          onSave={saveOrder}
          onCancel={() => { setEditing(undefined); setFormErrors({}); }}
          busy={busy}
          errors={formErrors}
        />
      ) : (
        <div className="orders-workspace">
          <div className="kpi-grid orders-summary-strip">
            <div className="kpi-card"><strong>Total Active Orders</strong><span>{summary.totalActive}</span></div>
            <div className="kpi-card"><strong>Overdue</strong><span>{summary.overdue}</span></div>
            <div className="kpi-card"><strong>Commercially Incomplete</strong><span>{summary.incompleteCommercial}</span></div>
          </div>
          <OrdersToolbar
            query={query}
            onQueryChange={setQuery}
            status={status}
            onStatusChange={setStatus}
            onCreate={() => setEditing(null)}
            statuses={statusOptions}
          />
          <div className="orders-summary panel">
            <span>{loading ? 'Loading orders…' : `${visibleOrders.length} order${visibleOrders.length === 1 ? '' : 's'} shown`}</span>
            <span>{status ? `Filtered by ${status}` : 'All active orders'}</span>
          </div>
          {loading ? <div className="panel">Loading orders…</div> : <OrdersTable orders={visibleOrders} onOpen={setSelected} onEdit={setEditing} onArchive={archiveOrder} />}
          <OrderDetails order={selected} />
        </div>
      )}
    </section>
  );
}
