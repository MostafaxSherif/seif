-- Clorox Procurement Portal
-- Supabase production schema bootstrap
-- Generated from a full application inventory review.

begin;

create extension if not exists pgcrypto;
create extension if not exists citext;

do $$
begin
  create type public.user_status as enum ('active', 'inactive', 'suspended');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.template_scan_status as enum (
    'not_scanned',
    'scanning',
    'scanned',
    'scanned_with_warnings',
    'scan_failed'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.document_job_status as enum (
    'queued',
    'processing',
    'success',
    'partial_success',
    'failed',
    'cancelled'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.reference_issue_severity as enum ('critical', 'warning', 'informational', 'healthy');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.reference_issue_status as enum ('open', 'resolved', 'ignored', 'rechecked');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.report_run_status as enum ('queued', 'running', 'success', 'failed');
exception
  when duplicate_object then null;
end $$;

create or replace function public.tg_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  role_key text not null unique,
  role_name text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email citext unique,
  full_name text not null default '',
  avatar_url text not null default '',
  status public.user_status not null default 'active',
  metadata jsonb not null default '{}'::jsonb,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create or replace function public.is_admin_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = auth.uid()
      and r.role_key = 'admin'
  );
$$;

create or replace function public.current_user_is(user_id uuid)
returns boolean
language sql
stable
as $$
  select auth.uid() is not null and auth.uid() = user_id;
$$;

create table if not exists public.app_settings (
  id uuid primary key default gen_random_uuid(),
  setting_key text not null unique,
  setting_value jsonb not null default '{}'::jsonb,
  description text not null default '',
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  preference_key text not null,
  preference_value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, preference_key)
);

create table if not exists public.integration_settings (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  setting_key text not null,
  setting_value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, setting_key)
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  supplier_code text not null unique,
  company_name text not null,
  full_address text not null default '',
  status text not null default 'Active',
  preferred_supplier boolean not null default false,
  notes text not null default '',
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists suppliers_company_name_idx on public.suppliers using gin (to_tsvector('simple', company_name));
create index if not exists suppliers_status_idx on public.suppliers(status);
create index if not exists suppliers_preferred_idx on public.suppliers(preferred_supplier);

create table if not exists public.supplier_contacts (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  contact_name text not null,
  job_title text not null default '',
  emails jsonb not null default '[]'::jsonb,
  phones jsonb not null default '[]'::jsonb,
  notes text not null default '',
  is_primary boolean not null default false,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists supplier_contacts_supplier_idx on public.supplier_contacts (supplier_id);

create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  material_code text not null unique,
  manufacture_description text not null,
  supplier_description text not null default '',
  supplier_name text not null default '',
  unit text not null default '',
  item_group text not null default '',
  category text not null default '',
  status text not null default 'Active',
  active boolean not null default true,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists materials_manufacture_description_idx on public.materials using gin (to_tsvector('simple', manufacture_description));
create index if not exists materials_supplier_name_idx on public.materials using gin (to_tsvector('simple', supplier_name));
create index if not exists materials_status_idx on public.materials(status);
create index if not exists materials_active_idx on public.materials(active);

create table if not exists public.material_aliases (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials(id) on delete cascade,
  alias text not null,
  alias_type text not null default 'manual',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (material_id, alias)
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  unit_name text not null unique,
  status text not null default 'Active',
  active boolean not null default true,
  display_order integer not null default 0,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.delivery_terms (
  id uuid primary key default gen_random_uuid(),
  delivery_term text not null unique,
  status text not null default 'Active',
  active boolean not null default true,
  display_order integer not null default 0,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.status_values (
  id uuid primary key default gen_random_uuid(),
  status_value text not null unique,
  status text not null default 'Active',
  active boolean not null default true,
  display_order integer not null default 0,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reference_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  entity_type text not null,
  entity_key text not null,
  created_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_key)
);

create table if not exists public.reference_saved_views (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module text not null,
  view_name text not null,
  filters jsonb not null default '{}'::jsonb,
  visible_columns jsonb not null default '[]'::jsonb,
  sort_state jsonb not null default '{}'::jsonb,
  page_size integer not null default 25,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, module, view_name)
);

create table if not exists public.reference_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  timestamp timestamptz not null default now(),
  action text not null,
  entity_type text not null,
  entity_name text not null default '',
  summary text not null default '',
  source text not null default 'ui',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists reference_activity_timestamp_idx on public.reference_activity (timestamp desc);

create table if not exists public.reference_undo_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  entity_type text not null,
  entity_key text not null,
  action_type text not null,
  payload jsonb not null default '{}'::jsonb,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reference_usage_snapshots (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_key text not null,
  usage jsonb not null default '{}'::jsonb,
  metrics jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (entity_type, entity_key, computed_at)
);

create table if not exists public.reference_health_issues (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_key text not null,
  issue_code text not null,
  severity public.reference_issue_severity not null,
  status public.reference_issue_status not null default 'open',
  title text not null,
  description text not null default '',
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reference_health_issues_entity_idx on public.reference_health_issues(entity_type, entity_key);
create index if not exists reference_health_issues_status_idx on public.reference_health_issues(status, severity);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  issuing_date date,
  supplier_name text not null default '',
  delivery_term text not null default '',
  status text not null default 'Draft',
  rdd date,
  ets_etd date,
  eta date,
  ata date,
  arrived_at_warehouse date,
  notes text not null default '',
  archived boolean not null default false,
  version integer not null default 1,
  last_request_id uuid,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_supplier_name_idx on public.orders using gin (to_tsvector('simple', supplier_name));
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_archived_idx on public.orders(archived);
create index if not exists orders_issuing_date_idx on public.orders(issuing_date desc);

create table if not exists public.order_metadata (
  order_id uuid primary key references public.orders(id) on delete cascade,
  record_id uuid not null default gen_random_uuid(),
  archive_state boolean not null default false,
  version integer not null default 1,
  last_request_id uuid,
  retry_count integer not null default 0,
  sync_state text not null default 'pending',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  line_number integer not null,
  material_id uuid references public.materials(id) on delete set null,
  material_code text not null default '',
  manufacture_description text not null default '',
  supplier_description text not null default '',
  supplier_name text not null default '',
  quantity numeric(18, 4) not null default 0,
  unit text not null default '',
  item_group text not null default '',
  category text not null default '',
  delivery_date date,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (order_id, line_number)
);

create index if not exists order_lines_order_idx on public.order_lines(order_id);
create index if not exists order_lines_material_code_idx on public.order_lines(material_code);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  previous_status text not null default '',
  new_status text not null default '',
  changed_by uuid references public.profiles(id) on delete set null,
  source text not null default 'ui',
  metadata jsonb not null default '{}'::jsonb,
  changed_at timestamptz not null default now()
);

create table if not exists public.order_audit_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  action text not null,
  previous_value jsonb not null default '{}'::jsonb,
  new_value jsonb not null default '{}'::jsonb,
  source text not null default 'ui',
  created_at timestamptz not null default now()
);

