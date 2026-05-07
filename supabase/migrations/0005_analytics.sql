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
