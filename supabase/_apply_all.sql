-- 0001_init.sql
-- Core tables for Girl's Girl MVP.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  verification_video_path text,
  verification_words text,
  verification_rejection_reason text,
  is_provider boolean not null default false,
  provider_skills text,
  provider_description text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null,
  budget text,
  status text not null default 'pending' check (status in ('pending','matched','completed','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.matches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  provider_id uuid not null references auth.users(id) on delete cascade,
  note text,
  created_at timestamptz not null default now(),
  unique (request_id, provider_id)
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  message text not null check (char_length(message) <= 4000),
  page_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit (
  id uuid primary key default gen_random_uuid(),
  actor uuid not null references auth.users(id) on delete restrict,
  action text not null,
  target_table text not null,
  target_id uuid not null,
  payload jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name')
  on conflict (id) do update set full_name = excluded.full_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Column guards: CREATE TABLE IF NOT EXISTS skips when the table already exists,
-- so we explicitly add any columns that may be absent on existing instances.
alter table public.profiles add column if not exists is_provider boolean not null default false;
alter table public.profiles add column if not exists is_admin boolean not null default false;
alter table public.profiles add column if not exists provider_skills text;
alter table public.profiles add column if not exists provider_description text;
alter table public.profiles add column if not exists verification_video_path text;
alter table public.profiles add column if not exists verification_words text;
alter table public.profiles add column if not exists verification_rejection_reason text;

-- 0002_rls.sql
-- Row Level Security + defense-in-depth triggers.

alter table public.profiles enable row level security;
alter table public.requests enable row level security;
alter table public.matches enable row level security;
alter table public.feedback enable row level security;
alter table public.admin_audit enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- requests
drop policy if exists requests_select on public.requests;
create policy requests_select on public.requests
  for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists requests_insert on public.requests;
create policy requests_insert on public.requests
  for insert
  with check (user_id = auth.uid());

drop policy if exists requests_update_self on public.requests;
create policy requests_update_self on public.requests
  for update
  using (user_id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (
      user_id = auth.uid()
      and status = 'cancelled'
    )
  );

-- matches (admin only create)
drop policy if exists matches_select on public.matches;
create policy matches_select on public.matches
  for select
  using (
    public.is_admin()
    or provider_id = auth.uid()
    or exists (
      select 1
      from public.requests r
      where r.id = request_id and r.user_id = auth.uid()
    )
  );

drop policy if exists matches_insert_admin on public.matches;
create policy matches_insert_admin on public.matches
  for insert
  with check (public.is_admin());

-- feedback: anyone can insert; only admin can read.
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback
  for insert
  with check (true);

drop policy if exists feedback_select_admin on public.feedback;
create policy feedback_select_admin on public.feedback
  for select
  using (public.is_admin());

drop policy if exists feedback_select_self on public.feedback;
create policy feedback_select_self on public.feedback
  for select
  using (user_id = auth.uid());

-- 0009_feedback_insert_grants.sql — anon browser clients must have INSERT grant (RLS still applies).
grant usage on schema public to anon, authenticated;
grant insert on table public.feedback to anon, authenticated;

-- admin audit: admin only.
drop policy if exists admin_audit_insert_admin on public.admin_audit;
create policy admin_audit_insert_admin on public.admin_audit
  for insert
  with check (public.is_admin());

drop policy if exists admin_audit_select_admin on public.admin_audit;
create policy admin_audit_select_admin on public.admin_audit
  for select
  using (public.is_admin());

-- Defense in depth: prevent non-admins from setting privileged columns even if a policy is misconfigured.
create or replace function public.block_privileged_profile_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.is_admin is distinct from old.is_admin then
      raise exception 'cannot change is_admin';
    end if;
    if new.verification_status is distinct from old.verification_status then
      raise exception 'cannot change verification_status';
    end if;
    if new.verification_words is distinct from old.verification_words then
      if coalesce(trim(old.verification_words), '') <> '' then
        raise exception 'cannot change verification_words';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_block_privileged_updates on public.profiles;
create trigger profiles_block_privileged_updates
  before update on public.profiles
  for each row execute procedure public.block_privileged_profile_updates();

-- 0003_storage.sql
-- Verifications bucket must be private. Policies live in storage.objects.

insert into storage.buckets (id, name, public)
values ('verifications', 'verifications', false)
on conflict (id) do update set public = excluded.public;

-- Users may upload to their own prefix only: <uid>/...
drop policy if exists verifications_insert_own_prefix on storage.objects;
create policy verifications_insert_own_prefix on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'verifications'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- No public reads; only admins can select.
drop policy if exists verifications_select_admin on storage.objects;
create policy verifications_select_admin on storage.objects
  for select to authenticated
  using (
    bucket_id = 'verifications'
    and public.is_admin()
  );

-- Do not allow updates/deletes (append-only).
drop policy if exists verifications_no_update on storage.objects;
create policy verifications_no_update on storage.objects
  for update to authenticated
  using (false);

drop policy if exists verifications_no_delete on storage.objects;
create policy verifications_no_delete on storage.objects
  for delete to authenticated
  using (false);

-- 0004_rate_limits.sql (+ 0008_feedback_rate_efficient.sql)
-- Lightweight abuse protection for MVP. Rate limit counts recent rows per user
-- or anon bucket; indexes keep scans cheap as feedback grows.

create index if not exists idx_feedback_rate_user_created
  on public.feedback (user_id, created_at desc);

create index if not exists idx_feedback_rate_anon_page_created
  on public.feedback (page_url, created_at desc)
  where user_id is null and page_url is not null;

create index if not exists idx_feedback_rate_anon_bare_created
  on public.feedback (created_at desc)
  where user_id is null and page_url is null;

create or replace function public.enforce_feedback_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  window_start timestamptz := now() - interval '10 minutes';
  n int;
begin
  if new.user_id is not null then
    select count(*)::int into n
    from public.feedback f
    where f.user_id = new.user_id
      and f.created_at >= window_start;
  elsif new.page_url is not null then
    select count(*)::int into n
    from public.feedback f
    where f.user_id is null
      and f.page_url = new.page_url
      and f.created_at >= window_start;
  else
    select count(*)::int into n
    from public.feedback f
    where f.user_id is null
      and f.page_url is null
      and f.created_at >= window_start;
  end if;

  if n >= 5 then
    raise exception 'rate limit exceeded';
  end if;
  return new;
end;
$$;

drop trigger if exists feedback_rate_limit on public.feedback;
create trigger feedback_rate_limit
  before insert on public.feedback
  for each row execute procedure public.enforce_feedback_rate();

create or replace function public.enforce_request_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  day_start timestamptz := date_trunc('day', now());
  n int;
begin
  select count(*) into n
  from public.requests r
  where r.user_id = new.user_id
    and r.created_at >= day_start;

  if n >= 10 then
    raise exception 'rate limit exceeded';
  end if;
  return new;
end;
$$;

drop trigger if exists requests_rate_limit on public.requests;
create trigger requests_rate_limit
  before insert on public.requests
  for each row execute procedure public.enforce_request_rate();

-- 0005_analytics.sql
-- Lightweight, privacy-respecting analytics for funnel tracking.

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (char_length(event_name) <= 64),
  user_id uuid null references auth.users(id) on delete set null,
  anonymous_id uuid not null,
  page_url text,
  properties jsonb,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_event_name_idx on public.analytics_events (event_name);
create index if not exists analytics_events_created_at_idx on public.analytics_events (created_at);

alter table public.analytics_events enable row level security;

-- Anyone (anon + authed) can insert their own event.
drop policy if exists analytics_events_insert on public.analytics_events;
create policy analytics_events_insert on public.analytics_events
  for insert
  with check (true);

-- Only admins can read.
drop policy if exists analytics_events_select_admin on public.analytics_events;
create policy analytics_events_select_admin on public.analytics_events
  for select
  using (public.is_admin());

-- Counts unique people per event (user_id when present, otherwise anonymous_id).
create or replace view public.analytics_summary as
select
  event_name,
  count(distinct coalesce(user_id::text, anonymous_id::text)) as unique_people,
  count(*) as total_events
from public.analytics_events
group by event_name;

-- 0006_service_role_profile_trigger.sql (see migrations folder)
create or replace function public.block_privileged_profile_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce((auth.jwt() ->> 'role'), '') = 'service_role' then
    return new;
  end if;

  if not public.is_admin() then
    if new.is_admin is distinct from old.is_admin then
      raise exception 'cannot change is_admin';
    end if;
    if new.verification_status is distinct from old.verification_status then
      raise exception 'cannot change verification_status';
    end if;
    if new.verification_words is distinct from old.verification_words then
      if coalesce(trim(old.verification_words), '') <> '' then
        raise exception 'cannot change verification_words';
      end if;
    end if;
  end if;
  return new;
end;
$$;

-- 0011_request_city_provider_city.sql
alter table public.requests add column if not exists city text;
alter table public.profiles add column if not exists provider_city text;

-- 0012_job_lifecycle.sql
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

-- Providers matched to a job can read the request.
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

-- 0013_terms_accepted.sql
-- Layer 1.5: track when a user accepted the Terms & Conditions.

alter table public.profiles
  add column if not exists terms_accepted_at timestamptz;

drop policy if exists profiles_update_terms on public.profiles;
create policy profiles_update_terms on public.profiles
  for update
  using (id = auth.uid())
  with check (id = auth.uid());

-- 0014_transition_job_rpc.sql
-- Layer 2a: Supabase RPC for job status transitions.

create or replace function public.transition_job(
  p_job_id    uuid,
  p_to_status text
)
returns json
language plpgsql
security definer
as $$
declare
  v_actor_id  uuid;
  v_status    text;
  v_user_id   uuid;
  v_role      text;
  v_allowed   boolean := false;
begin
  v_actor_id := auth.uid();

  if v_actor_id is null then
    raise exception 'not authenticated';
  end if;

  select status, user_id
    into v_status, v_user_id
    from public.requests
   where id = p_job_id;

  if not found then
    raise exception 'request not found';
  end if;

  if public.is_admin() then
    v_role := 'admin';
  elsif v_user_id = v_actor_id then
    v_role := 'client';
  elsif exists (
    select 1 from public.matches m
     where m.request_id = p_job_id
       and m.provider_id = v_actor_id
  ) then
    v_role := 'provider';
  else
    raise exception 'not authorized';
  end if;

  v_allowed := case
    when v_status = 'matched'     and p_to_status = 'in_progress' and v_role in ('provider','admin')          then true
    when v_status = 'in_progress' and p_to_status = 'completed'   and v_role in ('client','provider','admin') then true
    when v_status = 'matched'     and p_to_status = 'cancelled'   and v_role in ('client','admin')            then true
    when v_status = 'scheduled'   and p_to_status = 'in_progress' and v_role in ('provider','admin')          then true
    else false
  end;

  if not v_allowed then
    raise exception 'invalid transition from % to % as %',
      v_status, p_to_status, v_role;
  end if;

  update public.requests set status = p_to_status where id = p_job_id;

  insert into public.job_events (job_id, from_status, to_status, actor_id)
  values (p_job_id, v_status, p_to_status, v_actor_id);

  return json_build_object(
    'job_id',      p_job_id,
    'from_status', v_status,
    'to_status',   p_to_status,
    'role',        v_role
  );
end;
$$;

grant execute on function public.transition_job(uuid, text) to authenticated;

-- 0015_request_photos.sql
-- Layer 2a: store photo storage paths on requests.

alter table public.requests
  add column if not exists photos jsonb not null default '[]'::jsonb;

-- 0016_storage_own_read.sql
-- Allow authenticated users to SELECT storage objects they own.
drop policy if exists verifications_select_own on storage.objects;
create policy verifications_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'verifications'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 0017_trade_categories.sql
-- Expand the service categories to 15 trades-focused entries.
insert into public.service_categories (slug, name)
values
  ('general',          'General help'),
  ('cleaning',         'Cleaning'),
  ('moving',           'Moving & lifting'),
  ('errands',          'Errands'),
  ('professional',     'Professional services'),
  ('plumbing',         'Plumbing'),
  ('carpentry',        'Carpentry & woodwork'),
  ('electrical',       'Electrical'),
  ('painting',         'Painting & decorating'),
  ('landscaping',      'Landscaping & gardening'),
  ('tiling-flooring',  'Tiling & flooring'),
  ('heating-hvac',     'Heating & HVAC'),
  ('roofing',          'Roofing'),
  ('locksmith',        'Locksmith'),
  ('appliance-repair', 'Appliance repair')
on conflict (slug) do update set name = excluded.name;

-- 0016_storage_own_read.sql
-- Allow authenticated users to SELECT their own storage objects (needed for signed URL generation).

drop policy if exists verifications_select_own on storage.objects;
create policy verifications_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'verifications'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 0017_trade_categories.sql
-- Full 15-category trades list; idempotent.

insert into public.service_categories (slug, name)
values
  ('general',          'General help'),
  ('cleaning',         'Cleaning'),
  ('moving',           'Moving & lifting'),
  ('errands',          'Errands'),
  ('professional',     'Professional services'),
  ('plumbing',         'Plumbing'),
  ('carpentry',        'Carpentry & woodwork'),
  ('electrical',       'Electrical'),
  ('painting',         'Painting & decorating'),
  ('landscaping',      'Landscaping & gardening'),
  ('tiling-flooring',  'Tiling & flooring'),
  ('heating-hvac',     'Heating & HVAC'),
  ('roofing',          'Roofing'),
  ('locksmith',        'Locksmith'),
  ('appliance-repair', 'Appliance repair')
on conflict (slug) do update set name = excluded.name;

-- 0018_browsing_space.sql
-- Bidirectional discovery: clients browse providers, providers browse open requests.
--
-- provider_applications: a provider expresses interest in an open request.
-- preferred_provider_id on requests: a client targets a specific provider.

-- Guard: ensure profiles columns referenced in policies exist.
alter table public.profiles
  add column if not exists verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified', 'rejected')),
  add column if not exists is_provider boolean not null default false;

alter table public.requests
  add column if not exists preferred_provider_id uuid references auth.users(id) on delete set null;

create table if not exists public.provider_applications (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests(id) on delete cascade,
  provider_id uuid not null references auth.users(id) on delete cascade,
  message text check (char_length(message) <= 1000),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  unique (request_id, provider_id)
);

-- RLS
alter table public.provider_applications enable row level security;

-- Providers can see their own applications + request owners can see applications on their requests.
drop policy if exists provider_applications_select on public.provider_applications;
create policy provider_applications_select on public.provider_applications
  for select
  using (
    public.is_admin()
    or provider_id = auth.uid()
    or exists (
      select 1 from public.requests r
      where r.id = request_id and r.user_id = auth.uid()
    )
  );

-- Only verified providers can apply.
drop policy if exists provider_applications_insert on public.provider_applications;
create policy provider_applications_insert on public.provider_applications
  for insert
  with check (
    provider_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.is_provider = true and p.verification_status = 'verified'
    )
  );

-- Providers can withdraw; admins can update status.
drop policy if exists provider_applications_update on public.provider_applications;
create policy provider_applications_update on public.provider_applications
  for update
  using (provider_id = auth.uid() or public.is_admin())
  with check (provider_id = auth.uid() or public.is_admin());

drop policy if exists provider_applications_delete on public.provider_applications;
create policy provider_applications_delete on public.provider_applications
  for delete
  using (provider_id = auth.uid() or public.is_admin());

-- Allow authenticated users to read all verified provider profiles (for browsing).
-- Uses a separate permissive policy scoped to is_provider + verified.
drop policy if exists profiles_select_provider on public.profiles;
create policy profiles_select_provider on public.profiles
  for select
  using (
    id = auth.uid()
    or public.is_admin()
    or (is_provider = true and verification_status = 'verified')
  );

-- Allow authenticated users to see published/pending requests (for provider browsing).
drop policy if exists requests_select_published on public.requests;
create policy requests_select_published on public.requests
  for select
  using (
    user_id = auth.uid()
    or public.is_admin()
    or status in ('pending', 'published')
  );

-- ── 0025_waitlist ────────────────────────────────────────────────────────────
create table if not exists public.waitlist (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  email      text        not null unique,
  role       text        not null check (role in ('client', 'provider')),
  services   text[]      not null default '{}',
  area       text,
  created_at timestamptz not null default now()
);
alter table public.waitlist enable row level security;
create policy "waitlist_insert_public" on public.waitlist for insert with check (true);
create policy "waitlist_select_admin"  on public.waitlist for select using (public.is_admin());

-- Tracking links: short codes that redirect and log click analytics.
create table if not exists public.tracking_links (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,          -- the slug used in /l/[code]
  label       text not null,                 -- human-readable name shown in admin
  target_url  text not null,                 -- where to redirect
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Per-click analytics. Written by the redirect route (no auth).
create table if not exists public.link_clicks (
  id          uuid primary key default gen_random_uuid(),
  link_id     uuid not null references public.tracking_links(id) on delete cascade,
  clicked_at  timestamptz not null default now(),
  country     text,
  city        text,
  device      text,   -- mobile | tablet | desktop
  os          text,
  browser     text,
  referrer    text,
  user_agent  text
);

alter table public.tracking_links enable row level security;
alter table public.link_clicks    enable row level security;

-- Anyone can read links (needed for the public redirect route — target URLs aren't sensitive).
create policy "links_select_public" on public.tracking_links for select using (true);
-- Admins can create, update, and delete links.
create policy "links_admin_write"   on public.tracking_links for all  using (public.is_admin()) with check (public.is_admin());

-- The redirect route inserts clicks without auth; admins can read them.
create policy "clicks_insert_public" on public.link_clicks for insert with check (true);
create policy "clicks_select_admin"  on public.link_clicks for select using (public.is_admin());
