# Clorox Procurement Portal V2

Clean frontend migration foundation created from the uploaded V1 portal.

## Why V2
V1 accumulated large view files, manual DOM replacement, async rerenders and mixed data contracts. V2 separates UI, business logic and Supabase access so individual features can be edited safely.

## Setup
1. Copy `.env.example` to `.env.local`.
2. Put the existing Supabase URL and publishable/anon key in `.env.local`.
3. Run `npm install`.
4. Run `npm run dev`.

## What is functional in this foundation
- Auth/session shell
- Navigation
- Suppliers list
- Create Supplier
- Edit Supplier
- Delete Supplier

Other routes are intentionally isolated placeholders ready for migration.

Read `docs/CODE-MAP.md` and `docs/HOW-TO-EDIT.md` first.
