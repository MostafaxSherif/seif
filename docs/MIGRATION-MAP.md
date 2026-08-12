# V1 -> V2 Migration Map

## Already implemented in this V2 foundation
- React/Vite application shell
- Protected routing
- Supabase Auth session ownership
- Suppliers list/create/edit/delete architecture
- Comments + edit map documentation

## Next migration order
1. Materials + Reference Master Data
2. Orders + order lines
3. Contracts / Purchase Order generation
4. Reference Management
5. Supplier contacts/performance/intelligence tabs
6. Reports + Procurement Analytics
7. Settings + Excel import/export
8. Full browser QA and production-data import

## Rule
Do not copy giant V1 view files into V2. Extract business rules and data mapping, then rebuild the UI as small components.
