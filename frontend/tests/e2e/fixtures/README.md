# E2E fixtures (Playwright)

Playwright runs against a **stub Supabase** and **webhook recorder** instead of a live project. This keeps CI fast and secret-free.

| Fixture | Port (default) | Role |
|---------|----------------|------|
| `supabase-stub.mjs` | `55421` (`E2E_SUPABASE_STUB_PORT`) | Auth, REST-ish tables, storage upload mocks |
| `webhook-recorder.mjs` | `3998` (`WEBHOOK_RECORDER_PORT`) | Records `POST` bodies sent to `BACKEND_URL` webhooks |

Configured in `frontend/playwright.config.ts` via `webServer` env:

- `NEXT_PUBLIC_SUPABASE_URL` → stub origin
- `BACKEND_URL` → webhook recorder
- `WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` → test constants

When adding API surface (new tables, statuses, offers), **extend the stub in the same PR** as product code so `pnpm test:e2e` stays green.

Requires **Node.js 22+** (see `frontend/.nvmrc`). Vitest 4 / Vite 8 use `node:util.styleText`, which is unavailable on Node 18.