create table if not exists public.order_attachments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  bucket_id text not null default 'generated-documents',
  file_path text not null,
  file_name text not null,
  mime_type text not null default 'application/octet-stream',
  size_bytes bigint not null default 0,
  uploaded_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_templates (
  id uuid primary key default gen_random_uuid(),
  template_name text not null,
  category text not null,
  original_file_name text not null,
  stored_file_name text not null,
  relative_path text not null,
  file_size bigint not null default 0,
  scan_status public.template_scan_status not null default 'not_scanned',
  validation_status text not null default 'Not Validated',
  placeholder_count integer not null default 0,
  last_scanned_at timestamptz,
  last_modified_at timestamptz,
  owner_id uuid references public.profiles(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists document_templates_category_idx on public.document_templates(category);
create index if not exists document_templates_scan_status_idx on public.document_templates(scan_status);

create table if not exists public.document_template_placeholders (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.document_templates(id) on delete cascade,
  placeholder_name text not null,
  raw_token text not null,
  mapping_type text not null default 'dynamic',
  source text not null default '',
  manual_value text not null default '',
  required boolean not null default true,
  scope text not null default 'order',
  status text not null default 'missing_mapping',
  is_repeatable boolean not null default false,
  sort_order integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (template_id, placeholder_name, raw_token)
);

create table if not exists public.document_template_scan_results (
  id uuid primary key default gen_random_uuid(),
  template_id uuid not null references public.document_templates(id) on delete cascade,
  scan_status public.template_scan_status not null,
  placeholder_count integer not null default 0,
  warnings jsonb not null default '[]'::jsonb,
  diff jsonb not null default '{}'::jsonb,
  detected_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.document_generation_jobs (
  id uuid primary key default gen_random_uuid(),
  template_id uuid references public.document_templates(id) on delete set null,
  document_type text not null default 'purchase-order',
  source_type text not null default '',
  source_ref_id text not null default '',
  format text not null default 'docx',
  status public.document_job_status not null default 'queued',
  request_payload jsonb not null default '{}'::jsonb,
  resolved_payload jsonb not null default '{}'::jsonb,
  output_file_path text not null default '',
  output_pdf_path text not null default '',
  error_code text not null default '',
  error_message text not null default '',
  duration_ms integer not null default 0,
  user_id uuid references public.profiles(id) on delete set null,
  generated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.document_files (
  id uuid primary key default gen_random_uuid(),
  generation_job_id uuid not null references public.document_generation_jobs(id) on delete cascade,
  bucket_id text not null,
  file_path text not null,
  file_name text not null,
  file_format text not null,
  mime_type text not null default 'application/octet-stream',
  size_bytes bigint not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.generation_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  draft_key text not null,
  module text not null,
  data jsonb not null default '{}'::jsonb,
  last_saved_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, draft_key)
);

create table if not exists public.supplier_history_events (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  category text not null,
  event_date date,
  event_payload jsonb not null default '{}'::jsonb,
  source_order_id uuid references public.orders(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.supplier_performance_metrics (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  period_key text not null,
  coverage_pct numeric(6, 2) not null default 0,
  total_purchase_orders integer not null default 0,
  on_time_delivery_pct numeric(6, 2),
  late_deliveries integer,
  average_delay numeric(10, 2),
  average_price numeric(18, 4),
  quantity_accuracy numeric(6, 2),
  packaging_score numeric(6, 2),
  documentation_score numeric(6, 2),
  invoice_accuracy numeric(6, 2),
  quality_score numeric(6, 2),
  overall_score numeric(6, 2),
  ranking_eligible boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  computed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (supplier_id, period_key)
);

create table if not exists public.supplier_score_snapshots (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  snapshot_date date not null,
  score_breakdown jsonb not null default '{}'::jsonb,
  trend jsonb not null default '{}'::jsonb,
  overall_score numeric(6, 2),
  data_coverage numeric(6, 2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (supplier_id, snapshot_date)
);

create table if not exists public.supplier_rankings (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null,
  rank_scope text not null default 'overall',
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  rank integer not null,
  overall_score numeric(6, 2),
  data_coverage numeric(6, 2),
  eligible boolean not null default false,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (snapshot_date, rank_scope, supplier_id)
);

create table if not exists public.supplier_comparisons (
  id uuid primary key default gen_random_uuid(),
  comparison_key text not null unique,
  left_supplier_id uuid not null references public.suppliers(id) on delete cascade,
  right_supplier_id uuid not null references public.suppliers(id) on delete cascade,
  compared_at timestamptz not null default now(),
  metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.supplier_trend_points (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  metric_key text not null,
  period_key text not null,
  value numeric(18, 4) not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (supplier_id, metric_key, period_key)
);

create table if not exists public.supplier_risk_scores (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references public.suppliers(id) on delete cascade,
  risk_level text not null,
  risk_reasons jsonb not null default '[]'::jsonb,
  score numeric(6, 2),
  evaluated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  report_key text not null,
  report_name text not null,
  config jsonb not null default '{}'::jsonb,
  favorite boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, report_key)
);

create table if not exists public.report_filters (
  id uuid primary key default gen_random_uuid(),
  saved_report_id uuid not null references public.saved_reports(id) on delete cascade,
  filter_key text not null,
  filter_value jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_runs (
  id uuid primary key default gen_random_uuid(),
  report_key text not null,
  user_id uuid references public.profiles(id) on delete set null,
  params jsonb not null default '{}'::jsonb,
  result_summary jsonb not null default '{}'::jsonb,
  status public.report_run_status not null default 'queued',
  run_at timestamptz not null default now(),
  duration_ms integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.report_exports (
  id uuid primary key default gen_random_uuid(),
  report_run_id uuid references public.report_runs(id) on delete set null,
  export_format text not null,
  file_name text not null,
  file_path text not null,
  exported_by uuid references public.profiles(id) on delete set null,
  exported_at timestamptz not null default now(),
  status text not null default 'success',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_key text not null unique,
  snapshot_date date not null,
  metrics jsonb not null default '{}'::jsonb,
  generated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.dashboard_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_key text not null unique,
  snapshot_date date not null,
  payload jsonb not null default '{}'::jsonb,
  generated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.backup_jobs (
  id uuid primary key default gen_random_uuid(),
  job_type text not null default 'export',
  status text not null default 'queued',
  file_name text not null default '',
  file_path text not null default '',
  summary jsonb not null default '{}'::jsonb,
  requested_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.restore_jobs (
  id uuid primary key default gen_random_uuid(),
  backup_job_id uuid references public.backup_jobs(id) on delete set null,
  status text not null default 'queued',
  summary jsonb not null default '{}'::jsonb,
  requested_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reset_jobs (
  id uuid primary key default gen_random_uuid(),
  reset_type text not null,
  status text not null default 'queued',
  confirmation_token text not null default '',
  summary jsonb not null default '{}'::jsonb,
  requested_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.maintenance_jobs (
  id uuid primary key default gen_random_uuid(),
  job_key text not null unique,
  status text not null default 'queued',
  payload jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  requested_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.storage_usage_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null default current_date,
  total_bytes bigint not null default 0,
  backup_size_bytes bigint not null default 0,
  generated_docs_bytes bigint not null default 0,
  uploaded_files_bytes bigint not null default 0,
  counts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (snapshot_date)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id uuid,
  action text not null,
  previous_value jsonb not null default '{}'::jsonb,
  new_value jsonb not null default '{}'::jsonb,
  changed_by uuid references public.profiles(id) on delete set null,
  source text not null default 'ui',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  notification_type text not null,
  title text not null,
  body text not null default '',
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notifications_user_idx on public.notifications(user_id, read_at);

create or replace function public.create_profile_for_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, status, metadata)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    'active',
    coalesce(new.raw_user_meta_data, '{}'::jsonb)
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = excluded.full_name,
        avatar_url = excluded.avatar_url,
        updated_at = now();

  insert into public.user_roles (user_id, role_id)
  select new.id, r.id
  from public.roles r
  where r.role_key = 'user'
  on conflict do nothing;

  return new;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'on_auth_user_created'
      and tgrelid = 'auth.users'::regclass
  ) then
    create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.create_profile_for_user();
  end if;
end $$;

do $$
begin
  if not exists (
    select 1 from public.roles where role_key = 'admin'
  ) then
    insert into public.roles (role_key, role_name, description) values
      ('admin', 'Admin', 'Full administrative access across the portal'),
      ('user', 'User', 'Standard portal access with record-scoped permissions');
  end if;
end $$;

-- updated_at triggers
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'roles_updated_at'
      and tgrelid = 'public.roles'::regclass
  ) then
    create trigger roles_updated_at before update on public.roles for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'profiles_updated_at'
      and tgrelid = 'public.profiles'::regclass
  ) then
    create trigger profiles_updated_at before update on public.profiles for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'app_settings_updated_at'
      and tgrelid = 'public.app_settings'::regclass
  ) then
    create trigger app_settings_updated_at before update on public.app_settings for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'user_preferences_updated_at'
      and tgrelid = 'public.user_preferences'::regclass
  ) then
    create trigger user_preferences_updated_at before update on public.user_preferences for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'integration_settings_updated_at'
      and tgrelid = 'public.integration_settings'::regclass
  ) then
    create trigger integration_settings_updated_at before update on public.integration_settings for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'suppliers_updated_at'
      and tgrelid = 'public.suppliers'::regclass
  ) then
    create trigger suppliers_updated_at before update on public.suppliers for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_contacts_updated_at'
      and tgrelid = 'public.supplier_contacts'::regclass
  ) then
    create trigger supplier_contacts_updated_at before update on public.supplier_contacts for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'materials_updated_at'
      and tgrelid = 'public.materials'::regclass
  ) then
    create trigger materials_updated_at before update on public.materials for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'material_aliases_updated_at'
      and tgrelid = 'public.material_aliases'::regclass
  ) then
    create trigger material_aliases_updated_at before update on public.material_aliases for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'units_updated_at'
      and tgrelid = 'public.units'::regclass
  ) then
    create trigger units_updated_at before update on public.units for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'delivery_terms_updated_at'
      and tgrelid = 'public.delivery_terms'::regclass
  ) then
    create trigger delivery_terms_updated_at before update on public.delivery_terms for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'status_values_updated_at'
      and tgrelid = 'public.status_values'::regclass
  ) then
    create trigger status_values_updated_at before update on public.status_values for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'reference_saved_views_updated_at'
      and tgrelid = 'public.reference_saved_views'::regclass
  ) then
    create trigger reference_saved_views_updated_at before update on public.reference_saved_views for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'reference_undo_actions_updated_at'
      and tgrelid = 'public.reference_undo_actions'::regclass
  ) then
    create trigger reference_undo_actions_updated_at before update on public.reference_undo_actions for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'reference_health_issues_updated_at'
      and tgrelid = 'public.reference_health_issues'::regclass
  ) then
    create trigger reference_health_issues_updated_at before update on public.reference_health_issues for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'orders_updated_at'
      and tgrelid = 'public.orders'::regclass
  ) then
    create trigger orders_updated_at before update on public.orders for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'order_metadata_updated_at'
      and tgrelid = 'public.order_metadata'::regclass
  ) then
    create trigger order_metadata_updated_at before update on public.order_metadata for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'order_lines_updated_at'
      and tgrelid = 'public.order_lines'::regclass
  ) then
    create trigger order_lines_updated_at before update on public.order_lines for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'order_attachments_updated_at'
      and tgrelid = 'public.order_attachments'::regclass
  ) then
    create trigger order_attachments_updated_at before update on public.order_attachments for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'document_templates_updated_at'
      and tgrelid = 'public.document_templates'::regclass
  ) then
    create trigger document_templates_updated_at before update on public.document_templates for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'document_template_placeholders_updated_at'
      and tgrelid = 'public.document_template_placeholders'::regclass
  ) then
    create trigger document_template_placeholders_updated_at before update on public.document_template_placeholders for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'document_generation_jobs_updated_at'
      and tgrelid = 'public.document_generation_jobs'::regclass
  ) then
    create trigger document_generation_jobs_updated_at before update on public.document_generation_jobs for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'generation_drafts_updated_at'
      and tgrelid = 'public.generation_drafts'::regclass
  ) then
    create trigger generation_drafts_updated_at before update on public.generation_drafts for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_history_events_updated_at'
      and tgrelid = 'public.supplier_history_events'::regclass
  ) then
    create trigger supplier_history_events_updated_at before update on public.supplier_history_events for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_performance_metrics_updated_at'
      and tgrelid = 'public.supplier_performance_metrics'::regclass
  ) then
    create trigger supplier_performance_metrics_updated_at before update on public.supplier_performance_metrics for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_score_snapshots_updated_at'
      and tgrelid = 'public.supplier_score_snapshots'::regclass
  ) then
    create trigger supplier_score_snapshots_updated_at before update on public.supplier_score_snapshots for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_rankings_updated_at'
      and tgrelid = 'public.supplier_rankings'::regclass
  ) then
    create trigger supplier_rankings_updated_at before update on public.supplier_rankings for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_comparisons_updated_at'
      and tgrelid = 'public.supplier_comparisons'::regclass
  ) then
    create trigger supplier_comparisons_updated_at before update on public.supplier_comparisons for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_trend_points_updated_at'
      and tgrelid = 'public.supplier_trend_points'::regclass
  ) then
    create trigger supplier_trend_points_updated_at before update on public.supplier_trend_points for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'supplier_risk_scores_updated_at'
      and tgrelid = 'public.supplier_risk_scores'::regclass
  ) then
    create trigger supplier_risk_scores_updated_at before update on public.supplier_risk_scores for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'saved_reports_updated_at'
      and tgrelid = 'public.saved_reports'::regclass
  ) then
    create trigger saved_reports_updated_at before update on public.saved_reports for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'report_filters_updated_at'
      and tgrelid = 'public.report_filters'::regclass
  ) then
    create trigger report_filters_updated_at before update on public.report_filters for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'report_runs_updated_at'
      and tgrelid = 'public.report_runs'::regclass
  ) then
    create trigger report_runs_updated_at before update on public.report_runs for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'report_exports_updated_at'
      and tgrelid = 'public.report_exports'::regclass
  ) then
    create trigger report_exports_updated_at before update on public.report_exports for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'analytics_snapshots_updated_at'
      and tgrelid = 'public.analytics_snapshots'::regclass
  ) then
    create trigger analytics_snapshots_updated_at before update on public.analytics_snapshots for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'dashboard_snapshots_updated_at'
      and tgrelid = 'public.dashboard_snapshots'::regclass
  ) then
    create trigger dashboard_snapshots_updated_at before update on public.dashboard_snapshots for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'backup_jobs_updated_at'
      and tgrelid = 'public.backup_jobs'::regclass
  ) then
    create trigger backup_jobs_updated_at before update on public.backup_jobs for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'restore_jobs_updated_at'
      and tgrelid = 'public.restore_jobs'::regclass
  ) then
    create trigger restore_jobs_updated_at before update on public.restore_jobs for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'reset_jobs_updated_at'
      and tgrelid = 'public.reset_jobs'::regclass
  ) then
    create trigger reset_jobs_updated_at before update on public.reset_jobs for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'maintenance_jobs_updated_at'
      and tgrelid = 'public.maintenance_jobs'::regclass
  ) then
    create trigger maintenance_jobs_updated_at before update on public.maintenance_jobs for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'storage_usage_snapshots_updated_at'
      and tgrelid = 'public.storage_usage_snapshots'::regclass
  ) then
    create trigger storage_usage_snapshots_updated_at before update on public.storage_usage_snapshots for each row execute function public.tg_set_updated_at();
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_trigger
    where tgname = 'notifications_updated_at'
      and tgrelid = 'public.notifications'::regclass
  ) then
    create trigger notifications_updated_at before update on public.notifications for each row execute function public.tg_set_updated_at();
  end if;
