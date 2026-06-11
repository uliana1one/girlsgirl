-- Waitlist signups collected from the landing page CTA.
-- Stores name, email, role (client/provider), and for providers: services + area.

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

-- Anyone can add themselves; only admins can read the list.
create policy "waitlist_insert_public"
  on public.waitlist for insert
  with check (true);

create policy "waitlist_select_admin"
  on public.waitlist for select
  using (public.is_admin());
