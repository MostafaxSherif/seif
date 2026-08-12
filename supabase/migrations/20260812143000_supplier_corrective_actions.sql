-- Supplier corrective actions contract
-- Supplier corrective actions are follow-up records linked to evaluation history.
-- order_id and evaluation_id are nullable because an issue may be created from either a supplier-level or order-level review.
-- supplier_name_snapshot is stored so historical actions remain readable even if upstream supplier labels change.
-- closed_at is managed by the application layer when status transitions to closed.
-- updated_at uses the shared project trigger helper.

begin;

create table if not exists public.supplier_corrective_actions (
  id uuid primary key default gen_random_uuid(),
  supplier_name_snapshot text not null,
  order_id uuid,
  evaluation_id uuid,
  title text not null,
  issue_category text not null,
  description text,
  severity text not null default 'medium',
  assigned_to uuid,
  due_date date,
  status text not null default 'open',
  resolution_notes text,
  closed_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint supplier_corrective_actions_order_id_fk
    foreign key (order_id) references public.orders(id) on delete set null,
  constraint supplier_corrective_actions_evaluation_id_fk
    foreign key (evaluation_id) references public.supplier_order_evaluations(id) on delete set null,
  constraint supplier_corrective_actions_assigned_to_fk
    foreign key (assigned_to) references public.profiles(id) on delete set null,
  constraint supplier_corrective_actions_issue_category_chk
    check (issue_category in ('quality', 'quantity', 'delivery', 'specification', 'packaging', 'documentation', 'invoice', 'commercial', 'compliance', 'other')),
  constraint supplier_corrective_actions_severity_chk
    check (severity in ('low', 'medium', 'high', 'critical')),
  constraint supplier_corrective_actions_status_chk
    check (status in ('open', 'in_progress', 'waiting_supplier', 'resolved', 'closed', 'cancelled')),
  constraint supplier_corrective_actions_resolution_notes_chk
    check (
      status not in ('resolved', 'closed')
      or nullif(btrim(resolution_notes), '') is not null
    )
);

alter table public.supplier_corrective_actions
  enable row level security;

create index if not exists supplier_corrective_actions_supplier_name_snapshot_idx on public.supplier_corrective_actions (supplier_name_snapshot);
create index if not exists supplier_corrective_actions_order_id_idx on public.supplier_corrective_actions (order_id);
create index if not exists supplier_corrective_actions_evaluation_id_idx on public.supplier_corrective_actions (evaluation_id);
create index if not exists supplier_corrective_actions_assigned_to_idx on public.supplier_corrective_actions (assigned_to);
create index if not exists supplier_corrective_actions_status_idx on public.supplier_corrective_actions (status);
create index if not exists supplier_corrective_actions_due_date_idx on public.supplier_corrective_actions (due_date);

create or replace function public.tg_supplier_corrective_actions_immutable_created_by()
returns trigger
language plpgsql
as $function$
begin
  if new.created_by is distinct from old.created_by then
    raise exception 'created_by is immutable on supplier_corrective_actions';
  end if;

  return new;
end;
$function$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_corrective_actions_set_updated_at'
      and tgrelid = 'public.supplier_corrective_actions'::regclass
  ) then
    create trigger supplier_corrective_actions_set_updated_at
      before update on public.supplier_corrective_actions
      for each row execute function public.tg_set_updated_at();
  end if;

  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_corrective_actions_immutable_created_by'
      and tgrelid = 'public.supplier_corrective_actions'::regclass
  ) then
    create trigger supplier_corrective_actions_immutable_created_by
      before update on public.supplier_corrective_actions
      for each row execute function public.tg_supplier_corrective_actions_immutable_created_by();
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_corrective_actions'
      and policyname = 'supplier_corrective_actions_read_authenticated'
  ) then
    create policy supplier_corrective_actions_read_authenticated
      on public.supplier_corrective_actions
      for select
      using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_corrective_actions'
      and policyname = 'supplier_corrective_actions_insert_own'
  ) then
    create policy supplier_corrective_actions_insert_own
      on public.supplier_corrective_actions
      for insert
      with check (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or created_by = auth.uid()
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_corrective_actions'
      and policyname = 'supplier_corrective_actions_update_owner_or_admin'
  ) then
    create policy supplier_corrective_actions_update_owner_or_admin
      on public.supplier_corrective_actions
      for update
      using (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or created_by = auth.uid()
        or assigned_to = auth.uid()
      )
      with check (
        auth.role() = 'service_role'
        or public.is_admin_user()
        or created_by = auth.uid()
        or assigned_to = auth.uid()
      );
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_corrective_actions'
      and policyname = 'supplier_corrective_actions_delete_admin'
  ) then
    create policy supplier_corrective_actions_delete_admin
      on public.supplier_corrective_actions
      for delete
      using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

commit;
