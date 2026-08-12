# Procurement Intelligence

The Procurement Intelligence dashboard is read-only and is derived from live operational data.

## Source tables
- `orders`
- `order_lines`
- `supplier_order_evaluations`
- `supplier_order_evaluation_lines`
- `supplier_corrective_actions`

## Core calculations
- `isOrderOverdue(order)` uses the existing order contract and prefers:
  - `rdd`
  - earliest outstanding `order_lines.delivery_date`
  - `eta`
- Order age is calculated as `today - issuing_date`.
- Commercial completeness:
  - line complete when `quantity`, `unitPrice`, and `currency` are all present
  - order complete when all relevant lines are complete
- Spend:
  - `quantity × unitPrice`
  - only lines with quantity, unit price, and currency are counted
  - currencies are never combined
- Pending evaluations:
  - order exists
  - no completed evaluation exists
  - completed means `evaluation_status` is `evaluated` or `needs_review` and `overallScore` exists
- Corrective actions:
  - overdue uses the existing `isCorrectiveActionOverdue(action)` helper

## Dashboard filters
- Date range: `All Time`, `Last 30 Days`, `Last 90 Days`, `This Year`
- Supplier: canonical `orders.supplierName`
- Currency: `EGP`, `USD`, `EUR`

## Exception priority
- Critical
  - critical corrective action
  - supplier performance Critical
  - severely overdue order
- High
  - overdue corrective action
  - overdue order
  - supplier performance Needs Improvement
- Medium
  - pending evaluation
  - incomplete commercial data
  - aged order

## Maintenance notes
- Update thresholds and priorities in:
  - `src/modules/procurement-intelligence/utils/procurementIntelligenceCalculations.js`
  - `src/modules/procurement-intelligence/constants/procurementIntelligenceOptions.js`
- Keep visuals presentation-only in the components under `src/modules/procurement-intelligence/components/`.
