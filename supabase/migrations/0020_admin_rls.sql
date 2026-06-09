-- 0020_admin_rls.sql
-- Grant is_admin() users full read/write access via their authenticated session.
-- This eliminates the need for SUPABASE_SERVICE_ROLE_KEY in the frontend —
-- all admin operations go through the normal Supabase client with RLS.

-- Profiles: admin reads all users, updates verification status
drop policy if exists admin_select_profiles on public.profiles;
create policy admin_select_profiles on public.profiles
  for select using (public.is_admin());

drop policy if exists admin_update_profiles on public.profiles;
create policy admin_update_profiles on public.profiles
  for update using (public.is_admin());

-- Requests: admin reads all, transitions status
drop policy if exists admin_select_requests on public.requests;
create policy admin_select_requests on public.requests
  for select using (public.is_admin());

drop policy if exists admin_update_requests on public.requests;
create policy admin_update_requests on public.requests
  for update using (public.is_admin());

-- Matches: admin creates matches
drop policy if exists admin_insert_matches on public.matches;
create policy admin_insert_matches on public.matches
  for insert with check (public.is_admin());

-- Job events: admin inserts transition records
drop policy if exists admin_insert_job_events on public.job_events;
create policy admin_insert_job_events on public.job_events
  for insert with check (public.is_admin());

-- Admin audit log: admin inserts records
drop policy if exists admin_insert_audit on public.admin_audit;
create policy admin_insert_audit on public.admin_audit
  for insert with check (public.is_admin());

-- Site content: admin writes (public read policy already exists from 0019)
drop policy if exists admin_write_site_content on public.site_content;
create policy admin_write_site_content on public.site_content
  for all using (public.is_admin()) with check (public.is_admin());

-- Storage: admin can read all verification videos to generate signed URLs
drop policy if exists admin_select_verifications on storage.objects;
create policy admin_select_verifications on storage.objects
  for select to authenticated
  using (bucket_id = 'verifications' and public.is_admin());
