# Girl's Girl (MVP)

Women-only platform to request paid help and sign up as a provider. Built with **Next.js + Supabase** (frontend) and a **minimal FastAPI admin + webhooks** (backend).

**Roadmap:** layered marketplace evolution (job lifecycle, matching, messaging, payments) is documented in [`docs/PLATFORM_EVOLUTION_PLAN.md`](docs/PLATFORM_EVOLUTION_PLAN.md). Active work ships on branch `platform-evolution-update`.

## Quick start

### Frontend only (most common)

```bash
cd frontend
pnpm install        # first time only
pnpm dev            # → https://localhost:3000
```

Requires a `frontend/.env.local` — copy the template and fill in your Supabase keys:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
NEXT_PUBLIC_SITE_URL=https://localhost:3000
```

Node.js 22+ is recommended (see `frontend/.nvmrc`). The frontend talks directly to Supabase for all data — **you do not need the backend running** to use the main app.

### Frontend + backend (admin features / webhooks)

```bash
# Terminal 1 — frontend
cd frontend && pnpm dev

# Terminal 2 — backend (FastAPI)
source .venv/bin/activate
pip install -e "./backend[dev]"   # first time only
cd backend && uvicorn api.index:app --reload --port 8000
```

Backend needs `backend/.env` — see the [Backend env vars](#2-backend-always-in-the-venv) section below.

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

The frontend exposes a same-origin entry point at `/admin` (e.g.
`http://localhost:3000/admin/queue`). It is a thin Next.js route that
authenticates the visitor against Supabase, confirms `profiles.is_admin`, and
proxies the request to the FastAPI backend with the user's access token as a
Bearer header. This means **you don't have to deal with the backend's port
directly** — visit `/admin` from the same browser tab where you're logged in
and you'll land on the queue. A button in the dashboard surfaces this link
when `is_admin = true`.

Webhooks (Supabase Database Webhooks → backend, plus Next.js relay for feedback):

- **`POST /webhooks/feedback`**: emails `ADMIN_EMAIL` on new feedback. **Production:** after each insert, Next.js calls `POST /api/triggers/feedback-notify`, which forwards to this endpoint. Set **`BACKEND_URL`**, **`WEBHOOK_SECRET`**, and **`SUPABASE_SERVICE_ROLE_KEY`** on the frontend host (e.g. Vercel); apply migration **`0007_feedback_select_self`** in Supabase.
- **`POST /webhooks/request`**: emails `ADMIN_EMAIL` on every new request.
- **`POST /webhooks/profile-insert`**: emails `ADMIN_EMAIL` when a new user account is created (new row in `profiles`).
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
- Users can send quick platform feedback from any page (stored in `feedback`, emailed via the Next.js relay → backend webhook when env is configured).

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
- `requests`: jobs/requests created by users (lifecycle statuses: `draft`, `published`, `matched`, …)
- `job_events`: append-only status transition audit per request
- `service_categories`: taxonomy for requests (seeded in migration `0012_job_lifecycle.sql`)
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

**Verification video upload** needs an authenticated Supabase session. With **Confirm email**
turned **on**, `signUp` does not return a session until the user clicks the link in their inbox,
so the app **cannot upload the video during the same step**. After our UX update, users who require
confirmation are sent to **Check your email** and told to **log in after confirming**, then return
to complete the video (or turn confirmation off for the smoothest MVP).

**If confirmation emails never arrive**, that is configured in Supabase—not in this repo:

1. **Authentication → Providers → Email** — Confirm email on/off.
2. **Project Settings → Authentication** (or **Authentication → Email Templates**) — For reliable delivery,
   configure **custom SMTP** (SendGrid, Resend, AWS SES, Gmail, etc.). The built-in sender is rate-limited
   and often lands in spam or is blocked.
3. **Authentication → URL Configuration** — Set **Site URL** to your production site (e.g.
   `https://your-app.vercel.app`). Under **Redirect URLs**, allow:
   - `https://your-app.vercel.app/auth/callback`
   - `http://localhost:3000/auth/callback` (local dev)
4. **Logs → Auth** in the Supabase dashboard — inspect delivery errors.

The app always sets `emailRedirectTo` to **`{current origin}/auth/callback`** so production never
accidentally uses a localhost URL baked in from env.

### 1) Frontend

```bash
cd frontend
pnpm install
pnpm dev   # Node.js 22+ recommended (see frontend/.nvmrc)
```

Create `frontend/.env.local` with:

- `NEXT_PUBLIC_SUPABASE_URL=...`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`
- `NEXT_PUBLIC_SITE_URL=https://your-production-domain` (recommended on Vercel for metadata / OG URLs)

Frontend runs on `http://localhost:3000`.

### Deploying the frontend (Vercel)

Use a **separate Vercel project** from the FastAPI API. In **Project → Settings → General**:

- **Root Directory**: **`frontend`** — if this is left empty, Vercel applies the **repository root** `vercel.json`, which routes **all traffic to Python/FastAPI**. Then `/` returns `{"detail":"Not Found"}` because that API has no HTML homepage.
- **Framework Preset**: Next.js (usually auto-detected).

