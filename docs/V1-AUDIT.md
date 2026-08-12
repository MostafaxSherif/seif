# V1 Audit Summary

The uploaded V1 project is feature-rich but has accumulated lifecycle and ownership complexity.

## Concrete structural findings
- `ReferenceManagementView.js`: ~2,057 lines
- `OrdersView.js`: ~1,772 lines
- `SuppliersView.js`: ~971 lines
- `app.js`: ~895 lines
- `ContractsInvoicesView.js`: ~877 lines
- Total JavaScript inspected under `scripts/`: ~15,603 lines

## Main maintainability problem
Large view classes combine rendering, local state, event binding, async loading and domain operations. They repeatedly rebuild DOM and rebind listeners. This is the same class of design that produced the previously observed detached-button and delayed-route bugs.

## Suppliers-specific finding
V1's `SuppliersView` performs manual `render()` calls before and after async persistence and binds handlers after root rendering. `SupplierService` also mixes caching/enrichment with persistence. The repository adapter historically had legacy/Supabase compatibility semantics. These are separated in V2.

## Backend worth preserving
The existing Supabase schema is substantial and should be retained. It already includes suppliers, supplier_contacts, materials, reference tables, orders/order_lines, document generation, supplier performance, reports, analytics, backups and audit tables.

V2 therefore changes the frontend architecture first rather than redesigning the database.
