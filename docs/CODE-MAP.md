# Code Map — where to edit what

## Global
- App routes: `src/app/AppRouter.jsx`
- Sidebar/header: `src/layout/AppShell.jsx`
- Supabase connection: `src/lib/supabase.js`
- Login/session logic: `src/auth/AuthProvider.jsx`, `src/auth/LoginPage.jsx`
- Global appearance/responsive CSS: `src/styles.css`

## Suppliers
- Supplier page behavior: `src/modules/suppliers/SuppliersPage.jsx`
- Supplier form fields: `src/modules/suppliers/components/SupplierForm.jsx`
- Supplier table columns/actions: `src/modules/suppliers/components/SupplierTable.jsx`
- Validation/business rules: `src/modules/suppliers/supplierService.js`
- Supabase CRUD: `src/modules/suppliers/data/supplierRepository.js`
- DB/UI field mapping: `src/modules/suppliers/data/supplierMapper.js`

## Reference Management
- Reference page behavior: `src/modules/reference/ReferenceManagementPage.jsx`
- Material form fields: `src/modules/reference/components/MaterialForm.jsx`
- Material filters and table: `src/modules/reference/components/MaterialFilters.jsx`, `src/modules/reference/components/MaterialsTable.jsx`
- Shared reference list editor: `src/modules/reference/components/ReferenceListEditor.jsx`
- Material validation/business rules: `src/modules/reference/validation/materialValidation.js`
- Material Supabase CRUD: `src/modules/reference/data/materialRepository.js`
- Reference-list Supabase CRUD: `src/modules/reference/data/referenceRepository.js`
- DB/UI field mapping: `src/modules/reference/data/materialMapper.js`, `src/modules/reference/data/referenceMapper.js`

## Document Templates
- Document Templates page behavior: `src/modules/documents/templates/DocumentTemplatesPage.jsx`
- Upload form: `src/modules/documents/templates/components/TemplateUploadForm.jsx`
- Template table/details/status: `src/modules/documents/templates/components/TemplateTable.jsx`, `src/modules/documents/templates/components/TemplateDetails.jsx`, `src/modules/documents/templates/components/TemplateStatusBadge.jsx`
- Validation/business rules: `src/modules/documents/templates/validation/templateValidation.js`, `src/modules/documents/templates/services/templateService.js`
- Supabase Storage + metadata: `src/modules/documents/templates/data/templateRepository.js`
- DB/UI field mapping: `src/modules/documents/templates/data/templateMapper.js`
- DOCX generation: `src/modules/documents/generation/components/DocumentGenerationPage.jsx`, `src/modules/documents/generation/services/documentGenerationService.js`, `src/modules/documents/generation/engine/docxGenerator.js`
- Shared placeholder contract: `src/modules/documents/shared/placeholderMapper.js`, `src/modules/documents/shared/placeholderUtils.js`

## Orders
- Orders page behavior: `src/modules/orders/OrdersPage.jsx`
- Order form fields: `src/modules/orders/components/OrderForm.jsx`
- Order item fields: `src/modules/orders/components/OrderItemRow.jsx`, `src/modules/orders/components/OrderItemsEditor.jsx`
- Order details panel: `src/modules/orders/components/OrderDetails.jsx`
- Validation/business rules: `src/modules/orders/validation/orderValidation.js`
- Supabase CRUD: `src/modules/orders/data/orderRepository.js`
- DB/UI field mapping: `src/modules/orders/data/orderMapper.js`
- Commercial field constants: `src/modules/orders/constants/orderCommercialOptions.js`
- Commercial calculations: `src/modules/orders/utils/orderCommercialCalculations.js`
- Commercial contract notes: `docs/ORDERS-COMMERCIAL.md`

## Other modules
Orders, Contracts, Master Data, Analytics, Reports, and Settings have dedicated route placeholders. Reference Management and Document Templates are now implemented as dedicated modular V2 pages; migrate the remaining V1 areas one-by-one rather than copying the giant legacy view files.

