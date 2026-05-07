# Supabase Database Webhooks (admin email pipeline)

These webhooks turn database changes into emails to `ADMIN_EMAIL` via
`backend/src/girlsgirl/web/routers/webhooks.py`.

## Quick install

If you'd rather not click through the dashboard, the file
[`install.sql`](./install.sql) creates all three webhooks in one shot. Open
it in the Supabase **SQL Editor**, replace the two placeholders
(`__BACKEND_URL__` and `__WEBHOOK_SECRET__`), and click **Run**. The
triggers it creates are byte-identical to what the dashboard generates.

## Manual (dashboard) setup

Configure them at **Database → Webhooks**. For every webhook below:

- **Method**: `POST`
- **HTTP Headers** (REQUIRED): `x-webhook-secret: <WEBHOOK_SECRET>`
- **HTTP Headers** (recommended): `Content-Type: application/json`
- **URL**: `https://<YOUR_BACKEND_HOST>/webhooks/<endpoint>`
  (use a deployed URL; Supabase cannot reach `localhost`)

## 1) `feedback` — new feedback message → email

- **Table**: `public.feedback`
- **Events**: `INSERT`
- **URL path**: `/webhooks/feedback`
- **Body**: default (`{ "type", "table", "schema", "record" }`)

Fires once per feedback submission from the floating widget.

## 2) `requests` — new request → email

- **Table**: `public.requests`
- **Events**: `INSERT`
- **URL path**: `/webhooks/request`

## 3) `profiles` — verification submitted OR provider enrolled → email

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
