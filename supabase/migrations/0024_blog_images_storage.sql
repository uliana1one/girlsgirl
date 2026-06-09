-- 0024_blog_images_storage.sql
-- Public bucket for blog post images. Admins upload; anyone reads.

insert into storage.buckets (id, name, public)
values ('blog-images', 'blog-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists blog_images_insert_admin on storage.objects;
create policy blog_images_insert_admin on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'blog-images'
    and public.is_admin()
  );

drop policy if exists blog_images_select_public on storage.objects;
create policy blog_images_select_public on storage.objects
  for select
  using (bucket_id = 'blog-images');

drop policy if exists blog_images_delete_admin on storage.objects;
create policy blog_images_delete_admin on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'blog-images'
    and public.is_admin()
  );
