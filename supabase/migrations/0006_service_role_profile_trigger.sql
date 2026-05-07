-- 0006_service_role_profile_trigger.sql
-- The Python admin API updates profiles with the Supabase **service_role** key.
-- In that JWT context auth.uid() is usually NULL, so public.is_admin() is false
-- and the BEFORE UPDATE trigger incorrectly blocked verification_status changes.

create or replace function public.block_privileged_profile_updates()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce((auth.jwt() ->> 'role'), '') = 'service_role' then
    return new;
  end if;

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
