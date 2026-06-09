-- 0019_site_content.sql
-- Editable website texts managed via the admin console.

create table if not exists public.site_content (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- Anyone (including anonymous visitors) can read site content for rendering pages.
drop policy if exists site_content_public_read on public.site_content;
create policy site_content_public_read on public.site_content
  for select to anon, authenticated using (true);

-- Only service-role (admin Next.js actions) may write — no authenticated user policy
-- needed; the admin Supabase client bypasses RLS via the service-role key.

-- Seed default homepage content (skip if already present).
insert into public.site_content (key, value) values
  ('hero_badge',    'Women Supporting Women'),
  ('hero_title',    'Get Things Done with a Girl''s Girl'),
  ('hero_subtitle', 'A safe, women-only platform where you can request help with tasks or offer your professional services. Verified members only, because we look out for each other.'),
  ('cta_title',     'Ready to Join?'),
  ('cta_body',      'Be part of a community that''s got your back. Whether you need help or want to help, we''re stronger together.')
on conflict (key) do nothing;
