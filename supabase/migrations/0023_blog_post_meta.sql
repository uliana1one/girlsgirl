-- 0023_blog_post_meta.sql
-- Extended metadata for blog posts: reviewer, SEO control, version label, scheduled publish date.

alter table public.blog_posts
  add column if not exists reviewer     text,
  add column if not exists seo_noindex  boolean     not null default false,
  add column if not exists version      text        not null default 'v1',
  add column if not exists scheduled_at timestamptz;
