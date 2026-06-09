-- 0022_blog_posts.sql
-- Admin-managed blog posts with raw HTML content.

create table if not exists public.blog_posts (
  id          uuid        primary key default gen_random_uuid(),
  slug        text        not null unique,
  title       text        not null,
  description text        not null default '',
  author      text        not null default 'Girl''s Girl',
  content     text        not null default '',
  published   boolean     not null default false,
  published_at timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.blog_posts enable row level security;

drop policy if exists blog_posts_public_read on public.blog_posts;
create policy blog_posts_public_read on public.blog_posts
  for select to anon, authenticated using (published = true);

drop policy if exists blog_posts_admin on public.blog_posts;
create policy blog_posts_admin on public.blog_posts
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