end $$;

-- RLS
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.app_settings enable row level security;
alter table public.user_preferences enable row level security;
alter table public.integration_settings enable row level security;
alter table public.suppliers enable row level security;
alter table public.supplier_contacts enable row level security;
alter table public.materials enable row level security;
alter table public.material_aliases enable row level security;
alter table public.units enable row level security;
alter table public.delivery_terms enable row level security;
alter table public.status_values enable row level security;
alter table public.reference_favorites enable row level security;
alter table public.reference_saved_views enable row level security;
alter table public.reference_activity enable row level security;
alter table public.reference_undo_actions enable row level security;
alter table public.reference_usage_snapshots enable row level security;
alter table public.reference_health_issues enable row level security;
alter table public.orders enable row level security;
alter table public.order_metadata enable row level security;
alter table public.order_lines enable row level security;
alter table public.order_status_history enable row level security;
alter table public.order_audit_logs enable row level security;
alter table public.order_attachments enable row level security;
alter table public.document_templates enable row level security;
alter table public.document_template_placeholders enable row level security;
alter table public.document_template_scan_results enable row level security;
alter table public.document_generation_jobs enable row level security;
alter table public.document_files enable row level security;
alter table public.generation_drafts enable row level security;
alter table public.supplier_history_events enable row level security;
alter table public.supplier_performance_metrics enable row level security;
alter table public.supplier_score_snapshots enable row level security;
alter table public.supplier_rankings enable row level security;
alter table public.supplier_comparisons enable row level security;
alter table public.supplier_trend_points enable row level security;
alter table public.supplier_risk_scores enable row level security;
alter table public.saved_reports enable row level security;
alter table public.report_filters enable row level security;
alter table public.report_runs enable row level security;
alter table public.report_exports enable row level security;
alter table public.analytics_snapshots enable row level security;
alter table public.dashboard_snapshots enable row level security;
alter table public.backup_jobs enable row level security;
alter table public.restore_jobs enable row level security;
alter table public.reset_jobs enable row level security;
alter table public.maintenance_jobs enable row level security;
alter table public.storage_usage_snapshots enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;

