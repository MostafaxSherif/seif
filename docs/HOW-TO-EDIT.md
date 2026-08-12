# How To Edit The Portal Manually

## Add a field to Create Supplier
1. Add the input in `src/modules/suppliers/components/SupplierForm.jsx`.
2. Add its default value to `emptySupplier` in the same file.
3. If the database column name differs, update `supplierMapper.js`.

## Add or change a Material field
1. Add the input in `src/modules/reference/components/MaterialForm.jsx`.
2. Add its default value in the `emptyMaterial` object in the same file.
3. If the database column name differs, update `src/modules/reference/data/materialMapper.js`.

## Change supplier validation
Edit `src/modules/suppliers/supplierService.js` only.

## Change material validation
Edit `src/modules/reference/validation/materialValidation.js` only.

## Change how Suppliers are saved in Supabase
Edit `src/modules/suppliers/data/supplierRepository.js` only.

## Change how Reference Management talks to Supabase
Edit `src/modules/reference/data/materialRepository.js` for materials and `src/modules/reference/data/referenceRepository.js` for Units, Delivery Terms, and Status Values.

## Add or change a Document Template field
1. Edit the inputs in `src/modules/documents/templates/components/TemplateUploadForm.jsx`.
2. If the allowed document types change, update the list in `src/modules/documents/templates/DocumentTemplatesPage.jsx`.
3. If metadata mapping changes, update `src/modules/documents/templates/data/templateMapper.js`.

## Change DOCX generation behavior
Edit `src/modules/documents/generation/services/documentGenerationService.js` for placeholder-to-value resolution and `src/modules/documents/generation/engine/docxGenerator.js` for the DOCX XML replacement logic. Keep the supported field catalog in `src/modules/documents/templates/mapping/placeholderFieldCatalog.js` aligned with any newly supported placeholders.

## Change the shared placeholder contract
Edit `src/modules/documents/shared/placeholderMapper.js` first. That file is the source of truth for placeholder DB-to-app conversion used by scanning, mapping, and generation. Keep `placeholderUtils.js` for label/display helpers.

## Change document template validation
Edit `src/modules/documents/templates/validation/templateValidation.js` only.

## Change document template storage or metadata queries
Edit `src/modules/documents/templates/data/templateRepository.js` only.

## Change document template versioning behavior
Edit `src/modules/documents/templates/services/templateService.js` only.

## Add or change an Order field
1. Add the input in `src/modules/orders/components/OrderForm.jsx`.
2. Update the default values in the same file.
3. If the database column name differs, update `src/modules/orders/data/orderMapper.js`.

## Add or change an Order line field
Edit `src/modules/orders/components/OrderItemRow.jsx` and keep matching changes in `src/modules/orders/data/orderMapper.js`.

## Add or change Orders commercial fields
1. Update the canonical mapper in `src/modules/orders/data/orderMapper.js`.
2. Update validation in `src/modules/orders/validation/orderValidation.js` if the field is writable.
3. Update the form row in `src/modules/orders/components/OrderItemRow.jsx`.
4. Keep commercial math in `src/modules/orders/utils/orderCommercialCalculations.js`.
5. Add currency options in `src/modules/orders/constants/orderCommercialOptions.js`.
6. Read `docs/ORDERS-COMMERCIAL.md` before changing historical price behavior.

## Add or change Supplier Analytics
1. Update analytics derivations in `src/modules/supplier-evaluation/analytics/supplierAnalyticsCalculations.js`.
2. Update aggregation mapping in `src/modules/supplier-evaluation/analytics/supplierAnalyticsMapper.js`.
3. Update dashboard layout and chart composition in `src/modules/supplier-evaluation/components/SupplierAnalyticsDashboard.jsx`.
4. Keep chart rendering components under `src/modules/supplier-evaluation/components/` small and reusable.
5. Read `docs/SUPPLIER-ANALYTICS.md` before changing currency, ranking, or missing-data rules.

## Add or change Supplier Corrective Actions
1. Update user-facing option catalogs in `src/modules/supplier-corrective-actions/constants/correctiveActionOptions.js`.
2. Update DB/app field mapping in `src/modules/supplier-corrective-actions/data/correctiveActionMapper.js`.
3. Keep repository queries in `src/modules/supplier-corrective-actions/data/correctiveActionRepository.js`.
4. Keep save-time business rules such as closed-date handling in `src/modules/supplier-corrective-actions/services/correctiveActionService.js`.
5. Keep overdue logic in `src/modules/supplier-corrective-actions/utils/correctiveActionCalculations.js`.

## Add or change Procurement Intelligence
1. Update read-only data assembly in `src/modules/procurement-intelligence/data/procurementIntelligenceRepository.js`.
2. Update dashboard calculations and thresholds in `src/modules/procurement-intelligence/utils/procurementIntelligenceCalculations.js`.
3. Update page composition and filters in `src/modules/procurement-intelligence/ProcurementIntelligencePage.jsx`.
4. Keep option lists in `src/modules/procurement-intelligence/constants/procurementIntelligenceOptions.js`.
5. Keep presentation components small under `src/modules/procurement-intelligence/components/`.

## Change order validation
Edit `src/modules/orders/validation/orderValidation.js` only.

## Change how Orders are saved in Supabase
Edit `src/modules/orders/data/orderRepository.js` only.

## Change order table columns or details view
Edit `src/modules/orders/components/OrdersTable.jsx` and `src/modules/orders/components/OrderDetails.jsx`.

## Change Supplier table columns
Edit `src/modules/suppliers/components/SupplierTable.jsx` only.

## Change Reference Management UI text or tabs
Edit `src/modules/reference/ReferenceManagementPage.jsx` and the components under `src/modules/reference/components/`.

## Change sidebar/menu
Edit `src/layout/AppShell.jsx`.

## Change styling
Start in `src/styles.css`. Module-specific CSS can later be moved next to each module.

## Debugging rule
When a bug occurs, identify the layer first:
- button/form problem -> component/page
- validation problem -> service
- missing/wrong database data -> repository/mapper
- login/session -> auth
Do not patch multiple layers at once unless the data contract truly changed.
