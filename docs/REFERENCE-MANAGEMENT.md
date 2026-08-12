# Reference Management

## Purpose
This module manages the shared procurement reference data used by the portal:
- Materials
- Units
- Delivery Terms
- Status Values

The UI is built in React + Vite and follows the same page/service/repository split used by Suppliers.

## File Map
- Page shell and tab switching: `src/modules/reference/ReferenceManagementPage.jsx`
- Material form: `src/modules/reference/components/MaterialForm.jsx`
- Material filters: `src/modules/reference/components/MaterialFilters.jsx`
- Material table: `src/modules/reference/components/MaterialsTable.jsx`
- Shared list editor for Units, Delivery Terms, and Status Values: `src/modules/reference/components/ReferenceListEditor.jsx`
- Material validation: `src/modules/reference/validation/materialValidation.js`
- Material database mapping: `src/modules/reference/data/materialMapper.js`
- Reference-list database mapping: `src/modules/reference/data/referenceMapper.js`
- Material Supabase access: `src/modules/reference/data/materialRepository.js`
- Reference-list Supabase access: `src/modules/reference/data/referenceRepository.js`
- Service layer: `src/modules/reference/services/materialService.js`, `src/modules/reference/services/referenceService.js`

## Where To Edit Material Fields
Edit `src/modules/reference/components/MaterialForm.jsx`.
Update the default object in the same file if a field is added or removed.
If the Supabase column name differs, update `src/modules/reference/data/materialMapper.js`.

## Where To Edit Validation
Material-specific rules live in `src/modules/reference/validation/materialValidation.js`.

## Where Supabase Queries Live
- Materials: `src/modules/reference/data/materialRepository.js`
- Units, Delivery Terms, Status Values: `src/modules/reference/data/referenceRepository.js`

## Where UI/DB Mapping Lives
- Materials: `src/modules/reference/data/materialMapper.js`
- Shared reference lists: `src/modules/reference/data/referenceMapper.js`

## Where Reference Lists Are Maintained
The editable tabs for Units, Delivery Terms, and Status Values are all driven by `ReferenceListEditor`.
Their repository targets are selected in `src/modules/reference/services/referenceService.js`.

## CRUD Flow
React Component -> Service -> Repository -> Supabase

The component owns page state and user interaction. The service validates and normalizes data. The repository performs the actual table query. The mapper converts between database column names and React-friendly field names.