-- Admin helpers
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'roles'
      and policyname = 'roles_admin_select'
  ) then
    create policy "roles_admin_select" on public.roles for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'roles'
      and policyname = 'roles_admin_write'
  ) then
    create policy "roles_admin_write" on public.roles for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'profiles_owner_or_admin_select'
  ) then
    create policy "profiles_owner_or_admin_select" on public.profiles for select using (public.is_admin_user() or public.current_user_is(id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'profiles_owner_or_admin_insert'
  ) then
    create policy "profiles_owner_or_admin_insert" on public.profiles for insert with check (auth.role() = 'service_role' or public.is_admin_user() or public.current_user_is(id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'profiles_owner_or_admin_update'
  ) then
    create policy "profiles_owner_or_admin_update" on public.profiles for update using (public.is_admin_user() or public.current_user_is(id)) with check (public.is_admin_user() or public.current_user_is(id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'profiles'
      and policyname = 'profiles_admin_delete'
  ) then
    create policy "profiles_admin_delete" on public.profiles for delete using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'user_roles'
      and policyname = 'user_roles_admin_all'
  ) then
    create policy "user_roles_admin_all" on public.user_roles for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'app_settings'
      and policyname = 'app_settings_admin_all'
  ) then
    create policy "app_settings_admin_all" on public.app_settings for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'user_preferences'
      and policyname = 'user_preferences_owner_or_admin'
  ) then
    create policy "user_preferences_owner_or_admin" on public.user_preferences for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'integration_settings'
      and policyname = 'integration_settings_admin_all'
  ) then
    create policy "integration_settings_admin_all" on public.integration_settings for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

