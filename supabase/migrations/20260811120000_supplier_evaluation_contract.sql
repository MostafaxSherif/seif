-- Supplier evaluation contract
-- Historical order-line commercial values stay nullable because older rows may not have been captured.
-- order_id is RESTRICT so evaluation history is preserved if orders are physically removed.
-- order_line_id is SET NULL because order lines may be recreated during order edits, but evaluation history must remain understandable.
-- Snapshot columns keep evaluation lines interpretable even if the source order line later changes or disappears.
-- Derived metrics are stored as generated columns so the persisted values stay consistent with their source inputs.
-- Evaluator ownership is enforced with RLS using evaluated_by = auth.uid() for browser writes.

begin;

create table if not exists public.supplier_order_evaluations (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null,
  evaluated_by uuid not null references public.profiles(id) on delete restrict,
  supplier_name_snapshot text not null,
  evaluation_status text not null default 'pending',

  items_status text not null default 'pending',
  items_comment text not null default '',

  quality_percentage numeric(5,2),
  quality_comment text not null default '',

  delivery_place_status text not null default 'pending',
  delivery_place_comment text not null default '',

  conditions_status text not null default 'pending',
  conditions_comment text not null default '',

  packaging_status text not null default 'pending',
  packaging_comment text not null default '',

  documentation_status text not null default 'pending',
  documentation_comment text not null default '',

  expected_invoice_value numeric(18,4),
  actual_invoice_value numeric(18,4),
  invoice_variance numeric(18,4) generated always as (
    case
      when expected_invoice_value is null or actual_invoice_value is null then null
      else actual_invoice_value - expected_invoice_value
    end
  ) stored,
  invoice_variance_percentage numeric(10,4) generated always as (
    case
      when expected_invoice_value is null
        or actual_invoice_value is null
        or expected_invoice_value = 0 then null
      else ((actual_invoice_value - expected_invoice_value) / expected_invoice_value) * 100
    end
  ) stored,
  invoice_status text generated always as (
    case
      when expected_invoice_value is null or actual_invoice_value is null then 'pending'
      when actual_invoice_value = expected_invoice_value then 'accurate'
      else 'variance'
    end
  ) stored,
  invoice_comment text not null default '',

  overall_comment text not null default '',
  overall_score numeric(5,2),
  needs_review boolean generated always as (evaluation_status = 'needs_review') stored,

  evaluated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint supplier_order_evaluations_order_id_key unique (order_id),
  constraint supplier_order_evaluations_status_chk check (evaluation_status in ('pending', 'evaluated', 'needs_review')),
  constraint supplier_order_evaluations_items_status_chk check (items_status in ('pending', 'correct', 'partial_issue', 'wrong', 'na')),
  constraint supplier_order_evaluations_delivery_place_status_chk check (delivery_place_status in ('pending', 'compliant', 'not_compliant', 'na')),
  constraint supplier_order_evaluations_conditions_status_chk check (conditions_status in ('pending', 'compliant', 'partial_issue', 'not_compliant', 'na')),
  constraint supplier_order_evaluations_packaging_status_chk check (packaging_status in ('pending', 'good', 'minor_damage', 'major_damage', 'unacceptable', 'na')),
  constraint supplier_order_evaluations_documentation_status_chk check (documentation_status in ('pending', 'complete_correct', 'partial', 'incorrect', 'missing', 'na')),
  constraint supplier_order_evaluations_invoice_status_chk check (invoice_status in ('pending', 'accurate', 'variance'))
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'supplier_order_evaluations_order_id_fk'
      and conrelid = 'public.supplier_order_evaluations'::regclass
  ) then
    alter table public.supplier_order_evaluations
      add constraint supplier_order_evaluations_order_id_fk
      foreign key (order_id) references public.orders(id) on delete restrict;
  end if;
end $$;

create table if not exists public.supplier_order_evaluation_lines (
  id uuid primary key default gen_random_uuid(),
  evaluation_id uuid not null references public.supplier_order_evaluations(id) on delete cascade,
  order_line_id uuid references public.order_lines(id) on delete set null,

  line_number_snapshot integer not null,
  material_code_snapshot text not null,
  description_snapshot text not null,
  unit_snapshot text not null,

  ordered_quantity numeric(18,4) not null,
  received_quantity numeric(18,4),
  quantity_variance numeric(18,4) generated always as (
    case
      when received_quantity is null then null
      else received_quantity - ordered_quantity
    end
  ) stored,
  quantity_variance_percentage numeric(10,4) generated always as (
    case
      when received_quantity is null or ordered_quantity = 0 then null
      else ((received_quantity - ordered_quantity) / ordered_quantity) * 100
    end
  ) stored,
  quantity_status text generated always as (
    case
      when received_quantity is null then 'pending'
      when received_quantity = ordered_quantity then 'exact'
      when received_quantity < ordered_quantity then 'short'
      else 'over'
    end
  ) stored,

  expected_delivery_date date,
  actual_delivery_date date,
  delivery_days_variance integer generated always as (
    case
      when expected_delivery_date is null or actual_delivery_date is null then null
      else actual_delivery_date - expected_delivery_date
    end
  ) stored,
  delivery_status text generated always as (
    case
      when expected_delivery_date is null or actual_delivery_date is null then 'pending'
      when actual_delivery_date = expected_delivery_date then 'on_time'
      when actual_delivery_date < expected_delivery_date then 'early'
      else 'late'
    end
  ) stored,

  comment text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint supplier_order_evaluation_lines_qty_status_chk check (quantity_status in ('pending', 'exact', 'short', 'over')),
  constraint supplier_order_evaluation_lines_delivery_status_chk check (delivery_status in ('pending', 'on_time', 'early', 'late'))
);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'supplier_order_evaluation_lines_evaluation_id_fk'
      and conrelid = 'public.supplier_order_evaluation_lines'::regclass
  ) then
    alter table public.supplier_order_evaluation_lines
      add constraint supplier_order_evaluation_lines_evaluation_id_fk
      foreign key (evaluation_id) references public.supplier_order_evaluations(id) on delete cascade;
  end if;
