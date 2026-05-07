# Girl's Girl (MVP)

Women-only platform to request paid help and sign up as a provider. Built with **Next.js + Supabase** (frontend) and a **minimal FastAPI admin + webhooks** (backend).

## URLs and what each page does

### Frontend (Next.js)

- **`/`**: landing page with CTA to sign up / log in.
- **`/auth/sign-up`**: sign up flow with **video verification** (records a short video saying 3 random words). Uploads the video to Supabase Storage bucket `verifications` under path `<uid>/verification_<timestamp>.webm` and stores the path on the profile.
- **`/auth/login`**: email/password login.
- **`/auth/callback`**: Supabase auth callback handler (email confirmation redirect).
- **`/auth/sign-up-success`**: sign-up confirmation screen.
- **`/dashboard`** (auth required): user dashboard.
  - View verification status badge
  - Submit a request (creates row in `requests`)
  - Become a provider (updates `profiles.is_provider`, `provider_skills`, `provider_description`)
- **Feedback button (every page)**: floating widget that inserts a row into `feedback` with the message + `page_url`.

### Backend (FastAPI) — minimal admin + webhooks

- **`GET /healthz`**: health check.
- **`GET /admin/queue`** (admin only): the *only* admin page.
  - **Pending verifications**: shows each pending profile’s expected words and a **signed** verification video URL (short-lived).
  - **Open requests**: shows pending requests and lets you match them to a verified provider (creates a row in `matches` + updates request status to `matched`).
- **`POST /admin/verify/{profile_id}/approve`** (admin only): approve video verification.
- **`POST /admin/verify/{profile_id}/reject`** (admin only): reject video verification (optional reason).
- **`POST /admin/match`** (admin only): create a request↔provider match.

Webhooks (Supabase Database Webhooks → backend):

- **`POST /webhooks/feedback`**: emails `ADMIN_EMAIL` on every new feedback submission.
- **`POST /webhooks/request`**: emails `ADMIN_EMAIL` on every new request.
- **`POST /webhooks/profile`**: emails `ADMIN_EMAIL` when a profile transitions
  into "verification submitted" (includes a short-lived signed URL to view the
  video) or "provider signup" (with the user's skills + description). Both
  branches can fire on the same UPDATE.
- **`POST /webhooks/match`**: reserved for later (currently no-op).

## Basic functionality (MVP)

- Users sign up and complete **video verification** (manual review by you).
- Users can submit paid requests.
- Users can register as providers with skills/description.
- You manually match requests to providers in `/admin/queue`.
- Users can send quick platform feedback from any page (stored in `feedback`, optionally emailed via webhook).

## Funnel tracking

The app records lightweight, privacy-respecting analytics events into Supabase (`analytics_events`) with RLS that only the admin can read. Funnel pairs are surfaced on `/admin/queue`:

- **Landing page views** (`landing_view`)
- **Sign-up**: `signup_start` → `signup_complete`
- **Feedback**: `feedback_open` → `feedback_submit`
- **Submit request**: `request_start` → `request_complete`
- **Become provider**: `provider_start` → `provider_complete`

"Different people" is computed as `count(distinct coalesce(user_id, anonymous_id))`. The anonymous ID is a UUID kept in `localStorage`. Event names are defined in one place per side (`frontend/lib/analytics-events.ts` and `backend/src/girlsgirl/domain/analytics_events.py`).

## Data model (Supabase)

SQL migrations are in `supabase/migrations/`:

- `profiles`: user profile + verification/provider flags
- `requests`: requests created by users
- `matches`: manual matches you create
- `feedback`: lightweight feedback messages
- `admin_audit`: audit trail for admin actions
- `analytics_events`: funnel events (insert open to all, read admin only)

Security and privacy:

- RLS policies in `supabase/migrations/0002_rls.sql`
- `verifications` storage bucket is **private**; only admins can read via signed URLs (`supabase/migrations/0003_storage.sql`)
- Basic rate limits via triggers (`supabase/migrations/0004_rate_limits.sql`)

## Local development

### 0) One-time Supabase project setup

For the verification-video upload to actually land in Storage at signup time,
the user's session needs to exist immediately after `supabase.auth.signUp()`.
That means **disabling email confirmation** in Supabase:

1. Open **Authentication → Providers → Email**
2. Toggle **Confirm email** to **off**
3. Save

If you keep email confirmation on, the signup page now detects the missing
session and shows an explicit error instead of silently failing — but the
video isn't uploaded. (A future iteration could move the upload through the
backend with the service role key, which would work either way.)

### 1) Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

Create `frontend/.env.local` with:

- `NEXT_PUBLIC_SUPABASE_URL=...`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
- `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000/auth/callback` (optional; defaults to current origin)

Frontend runs on `http://localhost:3000`.

### 2) Backend (always in the venv)

```bash
cd /Users/jane/girlsgirl
source .venv/bin/activate

pip install -e "./backend[dev]"
uvicorn backend.api.index:app --reload --port 8000
```

Backend runs on `http://localhost:8000`.

Create `backend/.env` (or export env vars) with:

- `SUPABASE_URL=...`
- `SUPABASE_ANON_KEY=...` (not currently used, but kept for completeness)
- `SUPABASE_SERVICE_ROLE_KEY=...`
- `SUPABASE_JWT_SECRET=...`
- `WEBHOOK_SECRET=...`
- `ADMIN_EMAIL=you@example.com`
- `RESEND_API_KEY=...` (optional; if omitted, mail sending becomes a no-op)
- `EMAIL_FROM=you@yourdomain.com` (required if `RESEND_API_KEY` is set)

### 3) Supabase webhooks setup

See `supabase/webhooks/README.md`.

## Quick sanity checks (backend)

Run these from repo root (venv activated):

```bash
ruff check backend
mypy backend/src
pytest -q backend/tests/unit
```

