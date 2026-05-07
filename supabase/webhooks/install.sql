-- supabase/webhooks/install.sql
--
-- One-shot installer for the three Supabase Database Webhooks the backend listens to.
-- Run this in the Supabase SQL Editor AFTER you have:
--   1. Deployed the FastAPI backend somewhere reachable from the public internet
--      (Vercel, Fly, etc.). `localhost` will NOT work.
--   2. Decided on a WEBHOOK_SECRET and set the same value on the backend env.
--
-- Usage:
--   - Open the file in the Supabase Dashboard → SQL Editor.
--   - Use Find & Replace to swap the two placeholder values:
--       __BACKEND_URL__       e.g.  https://your-backend.vercel.app
--       __WEBHOOK_SECRET__    same value as the backend's WEBHOOK_SECRET env
--   - Click Run.
--
-- Re-running this file is safe; existing triggers with the same names are dropped first.
-- The triggers match exactly what the dashboard's "Database → Webhooks" UI generates.

create extension if not exists pg_net with schema extensions;

-- 1) feedback INSERT  -> POST /webhooks/feedback
drop trigger if exists gg_feedback_webhook on public.feedback;
create trigger gg_feedback_webhook
after insert on public.feedback
for each row execute function supabase_functions.http_request(
  '__BACKEND_URL__/webhooks/feedback',
  'POST',
  '{"Content-Type":"application/json","x-webhook-secret":"__WEBHOOK_SECRET__"}',
  '{}',
  '5000'
);

-- 2) requests INSERT -> POST /webhooks/request
drop trigger if exists gg_request_webhook on public.requests;
create trigger gg_request_webhook
after insert on public.requests
for each row execute function supabase_functions.http_request(
  '__BACKEND_URL__/webhooks/request',
  'POST',
  '{"Content-Type":"application/json","x-webhook-secret":"__WEBHOOK_SECRET__"}',
  '{}',
  '5000'
);

-- 3) profiles UPDATE -> POST /webhooks/profile (auto-includes record + old_record)
drop trigger if exists gg_profile_webhook on public.profiles;
create trigger gg_profile_webhook
after update on public.profiles
for each row execute function supabase_functions.http_request(
  '__BACKEND_URL__/webhooks/profile',
  'POST',
  '{"Content-Type":"application/json","x-webhook-secret":"__WEBHOOK_SECRET__"}',
  '{}',
  '5000'
);

-- Verify the triggers landed:
--   select event_object_table, trigger_name
--   from information_schema.triggers
--   where trigger_name like 'gg_%_webhook'
--   order by event_object_table;