## Supplier Evaluation
- Supplier evaluation page: `src/modules/supplier-evaluation/SupplierEvaluationPage.jsx`
- Supplier analytics page: `src/modules/supplier-evaluation/SupplierAnalyticsPage.jsx`
- Supplier evaluation repository/service: `src/modules/supplier-evaluation/data/supplierEvaluationRepository.js`, `src/modules/supplier-evaluation/services/supplierEvaluationService.js`
- Scoring config and calculations: `src/modules/supplier-evaluation/constants/supplierScoringConfig.js`, `src/modules/supplier-evaluation/utils/supplierScoring.js`
- Analytics calculations and dashboard: `src/modules/supplier-evaluation/analytics/supplierAnalyticsCalculations.js`, `src/modules/supplier-evaluation/analytics/supplierAnalyticsService.js`, `src/modules/supplier-evaluation/components/SupplierAnalyticsDashboard.jsx`
- Analytics charts/rankings: `src/modules/supplier-evaluation/components/SupplierPerformanceRanking.jsx`, `src/modules/supplier-evaluation/components/SupplierQualityRanking.jsx`, `src/modules/supplier-evaluation/components/SupplierDeliveryRanking.jsx`, `src/modules/supplier-evaluation/components/SupplierSpendRanking.jsx`, `src/modules/supplier-evaluation/components/SupplierPerformanceTrendChart.jsx`, `src/modules/supplier-evaluation/components/SupplierQualityTrendChart.jsx`, `src/modules/supplier-evaluation/components/SupplierDeliveryTrendChart.jsx`, `src/modules/supplier-evaluation/components/SupplierPerformanceVsSpend.jsx`, `src/modules/supplier-evaluation/components/PendingEvaluationsCard.jsx`

## Supplier Corrective Actions
- Corrective actions page: `src/modules/supplier-corrective-actions/SupplierCorrectiveActionsPage.jsx`
- Corrective action repository/service: `src/modules/supplier-corrective-actions/data/correctiveActionRepository.js`, `src/modules/supplier-corrective-actions/services/correctiveActionService.js`
- Corrective action mapper/validation: `src/modules/supplier-corrective-actions/data/correctiveActionMapper.js`, `src/modules/supplier-corrective-actions/validation/correctiveActionValidation.js`
- Corrective action catalogs/calculations: `src/modules/supplier-corrective-actions/constants/correctiveActionOptions.js`, `src/modules/supplier-corrective-actions/utils/correctiveActionCalculations.js`
- Corrective action components: `src/modules/supplier-corrective-actions/components/CorrectiveActionList.jsx`, `src/modules/supplier-corrective-actions/components/CorrectiveActionForm.jsx`, `src/modules/supplier-corrective-actions/components/CorrectiveActionDetails.jsx`, `src/modules/supplier-corrective-actions/components/CorrectiveActionStatusBadge.jsx`, `src/modules/supplier-corrective-actions/components/CorrectiveActionFilters.jsx`, `src/modules/supplier-corrective-actions/components/CorrectiveActionSummary.jsx`

## Procurement Intelligence
- Intelligence dashboard: `src/modules/procurement-intelligence/ProcurementIntelligencePage.jsx`
- Intelligence repository/service: `src/modules/procurement-intelligence/data/procurementIntelligenceRepository.js`, `src/modules/procurement-intelligence/services/procurementIntelligenceService.js`
- Intelligence calculations/options: `src/modules/procurement-intelligence/utils/procurementIntelligenceCalculations.js`, `src/modules/procurement-intelligence/constants/procurementIntelligenceOptions.js`
- Intelligence components: `src/modules/procurement-intelligence/components/ProcurementKpiCards.jsx`, `src/modules/procurement-intelligence/components/ProcurementFilters.jsx`, `src/modules/procurement-intelligence/components/ProcurementExceptionsPanel.jsx`, `src/modules/procurement-intelligence/components/OrderStatusBreakdown.jsx`, `src/modules/procurement-intelligence/components/OrderAgingTable.jsx`, `src/modules/procurement-intelligence/components/SpendBySupplier.jsx`, `src/modules/procurement-intelligence/components/SpendByMaterial.jsx`, `src/modules/procurement-intelligence/components/SpendByCategory.jsx`, `src/modules/procurement-intelligence/components/CommercialCompleteness.jsx`, `src/modules/procurement-intelligence/components/SupplierRiskSummary.jsx`