end $$;

alter table public.supplier_order_evaluations
  enable row level security;

alter table public.supplier_order_evaluation_lines
  enable row level security;

create index if not exists supplier_order_evaluations_order_id_idx on public.supplier_order_evaluations (order_id);
create index if not exists supplier_order_evaluations_evaluated_by_idx on public.supplier_order_evaluations (evaluated_by);
create index if not exists supplier_order_evaluation_lines_evaluation_id_idx on public.supplier_order_evaluation_lines (evaluation_id);
create index if not exists supplier_order_evaluation_lines_order_line_id_idx on public.supplier_order_evaluation_lines (order_line_id);

alter table public.order_lines
  add column if not exists unit_price numeric(18,4);

alter table public.order_lines
  add column if not exists currency char(3);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'order_lines_currency_chk'
      and conrelid = 'public.order_lines'::regclass
  ) then
    alter table public.order_lines
      add constraint order_lines_currency_chk
      check (currency is null or btrim(currency) ~ '^[A-Z]{3}$');
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_order_evaluations_set_updated_at'
  ) then
    create trigger supplier_order_evaluations_set_updated_at
      before update on public.supplier_order_evaluations
      for each row execute function public.tg_set_updated_at();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_order_evaluation_lines_set_updated_at'
  ) then
    create trigger supplier_order_evaluation_lines_set_updated_at
      before update on public.supplier_order_evaluation_lines
      for each row execute function public.tg_set_updated_at();
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluations'
      and policyname = 'supplier_order_evaluations_read_authenticated'
  ) then
    create policy supplier_order_evaluations_read_authenticated
      on public.supplier_order_evaluations
      for select
      using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluations'
      and policyname = 'supplier_order_evaluations_insert_own'
  ) then
    create policy supplier_order_evaluations_insert_own
      on public.supplier_order_evaluations
      for insert
      with check (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or evaluated_by = auth.uid()
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluations'
      and policyname = 'supplier_order_evaluations_update_own'
  ) then
    create policy supplier_order_evaluations_update_own
      on public.supplier_order_evaluations
      for update
      using (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or evaluated_by = auth.uid()
      )
      with check (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or evaluated_by = auth.uid()
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluations'
      and policyname = 'supplier_order_evaluations_delete_admin'
  ) then
    create policy supplier_order_evaluations_delete_admin
      on public.supplier_order_evaluations
      for delete
      using (auth.role() = 'service_role' or public.is_admin_user());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluation_lines'
      and policyname = 'supplier_order_evaluation_lines_read_authenticated'
  ) then
    create policy supplier_order_evaluation_lines_read_authenticated
      on public.supplier_order_evaluation_lines
      for select
      using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluation_lines'
      and policyname = 'supplier_order_evaluation_lines_insert_own_parent'
  ) then
    create policy supplier_order_evaluation_lines_insert_own_parent
      on public.supplier_order_evaluation_lines
      for insert
      with check (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or exists (
          select 1
          from public.supplier_order_evaluations e
          where e.id = evaluation_id
            and e.evaluated_by = auth.uid()
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluation_lines'
      and policyname = 'supplier_order_evaluation_lines_update_own_parent'
  ) then
    create policy supplier_order_evaluation_lines_update_own_parent
      on public.supplier_order_evaluation_lines
      for update
      using (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or exists (
          select 1
          from public.supplier_order_evaluations e
          where e.id = evaluation_id
            and e.evaluated_by = auth.uid()
        )
      )
      with check (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or exists (
          select 1
          from public.supplier_order_evaluations e
          where e.id = evaluation_id
            and e.evaluated_by = auth.uid()
        )
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_order_evaluation_lines'
      and policyname = 'supplier_order_evaluation_lines_delete_admin'
  ) then
    create policy supplier_order_evaluation_lines_delete_admin
      on public.supplier_order_evaluation_lines
      for delete
      using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

commit;
