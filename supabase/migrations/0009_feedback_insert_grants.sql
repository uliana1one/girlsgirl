-- Public feedback widget uses the anon key from the browser. RLS allows insert,
-- but the table must grant INSERT to role ``anon`` (and ``authenticated``).
-- Without this, inserts fail with "permission denied for table feedback".

grant usage on schema public to anon, authenticated;
grant insert on table public.feedback to anon, authenticated;