-- Shared business data: readable by authenticated users, mutable by admins/service role.
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'suppliers'
      and policyname = 'suppliers_read_authenticated'
  ) then
    create policy "suppliers_read_authenticated" on public.suppliers for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'suppliers'
      and policyname = 'suppliers_admin_write'
  ) then
    create policy "suppliers_admin_write" on public.suppliers for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'suppliers'
      and policyname = 'suppliers_admin_update'
  ) then
    create policy "suppliers_admin_update" on public.suppliers for update using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'suppliers'
      and policyname = 'suppliers_admin_delete'
  ) then
    create policy "suppliers_admin_delete" on public.suppliers for delete using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_contacts'
      and policyname = 'supplier_contacts_read_authenticated'
  ) then
    create policy "supplier_contacts_read_authenticated" on public.supplier_contacts for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_contacts'
      and policyname = 'supplier_contacts_admin_write'
  ) then
    create policy "supplier_contacts_admin_write" on public.supplier_contacts for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'materials'
      and policyname = 'materials_read_authenticated'
  ) then
    create policy "materials_read_authenticated" on public.materials for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'materials'
      and policyname = 'materials_admin_write'
  ) then
    create policy "materials_admin_write" on public.materials for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'materials'
      and policyname = 'materials_admin_update'
  ) then
    create policy "materials_admin_update" on public.materials for update using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'materials'
      and policyname = 'materials_admin_delete'
  ) then
    create policy "materials_admin_delete" on public.materials for delete using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'material_aliases'
      and policyname = 'material_aliases_read_authenticated'
  ) then
    create policy "material_aliases_read_authenticated" on public.material_aliases for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'material_aliases'
      and policyname = 'material_aliases_admin_write'
  ) then
    create policy "material_aliases_admin_write" on public.material_aliases for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'units'
      and policyname = 'units_read_authenticated'
  ) then
    create policy "units_read_authenticated" on public.units for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'units'
      and policyname = 'units_admin_write'
  ) then
    create policy "units_admin_write" on public.units for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'delivery_terms'
      and policyname = 'delivery_terms_read_authenticated'
  ) then
    create policy "delivery_terms_read_authenticated" on public.delivery_terms for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'delivery_terms'
      and policyname = 'delivery_terms_admin_write'
  ) then
    create policy "delivery_terms_admin_write" on public.delivery_terms for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'status_values'
      and policyname = 'status_values_read_authenticated'
  ) then
    create policy "status_values_read_authenticated" on public.status_values for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'status_values'
      and policyname = 'status_values_admin_write'
  ) then
    create policy "status_values_admin_write" on public.status_values for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_favorites'
      and policyname = 'reference_favorites_owner_or_admin'
  ) then
    create policy "reference_favorites_owner_or_admin" on public.reference_favorites for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_saved_views'
      and policyname = 'reference_saved_views_owner_or_admin'
  ) then
    create policy "reference_saved_views_owner_or_admin" on public.reference_saved_views for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_activity'
      and policyname = 'reference_activity_admin_read'
  ) then
    create policy "reference_activity_admin_read" on public.reference_activity for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_activity'
      and policyname = 'reference_activity_admin_write'
  ) then
    create policy "reference_activity_admin_write" on public.reference_activity for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_undo_actions'
      and policyname = 'reference_undo_owner_or_admin'
  ) then
    create policy "reference_undo_owner_or_admin" on public.reference_undo_actions for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_usage_snapshots'
      and policyname = 'reference_usage_admin_read'
  ) then
    create policy "reference_usage_admin_read" on public.reference_usage_snapshots for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_usage_snapshots'
      and policyname = 'reference_usage_admin_write'
  ) then
    create policy "reference_usage_admin_write" on public.reference_usage_snapshots for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_health_issues'
      and policyname = 'reference_health_admin_read'
  ) then
    create policy "reference_health_admin_read" on public.reference_health_issues for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reference_health_issues'
      and policyname = 'reference_health_admin_write'
  ) then
    create policy "reference_health_admin_write" on public.reference_health_issues for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
      and policyname = 'orders_read_authenticated'
  ) then
    create policy "orders_read_authenticated" on public.orders for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
      and policyname = 'orders_admin_write'
  ) then
    create policy "orders_admin_write" on public.orders for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
      and policyname = 'orders_admin_update'
  ) then
    create policy "orders_admin_update" on public.orders for update using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'orders'
      and policyname = 'orders_admin_delete'
  ) then
    create policy "orders_admin_delete" on public.orders for delete using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_metadata'
      and policyname = 'order_metadata_read_authenticated'
  ) then
    create policy "order_metadata_read_authenticated" on public.order_metadata for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_metadata'
      and policyname = 'order_metadata_admin_write'
  ) then
    create policy "order_metadata_admin_write" on public.order_metadata for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_lines'
      and policyname = 'order_lines_read_authenticated'
  ) then
    create policy "order_lines_read_authenticated" on public.order_lines for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_lines'
      and policyname = 'order_lines_admin_write'
  ) then
    create policy "order_lines_admin_write" on public.order_lines for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_lines'
      and policyname = 'order_lines_admin_update'
  ) then
    create policy "order_lines_admin_update" on public.order_lines for update using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_lines'
      and policyname = 'order_lines_admin_delete'
  ) then
    create policy "order_lines_admin_delete" on public.order_lines for delete using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_status_history'
      and policyname = 'order_status_history_admin_read'
  ) then
    create policy "order_status_history_admin_read" on public.order_status_history for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_status_history'
      and policyname = 'order_status_history_admin_write'
  ) then
    create policy "order_status_history_admin_write" on public.order_status_history for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_audit_logs'
      and policyname = 'order_audit_logs_admin_read'
  ) then
    create policy "order_audit_logs_admin_read" on public.order_audit_logs for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_audit_logs'
      and policyname = 'order_audit_logs_admin_write'
  ) then
    create policy "order_audit_logs_admin_write" on public.order_audit_logs for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_attachments'
      and policyname = 'order_attachments_admin_read'
  ) then
    create policy "order_attachments_admin_read" on public.order_attachments for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'order_attachments'
      and policyname = 'order_attachments_admin_write'
  ) then
    create policy "order_attachments_admin_write" on public.order_attachments for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_templates'
      and policyname = 'document_templates_read_authenticated'
  ) then
    create policy "document_templates_read_authenticated" on public.document_templates for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_templates'
      and policyname = 'document_templates_admin_write'
  ) then
    create policy "document_templates_admin_write" on public.document_templates for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_templates'
      and policyname = 'document_templates_admin_update'
  ) then
    create policy "document_templates_admin_update" on public.document_templates for update using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_templates'
      and policyname = 'document_templates_admin_delete'
  ) then
    create policy "document_templates_admin_delete" on public.document_templates for delete using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_template_placeholders'
      and policyname = 'document_template_placeholders_read_authenticated'
  ) then
    create policy "document_template_placeholders_read_authenticated" on public.document_template_placeholders for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_template_placeholders'
      and policyname = 'document_template_placeholders_admin_write'
  ) then
    create policy "document_template_placeholders_admin_write" on public.document_template_placeholders for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_template_scan_results'
      and policyname = 'document_template_scan_results_read_authenticated'
  ) then
    create policy "document_template_scan_results_read_authenticated" on public.document_template_scan_results for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_template_scan_results'
      and policyname = 'document_template_scan_results_admin_write'
  ) then
    create policy "document_template_scan_results_admin_write" on public.document_template_scan_results for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_generation_jobs'
      and policyname = 'document_generation_jobs_owner_or_admin'
  ) then
    create policy "document_generation_jobs_owner_or_admin" on public.document_generation_jobs for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_files'
      and policyname = 'document_files_owner_or_admin'
  ) then
    create policy "document_files_owner_or_admin" on public.document_files for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'document_files'
      and policyname = 'document_files_admin_write'
  ) then
    create policy "document_files_admin_write" on public.document_files for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'generation_drafts'
      and policyname = 'generation_drafts_owner_or_admin'
  ) then
    create policy "generation_drafts_owner_or_admin" on public.generation_drafts for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_history_events'
      and policyname = 'supplier_history_events_read_authenticated'
  ) then
    create policy "supplier_history_events_read_authenticated" on public.supplier_history_events for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_history_events'
      and policyname = 'supplier_history_events_admin_write'
  ) then
    create policy "supplier_history_events_admin_write" on public.supplier_history_events for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_performance_metrics'
      and policyname = 'supplier_performance_metrics_read_authenticated'
  ) then
    create policy "supplier_performance_metrics_read_authenticated" on public.supplier_performance_metrics for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_performance_metrics'
      and policyname = 'supplier_performance_metrics_admin_write'
  ) then
    create policy "supplier_performance_metrics_admin_write" on public.supplier_performance_metrics for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_score_snapshots'
      and policyname = 'supplier_score_snapshots_read_authenticated'
  ) then
    create policy "supplier_score_snapshots_read_authenticated" on public.supplier_score_snapshots for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_score_snapshots'
      and policyname = 'supplier_score_snapshots_admin_write'
  ) then
    create policy "supplier_score_snapshots_admin_write" on public.supplier_score_snapshots for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_rankings'
      and policyname = 'supplier_rankings_read_authenticated'
  ) then
    create policy "supplier_rankings_read_authenticated" on public.supplier_rankings for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_rankings'
      and policyname = 'supplier_rankings_admin_write'
  ) then
    create policy "supplier_rankings_admin_write" on public.supplier_rankings for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_comparisons'
      and policyname = 'supplier_comparisons_read_authenticated'
  ) then
    create policy "supplier_comparisons_read_authenticated" on public.supplier_comparisons for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_comparisons'
      and policyname = 'supplier_comparisons_admin_write'
  ) then
    create policy "supplier_comparisons_admin_write" on public.supplier_comparisons for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_trend_points'
      and policyname = 'supplier_trend_points_read_authenticated'
  ) then
    create policy "supplier_trend_points_read_authenticated" on public.supplier_trend_points for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_trend_points'
      and policyname = 'supplier_trend_points_admin_write'
  ) then
    create policy "supplier_trend_points_admin_write" on public.supplier_trend_points for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_risk_scores'
      and policyname = 'supplier_risk_scores_read_authenticated'
  ) then
    create policy "supplier_risk_scores_read_authenticated" on public.supplier_risk_scores for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'supplier_risk_scores'
      and policyname = 'supplier_risk_scores_admin_write'
  ) then
    create policy "supplier_risk_scores_admin_write" on public.supplier_risk_scores for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'saved_reports'
      and policyname = 'saved_reports_owner_or_admin'
  ) then
    create policy "saved_reports_owner_or_admin" on public.saved_reports for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'report_filters'
      and policyname = 'report_filters_owner_or_admin'
  ) then
    create policy "report_filters_owner_or_admin" on public.report_filters for all using (public.is_admin_user() or exists (select 1 from public.saved_reports sr where sr.id = report_filters.saved_report_id and sr.user_id = auth.uid())) with check (public.is_admin_user() or exists (select 1 from public.saved_reports sr where sr.id = report_filters.saved_report_id and sr.user_id = auth.uid()));
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'report_runs'
      and policyname = 'report_runs_read_authenticated'
  ) then
    create policy "report_runs_read_authenticated" on public.report_runs for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'report_runs'
      and policyname = 'report_runs_admin_write'
  ) then
    create policy "report_runs_admin_write" on public.report_runs for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'report_exports'
      and policyname = 'report_exports_read_authenticated'
  ) then
    create policy "report_exports_read_authenticated" on public.report_exports for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'report_exports'
      and policyname = 'report_exports_admin_write'
  ) then
    create policy "report_exports_admin_write" on public.report_exports for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'analytics_snapshots'
      and policyname = 'analytics_snapshots_read_authenticated'
  ) then
    create policy "analytics_snapshots_read_authenticated" on public.analytics_snapshots for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'analytics_snapshots'
      and policyname = 'analytics_snapshots_admin_write'
  ) then
    create policy "analytics_snapshots_admin_write" on public.analytics_snapshots for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'dashboard_snapshots'
      and policyname = 'dashboard_snapshots_read_authenticated'
  ) then
    create policy "dashboard_snapshots_read_authenticated" on public.dashboard_snapshots for select using (auth.role() = 'authenticated' or auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'dashboard_snapshots'
      and policyname = 'dashboard_snapshots_admin_write'
  ) then
    create policy "dashboard_snapshots_admin_write" on public.dashboard_snapshots for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'backup_jobs'
      and policyname = 'backup_jobs_admin_all'
  ) then
    create policy "backup_jobs_admin_all" on public.backup_jobs for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'restore_jobs'
      and policyname = 'restore_jobs_admin_all'
  ) then
    create policy "restore_jobs_admin_all" on public.restore_jobs for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'reset_jobs'
      and policyname = 'reset_jobs_admin_all'
  ) then
    create policy "reset_jobs_admin_all" on public.reset_jobs for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'maintenance_jobs'
      and policyname = 'maintenance_jobs_admin_all'
  ) then
    create policy "maintenance_jobs_admin_all" on public.maintenance_jobs for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'storage_usage_snapshots'
      and policyname = 'storage_usage_snapshots_admin_all'
  ) then
    create policy "storage_usage_snapshots_admin_all" on public.storage_usage_snapshots for all using (auth.role() = 'service_role' or public.is_admin_user()) with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'audit_logs'
      and policyname = 'audit_logs_admin_read'
  ) then
    create policy "audit_logs_admin_read" on public.audit_logs for select using (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;
do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'audit_logs'
      and policyname = 'audit_logs_admin_write'
  ) then
    create policy "audit_logs_admin_write" on public.audit_logs for insert with check (auth.role() = 'service_role' or public.is_admin_user());
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'notifications'
      and policyname = 'notifications_owner_or_admin'
  ) then
    create policy "notifications_owner_or_admin" on public.notifications for all using (public.is_admin_user() or public.current_user_is(user_id)) with check (public.is_admin_user() or public.current_user_is(user_id));
  end if;
