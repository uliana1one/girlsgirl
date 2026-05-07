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

