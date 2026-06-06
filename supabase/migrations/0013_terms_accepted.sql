-- Layer 1.5: track when a user accepted the Terms & Conditions.
-- Nullable so existing rows are not invalidated by the migration.

alter table public.profiles
  add column if not exists terms_accepted_at timestamptz;

-- Users may update their own terms_accepted_at (set it once on sign-up).
-- The existing select/insert policies stay unchanged.
drop policy if exists profiles_update_terms on public.profiles;
create policy profiles_update_terms on public.profiles
  for update
  using (id = auth.uid())
  with check (id = auth.uid());
