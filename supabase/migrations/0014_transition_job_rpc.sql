-- Layer 2a: Supabase RPC for job status transitions.
-- Enforces the same rules as backend/job_transitions.py so the frontend
-- can call this without going through FastAPI.
-- Uses explicit variable types instead of %rowtype to avoid schema-resolution
-- issues in some Supabase hosting environments.

create or replace function public.transition_job(
  p_job_id    uuid,
  p_to_status text
)
returns json
language plpgsql
security definer
as $$
declare
  v_actor_id  uuid;
  v_status    text;
  v_user_id   uuid;
  v_role      text;
  v_allowed   boolean := false;
begin
  v_actor_id := auth.uid();

  if v_actor_id is null then
    raise exception 'not authenticated';
  end if;

  select status, user_id
    into v_status, v_user_id
    from public.requests
   where id = p_job_id;

  if not found then
    raise exception 'request not found';
  end if;

  -- Determine caller role
  if public.is_admin() then
    v_role := 'admin';
  elsif v_user_id = v_actor_id then
    v_role := 'client';
  elsif exists (
    select 1 from public.matches m
     where m.request_id = p_job_id
       and m.provider_id = v_actor_id
  ) then
    v_role := 'provider';
  else
    raise exception 'not authorized';
  end if;

  -- Transition rules (mirror of job_transitions.py _ALLOWED dict)
  v_allowed := case
    when v_status = 'matched'     and p_to_status = 'in_progress' and v_role in ('provider','admin')          then true
    when v_status = 'in_progress' and p_to_status = 'completed'   and v_role in ('client','provider','admin') then true
    when v_status = 'matched'     and p_to_status = 'cancelled'   and v_role in ('client','admin')            then true
    when v_status = 'scheduled'   and p_to_status = 'in_progress' and v_role in ('provider','admin')          then true
    else false
  end;

  if not v_allowed then
    raise exception 'invalid transition from % to % as %',
      v_status, p_to_status, v_role;
  end if;

  update public.requests set status = p_to_status where id = p_job_id;

  insert into public.job_events (job_id, from_status, to_status, actor_id)
  values (p_job_id, v_status, p_to_status, v_actor_id);

  return json_build_object(
    'job_id',      p_job_id,
    'from_status', v_status,
    'to_status',   p_to_status,
    'role',        v_role
  );
end;
$$;

-- Grant execute to authenticated role so Supabase JS client can call it
grant execute on function public.transition_job(uuid, text) to authenticated;
