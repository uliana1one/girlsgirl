-- 0002_rls.sql
-- Row Level Security + defense-in-depth triggers.

alter table public.profiles enable row level security;
alter table public.requests enable row level security;
alter table public.matches enable row level security;
alter table public.feedback enable row level security;
alter table public.admin_audit enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- profiles
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles
  for select
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_self on public.profiles;
create policy profiles_update_self on public.profiles
  for update
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- requests
drop policy if exists requests_select on public.requests;
create policy requests_select on public.requests
  for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists requests_insert on public.requests;
create policy requests_insert on public.requests
  for insert
  with check (user_id = auth.uid());

drop policy if exists requests_update_self on public.requests;
create policy requests_update_self on public.requests
  for update
  using (user_id = auth.uid() or public.is_admin())
  with check (
    public.is_admin()
    or (
      user_id = auth.uid()
      and status = 'cancelled'
    )
  );

-- matches (admin only create)
drop policy if exists matches_select on public.matches;
create policy matches_select on public.matches
  for select
  using (
    public.is_admin()
    or provider_id = auth.uid()
    or exists (
      select 1
      from public.requests r
      where r.id = request_id and r.user_id = auth.uid()
    )
  );

drop policy if exists matches_insert_admin on public.matches;
create policy matches_insert_admin on public.matches
  for insert
  with check (public.is_admin());

-- feedback: anyone can insert; only admin can read.
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback
  for insert
  with check (true);

drop policy if exists feedback_select_admin on public.feedback;
create policy feedback_select_admin on public.feedback
  for select
  using (public.is_admin());

-- admin audit: admin only.
drop policy if exists admin_audit_insert_admin on public.admin_audit;
create policy admin_audit_insert_admin on public.admin_audit
  for insert
  with check (public.is_admin());

drop policy if exists admin_audit_select_admin on public.admin_audit;
create policy admin_audit_select_admin on public.admin_audit
  for select
  using (public.is_admin());

-- Defense in depth: prevent non-admins from setting privileged columns even if a policy is misconfigured.
create or replace function public.block_privileged_profile_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    if new.is_admin is distinct from old.is_admin then
      raise exception 'cannot change is_admin';
    end if;
    if new.verification_status is distinct from old.verification_status then
      raise exception 'cannot change verification_status';
    end if;
    if new.verification_words is distinct from old.verification_words then
      raise exception 'cannot change verification_words';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_block_privileged_updates on public.profiles;
create trigger profiles_block_privileged_updates
  before update on public.profiles
  for each row execute procedure public.block_privileged_profile_updates();

