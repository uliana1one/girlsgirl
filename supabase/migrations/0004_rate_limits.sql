-- 0004_rate_limits.sql
-- Lightweight abuse protection for MVP.

create or replace function public.enforce_feedback_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  window_start timestamptz := now() - interval '10 minutes';
  k text := coalesce(new.user_id::text, new.page_url, 'anon');
  n int;
begin
  select count(*) into n
  from public.feedback f
  where coalesce(f.user_id::text, f.page_url, 'anon') = k
    and f.created_at >= window_start;

  if n >= 5 then
    raise exception 'rate limit exceeded';
  end if;
  return new;
end;
$$;

drop trigger if exists feedback_rate_limit on public.feedback;
create trigger feedback_rate_limit
  before insert on public.feedback
  for each row execute procedure public.enforce_feedback_rate();

create or replace function public.enforce_request_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  day_start timestamptz := date_trunc('day', now());
  n int;
begin
  select count(*) into n
  from public.requests r
  where r.user_id = new.user_id
    and r.created_at >= day_start;

  if n >= 10 then
    raise exception 'rate limit exceeded';
  end if;
  return new;
end;
$$;

drop trigger if exists requests_rate_limit on public.requests;
create trigger requests_rate_limit
  before insert on public.requests
  for each row execute procedure public.enforce_request_rate();

