# Supplier Analytics

Supplier Analytics is a read-only dashboard derived directly from live Orders and Supplier Evaluation data.

## Source tables
- `orders`
- `order_lines`
- `supplier_order_evaluations`
- `supplier_order_evaluation_lines`

## Source of truth
- Supplier identity remains `orders.supplier_name`
- Performance comes from completed supplier evaluations
- Spend comes from historical order lines

## Core formulas

### Performance ranking
- Uses supplier aggregate `overall_score`
- Only completed/evaluated orders are included
- Higher score ranks first
- Ties break by more evaluated orders, then alphabetical supplier name

### Quality ranking
- Uses `quality_percentage`
- Missing Quality is excluded, never treated as zero

### Delivery ranking
- Uses line-level delivery evaluation data
- Eligible lines are those with an actual delivery date
- On-time rate = `(on-time or early eligible lines / eligible delivery lines) × 100`

### Spend
- Line spend = `quantity × unit_price`
- Spend is grouped by supplier and currency
- Currency values are never combined
- Historical `NULL` prices remain excluded from spend

### Trend charts
- Order chronology prefers `orders.issuing_date`
- If needed, analytics can fall back to evaluation timestamps
- Missing points are not fabricated

## Filtering
- Date range supports All Time, Last 30 Days, Last 90 Days, and This Year
- Supplier selection drives trend charts
- Spend-related analytics require a currency selection

## Missing data behavior
- Missing data does not become zero
- N/A does not become zero
- Empty charts show empty-state messaging instead of broken visuals

## Why currencies are not converted
- This phase is read-only analytics only
- Converting currencies would require exchange-rate policy and a new business decision
- Until that exists, each currency remains separate

## Why spend-weighted performance is not used yet
- Performance is derived from evaluation scores only
- Spend-weighting would change the scoring model and should be a separate business decision

