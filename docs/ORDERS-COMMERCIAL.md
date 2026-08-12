# Orders Commercial Fields

The Orders module now supports historical commercial data per order line.

## Where the fields live
- Database: `public.order_lines.unit_price`, `public.order_lines.currency`
- App contract: `src/modules/orders/data/orderMapper.js`
- Save/load flow: `src/modules/orders/services/orderService.js` and `src/modules/orders/data/orderRepository.js`

## Canonical app fields
- `unitPrice`
- `currency`

## Rules
- `unitPrice` is historical per order line.
- Empty `unitPrice` stays `NULL` in the database.
- Empty `unitPrice` must never become `0`.
- `currency` is optional when the price is unknown.
- Historical rows with `NULL` price/currency must remain readable and editable.

## Calculations
- `Line Total = Quantity × Unit Price`
- Line total is derived in `src/modules/orders/utils/orderCommercialCalculations.js`
- Order totals are grouped by currency, never summed across currencies
- Incomplete commercial data is shown explicitly instead of faking a complete total

## Supported currencies
- `EGP`
- `USD`
- `EUR`

Add more options in `src/modules/orders/constants/orderCommercialOptions.js`.

## Notes for future modules
- Supplier Evaluation can consume these fields for historical spending and invoice checks.
- Future spend analytics should reuse the canonical mapper and utility functions instead of recalculating in the UI.

