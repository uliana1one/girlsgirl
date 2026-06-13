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
