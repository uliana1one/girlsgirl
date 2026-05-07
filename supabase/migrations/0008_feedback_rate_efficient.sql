-- Feedback rate limit used to scan the whole table via coalesce(...) = constant,
-- which cannot use indexes and can blow memory/time as feedback grows.
-- Replace with branch predicates + supporting indexes.

create index if not exists idx_feedback_rate_user_created
  on public.feedback (user_id, created_at desc);

create index if not exists idx_feedback_rate_anon_page_created
  on public.feedback (page_url, created_at desc)
  where user_id is null and page_url is not null;

create index if not exists idx_feedback_rate_anon_bare_created
  on public.feedback (created_at desc)
  where user_id is null and page_url is null;

create or replace function public.enforce_feedback_rate()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  window_start timestamptz := now() - interval '10 minutes';
  n int;
begin
  if new.user_id is not null then
    select count(*)::int into n
    from public.feedback f
    where f.user_id = new.user_id
      and f.created_at >= window_start;
  elsif new.page_url is not null then
    select count(*)::int into n
    from public.feedback f
    where f.user_id is null
      and f.page_url = new.page_url
      and f.created_at >= window_start;
  else
    select count(*)::int into n
    from public.feedback f
    where f.user_id is null
      and f.page_url is null
      and f.created_at >= window_start;
  end if;

  if n >= 5 then
    raise exception 'rate limit exceeded';
  end if;
  return new;
end;
$$;
