-- 0021_rpc_workarounds.sql
-- RPC functions that bypass PostgREST schema cache issues for tables created
-- outside the Supabase Table Editor. All use SECURITY DEFINER so they can
-- access the underlying tables regardless of the querying role's visibility.

-- site_content: read all rows
create or replace function public.get_site_content()
returns table(key text, value text)
language sql security definer set search_path = public
as $$
  select key, value from public.site_content order by key;
$$;

grant execute on function public.get_site_content() to anon, authenticated;

-- site_content: upsert a single row (admin only)
create or replace function public.upsert_site_content(p_key text, p_value text)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'permission denied' using errcode = '42501';
  end if;
  insert into public.site_content (key, value, updated_at)
  values (p_key, p_value, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end;
$$;

-- Revoke the default PUBLIC grant so anon cannot call this
revoke execute on function public.upsert_site_content(text, text) from public;
grant execute on function public.upsert_site_content(text, text) to authenticated;

-- provider_applications: insert with duplicate guard
create or replace function public.insert_provider_application(
  p_request_id uuid,
  p_provider_id uuid,
  p_message text default null
)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'permission denied' using errcode = '42501';
  end if;
  insert into public.provider_applications (request_id, provider_id, message)
  values (p_request_id, p_provider_id, p_message);
exception
  when unique_violation then
    raise exception 'duplicate_application' using errcode = '23505';
end;
$$;

revoke execute on function public.insert_provider_application(uuid, uuid, text) from public;
grant execute on function public.insert_provider_application(uuid, uuid, text) to authenticated;
