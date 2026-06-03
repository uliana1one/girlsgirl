-- Layer 1: job lifecycle on requests + audit trail in job_events.

create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

insert into public.service_categories (slug, name)
values
  ('general', 'General help'),
  ('cleaning', 'Cleaning'),
  ('moving', 'Moving & lifting'),
  ('errands', 'Errands'),
  ('professional', 'Professional services')
on conflict (slug) do nothing;

alter table public.requests
  add column if not exists category_id uuid references public.service_categories(id),
  add column if not exists pricing_type text not null default 'hourly'
    check (pricing_type in ('hourly', 'fixed')),
  add column if not exists scheduled_starts_at timestamptz,
  add column if not exists scheduled_ends_at timestamptz;

-- Migrate legacy status before replacing the check constraint.
update public.requests set status = 'published' where status = 'pending';

alter table public.requests drop constraint if exists requests_status_check;

alter table public.requests
  alter column status set default 'published';

alter table public.requests add constraint requests_status_check check (
  status in (
    'draft',
    'published',
    'matched',
    'scheduled',
    'in_progress',
    'completed',
    'cancelled'
  )
);

create table if not exists public.job_events (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.requests(id) on delete cascade,
  from_status text,
  to_status text not null,
  actor_id uuid not null references auth.users(id) on delete restrict,
  payload jsonb,
  created_at timestamptz not null default now()
);

create index if not exists job_events_job_id_created_at_idx
  on public.job_events (job_id, created_at desc);

alter table public.job_events enable row level security;

drop policy if exists job_events_select on public.job_events;
create policy job_events_select on public.job_events
  for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.requests r
      where r.id = job_id and r.user_id = auth.uid()
    )
    or exists (
      select 1 from public.matches m
      where m.request_id = job_id and m.provider_id = auth.uid()
    )
  );

drop policy if exists job_events_insert_service on public.job_events;
create policy job_events_insert_service on public.job_events
  for insert
  with check (public.is_admin());

-- Providers matched to a job can read the request (prepare Layer 2 inbox).
drop policy if exists requests_select on public.requests;
create policy requests_select on public.requests
  for select
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1
      from public.matches m
      where m.request_id = requests.id and m.provider_id = auth.uid()
    )
  );

-- Clients may set status to cancelled (transition rules enforced in JobService).
drop policy if exists requests_update_self on public.requests;
create policy requests_update_self on public.requests
  for update
  using (user_id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (user_id = auth.uid() and status = 'cancelled')
  );
