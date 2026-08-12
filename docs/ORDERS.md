# Orders

## Purpose
This module manages order headers and order lines using the existing V2 Supabase schema.

## File Map
- Page shell and orchestration: `src/modules/orders/OrdersPage.jsx`
- Toolbar/search/status filter: `src/modules/orders/components/OrdersToolbar.jsx`
- Orders table: `src/modules/orders/components/OrdersTable.jsx`
- Order form: `src/modules/orders/components/OrderForm.jsx`
- Order items editor: `src/modules/orders/components/OrderItemsEditor.jsx`
- Order item row: `src/modules/orders/components/OrderItemRow.jsx`
- Order details panel: `src/modules/orders/components/OrderDetails.jsx`
- Validation: `src/modules/orders/validation/orderValidation.js`
- Supabase repository: `src/modules/orders/data/orderRepository.js`
- DB/UI mapping: `src/modules/orders/data/orderMapper.js`
- Service layer: `src/modules/orders/services/orderService.js`

## Data Flow
React Component -> Service -> Repository -> Supabase

The page loads orders and shared options. The service validates the draft, normalizes line items, and persists through the repository. The repository handles the parent order and order lines and returns normalized UI objects.

## Order vs Order Item Relationship
`orders` is the header table. `order_lines` is the child table linked by `order_id`.
Each order can have many lines, and each line stores a material snapshot plus quantity/unit fields.

## Where To Change Order Form Fields
Edit `src/modules/orders/components/OrderForm.jsx`.

## Where To Change Item Fields
Edit `src/modules/orders/components/OrderItemRow.jsx` and `src/modules/orders/components/OrderItemsEditor.jsx`.

## Where Validation Lives
Edit `src/modules/orders/validation/orderValidation.js`.

## Where Supabase Queries Live
Edit `src/modules/orders/data/orderRepository.js`.

## Where Database/UI Mapping Lives
Edit `src/modules/orders/data/orderMapper.js`.

## Where Options Come From
- Suppliers: `src/modules/suppliers/data/supplierRepository.js`
- Materials: `src/modules/reference/data/materialRepository.js`
- Units: `src/modules/reference/data/referenceRepository.js`
- Delivery Terms: `src/modules/reference/data/referenceRepository.js`
- Status Values: `src/modules/reference/data/referenceRepository.js`

