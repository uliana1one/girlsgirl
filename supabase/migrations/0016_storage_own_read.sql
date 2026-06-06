-- Allow authenticated users to SELECT storage objects they own.
-- Required so users can generate signed URLs for their own request photos.
-- Mirrors the existing insert policy: first path segment must equal auth.uid().
drop policy if exists verifications_select_own on storage.objects;
create policy verifications_select_own on storage.objects
  for select to authenticated
  using (
    bucket_id = 'verifications'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
