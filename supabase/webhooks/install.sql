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
--   1. In the Supabase SQL Editor, open this file and use browser Find & Replace
--      (Cmd+H / Ctrl+H) to substitute the two placeholders before running:
--        __BACKEND_URL__      →  https://your-backend.vercel.app  (no trailing slash)
--        __WEBHOOK_SECRET__   →  same value as the backend WEBHOOK_SECRET env var
--   2. Click Run.  Re-run any time you redeploy — DROP + CREATE is safe.
--
--   The substituted values are compiled into the function bodies inside the database
--   and are never stored in this file, so no secrets end up in git.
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
      '__BACKEND_URL__/webhooks/request',
      payload,
      '{}'::jsonb,
      jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', '__WEBHOOK_SECRET__'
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
      '__BACKEND_URL__/webhooks/profile-insert',
      payload,
      '{}'::jsonb,
      jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', '__WEBHOOK_SECRET__'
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
      '__BACKEND_URL__/webhooks/profile',
      payload,
      '{}'::jsonb,
      jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', '__WEBHOOK_SECRET__'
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