end $$;

-- Seed bucket definitions and access files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portal-private', 'portal-private', false, 524288000, array['application/octet-stream']),
  ('document-templates', 'document-templates', false, 52428800, array['application/vnd.openxmlformats-officedocument.wordprocessingml.document']),
  ('generated-documents', 'generated-documents', false, 524288000, array['application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/pdf']),
  ('supplier-attachments', 'supplier-attachments', false, 52428800, array['application/pdf','image/png','image/jpeg','text/plain']),
  ('imports-exports', 'imports-exports', false, 524288000, array['application/json','text/csv','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'])
on conflict (id) do update
set name = excluded.name,
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'storage_private_read'
  ) then
    create policy "storage_private_read" on storage.objects for select using (
      bucket_id in ('portal-private', 'document-templates', 'generated-documents', 'supplier-attachments', 'imports-exports')
      and (auth.role() = 'service_role' or public.is_admin_user() or owner_id = auth.uid()::text)
    );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'storage_private_insert'
  ) then
    create policy "storage_private_insert" on storage.objects for insert with check (
      bucket_id in ('portal-private', 'document-templates', 'generated-documents', 'supplier-attachments', 'imports-exports')
      and (auth.role() = 'service_role' or public.is_admin_user() or owner_id = auth.uid()::text)
    );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'storage_private_update'
  ) then
    create policy "storage_private_update" on storage.objects for update using (
      bucket_id in ('portal-private', 'document-templates', 'generated-documents', 'supplier-attachments', 'imports-exports')
      and (auth.role() = 'service_role' or public.is_admin_user() or owner_id = auth.uid()::text)
    ) with check (
      bucket_id in ('portal-private', 'document-templates', 'generated-documents', 'supplier-attachments', 'imports-exports')
      and (auth.role() = 'service_role' or public.is_admin_user() or owner_id = auth.uid()::text)
    );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'storage_private_delete'
  ) then
    create policy "storage_private_delete" on storage.objects for delete using (
      bucket_id in ('portal-private', 'document-templates', 'generated-documents', 'supplier-attachments', 'imports-exports')
      and (auth.role() = 'service_role' or public.is_admin_user() or owner_id = auth.uid()::text)
    );
  end if;
end $$;

comment on schema public is 'Clorox Procurement Portal production schema';

commit;