After changing Root Directory, trigger a new deployment from the latest `main`.

### Deploying the backend (Vercel)

The FastAPI source lives under **`backend/`**. Use one of these setups in the Vercel project:

1. **Root Directory = `backend`** — uses `backend/vercel.json` and `backend/api/index.py`. This only works if the connected Git repository actually contains a **`backend/`** folder at its root (push your monorepo, or fix the linked repo/branch).
2. **Root Directory empty (repository root)** — uses the repo-root **`vercel.json`**, **`api/index.py`** (thin shim into `backend/api/index.py`), and **`requirements.txt`** (`pip install -e ./backend`). Use this when Vercel reports **“Root Directory `backend` does not exist”** because the project points at a repo or subtree that has no `backend` directory.

If Vercel builds from the wrong directory or an outdated tree, **`GET /healthz`** can stay `{"ok":true}` only and **`/mail-status`** can 404 even though your laptop has the new code.

After a successful deploy, **`GET /healthz`** must include **`"version":2`** and a **`mail`** object. If you only see `{"ok":true}`, the live deployment is **not** running the current backend code.

### 2) Backend (always in the venv)

```bash
cd /Users/jane/girlsgirl
source .venv/bin/activate

pip install -e "./backend[dev]"
cd backend
uvicorn api.index:app --reload --port 8000
```

Backend runs on `http://localhost:8000`.

Create `backend/.env` (or export env vars) with:

- `SUPABASE_URL=...`
- `SUPABASE_ANON_KEY=...` (not currently used, but kept for completeness)
- `SUPABASE_SERVICE_ROLE_KEY=...` — **required for `/admin/queue` to load data.** Find this in Supabase dashboard → Project Settings → API → "service_role" (legacy projects) or "Reveal secret keys" → `sb_secret_…` (new key system). Without it the admin endpoint returns 503 "admin backend cannot reach Supabase".
- `SUPABASE_JWT_SECRET=...` — used only when Supabase still signs user JWTs with **HS256** (legacy/local tests). **Modern projects sign access tokens with ES256**; the backend detects this and verifies using **JWKS** at `{SUPABASE_URL}/auth/v1/.well-known/jwks.json`, so the dashboard "JWT Secret" string may not be used for verification anymore.
- `WEBHOOK_SECRET=...`
- `ADMIN_EMAIL=you@example.com`
- **Outbound mail** (configure **either** Gmail SMTP **or** Resend; Gmail wins if both are set):
  - **Gmail:** `GMAIL_ADDRESS=you@gmail.com` and `GMAIL_APP_PASSWORD=...` — create an [App Password](https://support.google.com/accounts/answer/185833) (requires 2-Step Verification on the Google account). No custom domain needed; the From address is `GMAIL_ADDRESS`.
  - **Resend:** `RESEND_API_KEY=...` and `EMAIL_FROM=you@yourdomain.com` — omit or leave empty when using Gmail only.
- If neither Gmail nor Resend is configured, mail sending is a no-op (webhooks still return 200).

### 3) Supabase webhooks setup

See `supabase/webhooks/README.md`.

## Testing

CI runs on every push/PR (see `.github/workflows/ci.yml`):

| Area | Command | Notes |
|------|---------|--------|
| Backend unit + integration | `cd backend && pytest -q --cov=girlsgirl --cov-fail-under=85` | Uses `FakeGateway` in `backend/tests/_fakes.py` |
| Backend lint | `ruff check backend` / `mypy backend/src` | |
| Frontend unit | `cd frontend && pnpm test` | Vitest; requires **Node.js 22+** (`frontend/.nvmrc`) |
| Frontend E2E | `cd frontend && pnpm test:e2e` | Playwright + Supabase stub; see `frontend/tests/e2e/fixtures/README.md` |

**Frontend env for E2E** (set automatically by Playwright; override only when debugging):

- `NEXT_PUBLIC_SUPABASE_URL` — stub origin (not production)
- `BACKEND_URL` — webhook recorder or local FastAPI
- `WEBHOOK_SECRET` — must match backend `WEBHOOK_SECRET` when testing real webhooks

**Production webhook relay** (feedback): frontend host needs `BACKEND_URL`, `WEBHOOK_SECRET`, and `SUPABASE_SERVICE_ROLE_KEY` so `/api/triggers/feedback-notify` can forward to FastAPI.

## Quick sanity checks (backend)

After deploying, check outbound mail (no secrets exposed):

- **`GET /healthz`** or **`GET /api/healthz`** — look at the **`mail`** object (`transport`, `can_send`). On Vercel, if bare `/mail-status` 404s, use **`/api/mail-status`** (same JSON as the old standalone route).
- You want `"transport":"gmail"` or `"resend"` and **`"can_send":true`**. If **`"transport":"none"`**, the API will not send mail.

Run these from repo root (venv activated):

```bash
ruff check backend
mypy backend/src
pytest -q backend/tests/unit
```

