# V2 Architecture

V2 replaces V1's manual DOM lifecycle (`root.innerHTML`, repeated event rebinding, async route teardown) with React component state and route ownership.

## Layer rule

`Page -> Service -> Repository -> Supabase`

- **Page/components:** rendering and user interaction only.
- **Service:** validation/business rules only.
- **Repository:** database calls only.
- **Mapper:** translates database column names to UI names.

Never call Supabase directly from a React page. Never manipulate DOM manually inside modules.
