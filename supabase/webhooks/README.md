# Supabase Database Webhooks (admin email pipeline)

These webhooks turn database changes into emails to `ADMIN_EMAIL` via
`backend/src/girlsgirl/web/routers/webhooks.py`.

## Quick install

If you'd rather not click through the dashboard, the file
[`install.sql`](./install.sql) creates the **request + profile** webhooks in one shot (it does **not** install a `feedback` INSERT webhook; feedback is relayed by Next.js — see section 1 below). Open
it in the Supabase **SQL Editor**, replace the two placeholders
(`__BACKEND_URL__` and `__WEBHOOK_SECRET__`), and click **Run**. It uses
the **`pg_net`** extension (`net.http_post`) so it does **not** rely on
the `supabase_functions` schema (that schema is missing on some local /
CLI databases and triggers `ERROR 3F000`). The JSON body matches the
[Database Webhooks payload](https://supabase.com/docs/guides/database/webhooks#payload)
shape (`type`, `table`, `schema`, `record`, `old_record`).

### Sign-up fails with “Database error saving new user”

That message comes from **Supabase Auth** when the transaction creating `auth.users` rolls back. In this project the usual cause is the **`gg_profile_insert_webhook`** trigger on `public.profiles`: it runs right after `handle_new_user` inserts a profile and calls **`net.http_post`** to your backend. If that call errors (wrong URL, unreachable API, TLS, or placeholders still set to `__BACKEND_URL__`), the **whole signup fails**.

**Fix:** Open Supabase **SQL Editor**, replace `__BACKEND_URL__` and `__WEBHOOK_SECRET__` in [`install.sql`](./install.sql), and **Run** it again. Current `install.sql` wraps each `net.http_post` in `exception when others` so a broken webhook **logs a warning** but **does not block** user creation. Also confirm **Logs → Postgres** for `gg_webhook_profile_insert_notify`.

## Manual (dashboard) setup

Configure them at **Database → Webhooks**. For every webhook below:

- **Method**: `POST`
- **HTTP Headers** (REQUIRED): `x-webhook-secret: <WEBHOOK_SECRET>`
- **HTTP Headers** (recommended): `Content-Type: application/json`
- **URL**: `https://<YOUR_BACKEND_HOST>/webhooks/<endpoint>`
  (use a deployed URL; Supabase cannot reach `localhost`)

## 1) `feedback` — new feedback message → email

The floating widget inserts into `public.feedback`, then the **Next.js** route
`POST /api/triggers/feedback-notify` forwards the row to your FastAPI backend’s
`POST /webhooks/feedback`. Configure these **server** env vars on the frontend host
(e.g. Vercel):

- **`BACKEND_URL`** — same base URL you would put in `install.sql` (FastAPI public URL).
- **`WEBHOOK_SECRET`** — must match the backend’s `WEBHOOK_SECRET`.
- **`SUPABASE_SERVICE_ROLE_KEY`** — required so anonymous submissions can be loaded and forwarded (RLS does not allow anon users to `SELECT` their row).

Apply migration **`0007_feedback_select_self`** so logged-in users can `SELECT` their own feedback row after insert. Apply **`0009_feedback_insert_grants`** so anonymous browsers (role `anon`) have **`INSERT`** on `public.feedback`; without it, inserts fail with permission denied even though RLS allows insert.

Do **not** duplicate this with a Database Webhook on `feedback` INSERT unless you want two emails per submission.

## 2) `requests` — new request → email

- **Table**: `public.requests`
- **Events**: `INSERT`
- **URL path**: `/webhooks/request`

## 3) `profiles` INSERT — new account → email

- **Table**: `public.profiles`
- **Events**: `INSERT`
- **URL path**: `/webhooks/profile-insert`
- **Body**: default (`record` is the new row)

Fires when a profile row is created (typically right after **Auth** creates the user and `handle_new_user` inserts into `profiles`). This is separate from the verification/provider emails below.

## 4) `profiles` — verification submitted OR provider enrolled → email

- **Table**: `public.profiles`
- **Events**: `UPDATE`
- **URL path**: `/webhooks/profile`
- **Body**: enable both `record` and `old_record` (Supabase exposes
  this as the default when "Send old record" is checked)

The handler inspects the diff between `old_record` and `record`:

- If `verification_video_path` transitions from empty to a real path
  with `verification_status = 'pending'` → emails admin with a
  short-lived signed URL to watch the video.
- If `is_provider` transitions `false → true` → emails admin with the
  user's submitted skills + description.

Both branches are independent and may fire on the same row update.

## Env vars the backend needs

- `WEBHOOK_SECRET` — must match the `x-webhook-secret` header you set above.
- `ADMIN_EMAIL` — recipient.
- `RESEND_API_KEY` + `EMAIL_FROM` — required if you want emails actually
  delivered. If `RESEND_API_KEY` is empty the mailer becomes a no-op
  (handler still returns 200, useful for local development).

## Notes

- Use a long, random `WEBHOOK_SECRET` and never commit it.
- Each webhook is independently retryable by Supabase; handlers are idempotent.

## Troubleshooting

- **`schema "supabase_functions" does not exist`** — Use the current
  [`install.sql`](./install.sql) in this repo (pg_net-based). Do not use
  older snippets that call `supabase_functions.http_request`.
- **`permission denied for schema net`** / **`pg_net` missing** — Enable
  the **pg_net** extension in **Database → Extensions** (the installer
  also runs `create extension if not exists pg_net`).
