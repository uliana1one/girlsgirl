-- supabase/webhooks/install.sql
--
-- One-shot installer for Database Webhooks the backend listens to.
-- Uses pg_net (`net.http_post`) only — no `supabase_functions` schema required
-- (avoids ERROR 3F000 on local CLI / environments where that schema is absent).
--
-- Feedback admin email: NOT configured here. After insert, the Next.js app calls
-- POST /api/triggers/feedback-notify (see frontend) which forwards to the backend.
-- Set BACKEND_URL, WEBHOOK_SECRET, and usually SUPABASE_SERVICE_ROLE_KEY on the frontend host.
--
-- Run this in the Supabase SQL Editor AFTER you have:
--   1. Deployed the FastAPI backend somewhere reachable from the public internet
--      (Vercel, Fly, etc.). `localhost` will NOT work.
--   2. Decided on a WEBHOOK_SECRET and set the same value on the backend env.
--
-- Usage:
--   1. Set the two config values once (only needed on first install or secret rotation):
--        ALTER DATABASE postgres SET app.backend_url   = 'https://your-backend.vercel.app';
--        ALTER DATABASE postgres SET app.webhook_secret = 'your-secret';
--      Run those two lines in the SQL Editor, then disconnect and reconnect.
--   2. Run this file (DROP + CREATE is safe to repeat). It reads the values from
--      the database config at call time — no secrets are embedded in this file.
--   - Re-run any time you redeploy (triggers are dropped and recreated safely).
--
-- Re-running this file is safe; triggers and functions are dropped first.
--
-- Webhook HTTP calls must NOT abort the surrounding transaction. If ``net.http_post``
-- errors (bad URL, unreachable backend, TLS), signup would otherwise fail with Auth’s
-- generic “Database error saving new user” because ``profiles`` is inserted inside the
-- same transaction chain as ``auth.users``. Each function catches exceptions and emits
-- ``raise warning`` only.
--
-- Payload shape matches Supabase Database Webhooks / dashboard defaults:
--   INSERT: { type, table, schema, record, old_record: null }
--   UPDATE: { type, table, schema, record, old_record }

create extension if not exists pg_net with schema extensions;

drop trigger if exists gg_feedback_webhook on public.feedback;
drop trigger if exists gg_request_webhook on public.requests;
drop trigger if exists gg_profile_insert_webhook on public.profiles;
drop trigger if exists gg_profile_webhook on public.profiles;

drop function if exists public.gg_webhook_feedback_notify();
drop function if exists public.gg_webhook_request_notify();
drop function if exists public.gg_webhook_profile_insert_notify();
drop function if exists public.gg_webhook_profile_update_notify();

-- ---------------------------------------------------------------------------
-- 1) requests INSERT -> POST /webhooks/request
-- ---------------------------------------------------------------------------

create or replace function public.gg_webhook_request_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  payload jsonb;
begin
  payload := jsonb_build_object(
    'type', 'INSERT',
    'table', TG_TABLE_NAME,
    'schema', TG_TABLE_SCHEMA,
    'record', to_jsonb(row_to_json(NEW)),
    'old_record', null
  );
  begin
    perform net.http_post(
      current_setting('app.backend_url') || '/webhooks/request',
      payload,
      '{}'::jsonb,
      jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', current_setting('app.webhook_secret')
      ),
      5000
    );
  exception when others then
    raise warning 'gg_webhook_request_notify: %', sqlerrm;
  end;
  return NEW;
end;
$$;

create trigger gg_request_webhook
after insert on public.requests
for each row execute function public.gg_webhook_request_notify();

-- ---------------------------------------------------------------------------
-- 2) profiles INSERT -> POST /webhooks/profile-insert (new account)
-- ---------------------------------------------------------------------------

create or replace function public.gg_webhook_profile_insert_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  payload jsonb;
begin
  payload := jsonb_build_object(
    'type', 'INSERT',
    'table', TG_TABLE_NAME,
    'schema', TG_TABLE_SCHEMA,
    'record', to_jsonb(row_to_json(NEW)),
    'old_record', null
  );
  begin
    perform net.http_post(
      current_setting('app.backend_url') || '/webhooks/profile-insert',
      payload,
      '{}'::jsonb,
      jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', current_setting('app.webhook_secret')
      ),
      5000
    );
  exception when others then
    raise warning 'gg_webhook_profile_insert_notify: %', sqlerrm;
  end;
  return NEW;
end;
$$;

create trigger gg_profile_insert_webhook
after insert on public.profiles
for each row execute function public.gg_webhook_profile_insert_notify();

-- ---------------------------------------------------------------------------
-- 3) profiles UPDATE -> POST /webhooks/profile (record + old_record)
-- ---------------------------------------------------------------------------

create or replace function public.gg_webhook_profile_update_notify()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  payload jsonb;
begin
  payload := jsonb_build_object(
    'type', 'UPDATE',
    'table', TG_TABLE_NAME,
    'schema', TG_TABLE_SCHEMA,
    'record', to_jsonb(row_to_json(NEW)),
    'old_record', to_jsonb(row_to_json(OLD))
  );
  begin
    perform net.http_post(
      current_setting('app.backend_url') || '/webhooks/profile',
      payload,
      '{}'::jsonb,
      jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', current_setting('app.webhook_secret')
      ),
      5000
    );
  exception when others then
    raise warning 'gg_webhook_profile_update_notify: %', sqlerrm;
  end;
  return NEW;
end;
$$;

create trigger gg_profile_webhook
after update on public.profiles
for each row execute function public.gg_webhook_profile_update_notify();

-- Verify the triggers landed:
--   select event_object_table, trigger_name
--   from information_schema.triggers
--   where trigger_name like 'gg_%_webhook'
--   order by event_object_table;
