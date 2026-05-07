-- Allow authenticated users to read their own feedback rows (needed so the app can
-- POST /api/triggers/feedback-notify after insert without the service role).
-- Anonymous rows remain unreadable via RLS except via service role on the server.

drop policy if exists feedback_select_self on public.feedback;

create policy feedback_select_self on public.feedback
  for select
  using (user_id = auth.uid());
