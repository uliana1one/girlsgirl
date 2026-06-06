-- 0018_browsing_space.sql
-- Bidirectional discovery: clients browse providers, providers browse open requests.
--
-- provider_applications: a provider expresses interest in an open request.
-- preferred_provider_id on requests: a client targets a specific provider.

-- Guard: ensure profiles columns referenced in policies exist.
-- Needed if CREATE TABLE IF NOT EXISTS in 0001 was skipped (pre-existing table).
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
