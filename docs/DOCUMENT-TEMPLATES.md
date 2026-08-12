# Document Templates

## Purpose
This module lets an authorized user upload, version, activate/deactivate, list, download, and generate DOCX templates from Supabase Storage.

## File Map
- Page orchestration: `src/modules/documents/templates/DocumentTemplatesPage.jsx`
- Upload form: `src/modules/documents/templates/components/TemplateUploadForm.jsx`
- Table/list: `src/modules/documents/templates/components/TemplateTable.jsx`
- Details panel: `src/modules/documents/templates/components/TemplateDetails.jsx`
- Status badge: `src/modules/documents/templates/components/TemplateStatusBadge.jsx`
- DOCX generation page: `src/modules/documents/generation/components/DocumentGenerationPage.jsx`
- Validation: `src/modules/documents/templates/validation/templateValidation.js`
- Supabase Storage + metadata access: `src/modules/documents/templates/data/templateRepository.js`
- DB/UI mapping: `src/modules/documents/templates/data/templateMapper.js`
- Business rules/versioning: `src/modules/documents/templates/services/templateService.js`

## Upload Flow
React component -> service -> repository -> Supabase Storage and Supabase Database

The service validates the `.docx` file and template metadata, uploads the file to the `document-templates` bucket, then stores metadata in `document_templates`.

## File Validation
Allowed document types and file-size rules live in `src/modules/documents/templates/validation/templateValidation.js`.

## Supabase Storage Logic
Storage uploads, signed download URLs, and file removals live in `src/modules/documents/templates/data/templateRepository.js`.

## Metadata Queries
The `document_templates` reads and writes live in `src/modules/documents/templates/data/templateRepository.js`.

## Versioning Logic
Version assignment lives in `src/modules/documents/templates/services/templateService.js`.
Version is stored in `metadata.version` because the schema already supports JSON metadata.

## Allowed Document Types
Edit the `allowedTypes` list in `src/modules/documents/templates/DocumentTemplatesPage.jsx`.

## Manual Replace/Update
Use the page’s Replace action. It uploads a new `.docx` and writes a new version number into metadata while keeping the storage path and metadata in sync.

## Placeholder Scanning
Placeholder scanning reads the uploaded DOCX from Supabase Storage, unzips the XML parts, and extracts normalized `{{...}}` tokens.

Supported syntax:
- `{{PO_NUMBER}}`
- `{{ PO_NUMBER }}`

Scanned DOCX regions:
- body/document XML
- headers
- footers
- tables when present in those XML parts

Parser/regex logic lives in:
- `src/modules/documents/templates/scanning/placeholderScanner.js`

Scan persistence lives in:
- `src/modules/documents/templates/scanning/templateScanRepository.js`
- `src/modules/documents/templates/scanning/templateScanService.js`

Scan results are stored in:
- `document_template_placeholders`
- `document_template_scan_results`

To change placeholder syntax later, update the normalization and regex in `placeholderScanner.js`.

## Placeholder Mapping
Placeholder mapping supports three modes:
- Portal Field
- Manual Input
- Repeating Item

The special `{{#ITEMS}}` token is treated as a repeating block for Order Items.

Supported field catalogs live in:
- `src/modules/documents/templates/mapping/placeholderFieldCatalog.js`

Persistence lives in:
- `src/modules/documents/templates/mapping/placeholderMappingRepository.js`
- `src/modules/documents/templates/mapping/placeholderMappingService.js`

Unmapped placeholders remain explicitly unmapped.
Previously saved invalid keys are shown as invalid instead of crashing the UI.

Repeating item generation is not implemented yet. This phase only defines and persists the mapping contract.

## DOCX Generation
The browser-side generation flow lives in:
- `src/modules/documents/generation/components/DocumentGenerationPage.jsx`
- `src/modules/documents/generation/services/documentGenerationService.js`
- `src/modules/documents/generation/engine/docxGenerator.js`

Generation loads the selected template, resolves its saved placeholder mappings, fills scalar values, expands repeating order-line placeholders from the selected order, and downloads a generated DOCX locally in the browser.

Manual placeholder fields appear as editable inputs on the generation page. Repeating item placeholders are read from the selected order's persisted line items.

## Shared Placeholder Contract
The canonical placeholder mapper lives in:
- `src/modules/documents/shared/placeholderMapper.js`
- `src/modules/documents/shared/placeholderUtils.js`

All document placeholder reads and writes should use the shared mapper so scanning, mapping, and generation stay on the same contract.
