# Platform evolution plan: MVP → marketplace (TaskRabbit-style)

This document describes how to evolve **Girl's Girl** from its current stack to a full two-sided marketplace (request → match → schedule → complete → pay), in **independent layers** that can ship one at a time. Each major decision lists **at least two alternatives**, the **chosen option**, and **why the others were not chosen**. Choices were re-checked after drafting; where a later pass favored a different option, the document reflects the final call.

---

## 1. Current state (baseline)

### What exists today

| Concern | Implementation |
|--------|----------------|
| **Identity** | Supabase Auth; `profiles` with video verification (manual admin approve/reject) |
| **Demand** | Users create `requests` (title, description, budget, city); status `pending \| matched \| completed \| cancelled` |
| **Supply** | `profiles.is_provider`, skills, description, `provider_city` |
| **Matching** | Admin-only via FastAPI `MatchService` → `matches` row + request → `matched` |
| **Admin** | Next.js `/admin` proxy → FastAPI `/admin/queue` (JWT + `is_admin`) |
| **Side effects** | Supabase DB webhooks → FastAPI (`/webhooks/*`) + Next relay for feedback; email via Gmail/Resend |
| **Analytics** | `analytics_events` + funnel on admin queue |
| **Frontend** | Next.js 16 App Router, Supabase SSR client, dashboard for request/provider flows |
| **Backend** | FastAPI modular monolith: `domain/`, `services/`, `infra/` (gateway protocols), `web/routers/` |
| **Security** | RLS (`0002_rls.sql`), private `verifications` bucket, rate limits |

### What is explicitly out of scope today

- Automated provider matching, offers, or instant match
- In-app messaging, appointments, availability
- Payments / payouts / platform fees
- Reviews, disputes, structured job lifecycle beyond four request statuses
- Mobile native apps; search index beyond Postgres

### Desired end state (target capabilities)

1. **Demand**: categorized jobs, pricing model (hourly vs fixed), location/time window  
2. **Supply**: skills, service area, availability calendar  
3. **Matching**: rule-based candidates → offers → accept/decline (admin override retained)  
4. **Engagement**: job-scoped chat, email/push notifications  
5. **Scheduling**: appointments with conflict checks  
6. **Commerce**: Stripe Connect (charge client, fee, payout provider)  
7. **Trust**: ratings, reports, audit trail (extend existing verification)  
8. **Ops**: observability, idempotent webhooks, reconciliation jobs  

---

## 2. Concern separation (how the codebase should stay organized)

Keep the boundaries you already have; extend them rather than splitting into microservices early.

```
┌─────────────────────────────────────────────────────────────┐
│  Presentation (Next.js)                                      │
│  - Pages, forms, Realtime subscriptions                      │
│  - Server Actions / route handlers (thin; no business rules) │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Application API (FastAPI) — privileged / cross-user ops     │
│  - Matching, commerce webhooks, admin, workflow callbacks    │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Domain (pure Python)                                        │
│  - enums, models, errors, state-machine rules                │
│  - no Supabase/Stripe imports                                │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Services (use cases)                                        │
│  - MatchService, JobService, CommerceService, etc.           │
│  - depend on Protocols only                                  │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Infrastructure                                              │
│  - SupabaseGateway, StripeGateway, Mailer, Signer, Workflow  │
└───────────────────────────┬─────────────────────────────────┘
                            │
┌───────────────────────────▼─────────────────────────────────┐
│  Data (Supabase Postgres + RLS + Storage)                    │
│  - source of truth; triggers for rate limits / audit hooks   │
└─────────────────────────────────────────────────────────────┘
```

**Rules**

- UI never encodes transition rules (e.g. “only provider can accept offer”) — enforce in RLS + service layer.  
- Money paths live only in `CommerceService` + Stripe infra; never in Next.js client bundles.  
- New tables get migrations under `supabase/migrations/`; gateway methods stay behind `SupabaseGatewayProtocol` for testability (`FakeGateway` pattern in `backend/tests/_fakes.py`).

---

## 3. Architecture & technology decisions

Each subsection: **Alternatives → Chosen → Rationale**. Final choices were validated against current repo constraints (solo/small team, Vercel + Supabase, existing CI).

### 3.1 Overall topology

| Option | Pros | Cons |
|--------|------|------|
| **A. Modular monolith** (Postgres + FastAPI + Next) | Matches current repo; one deploy surface; strong typing in Python | Single codebase scale ceiling; all teams share release cadence |
| **B. Microservices** (Nest/Kafka/K8s per TaskRabbit direction) | Independent scale and team ownership | High ops burden; premature for current traffic |
| **C. Supabase-only** (Edge Functions + DB, minimal FastAPI) | Fewer moving parts | Weak fit for Stripe reconciliation, complex state machines, admin HTML queue |

**Chosen: A (extend current modular monolith).**  
**Not B:** No evidence of traffic or team size requiring Kafka/K8s.  
**Not C:** You already rely on FastAPI for admin, signed URLs, and webhook verification; commerce and matching belong there.

---

### 3.2 Primary database & auth

| Option | Pros | Cons |
|--------|------|------|
| **A. Supabase Postgres + Auth + RLS** (current) | Already integrated; Realtime; Storage for verification video | Vendor coupling; complex RLS debugging |
| **B. Self-hosted Postgres + Auth0/Clerk** | More control | Rebuild auth, storage policies, webhooks |
| **C. Firebase** | Fast mobile | Poor fit for relational job/money model; migration cost |

**Chosen: A.**  
**Not B/C:** Sunk cost and RLS/security model already correct for women-only community.

---

### 3.3 Async workflows & notifications

| Option | Pros | Cons |
|--------|------|------|
| **A. Inngest** (or Trigger.dev) | Retries, schedules, observability; callable from Supabase webhook → Next/FastAPI | Extra vendor; local dev needs dev server |
| **B. Supabase Edge Functions only** | Close to DB | Deno runtime split; harder Stripe SDK story; less visibility |
| **C. Cron + Postgres only** (`pg_cron`) | No new vendor | Weak retries; painful orchestration for multi-step flows |

**Chosen: A — Inngest** (Trigger.dev is an equivalent swap if pricing/preferences differ; same layer).  
**Not B:** Duplicates runtime already covered well by FastAPI.  
**Not C:** Insufficient for “on job published → rank → insert offers → email 5 providers” with retries.

*Re-check:* Supabase Database Webhooks stay the **trigger**; Inngest is the **orchestrator**. Do not replace webhooks—chain them.

---

### 3.4 Search & matching (discovery)

| Option | Pros | Cons |
|--------|------|------|
| **A. Postgres filters** (city, skills, status) + Python ranking in `MatchService` | Zero new infra; fits Layer 2 | Slow at large provider counts |
| **B. Meilisearch / Typesense** | Fast faceted search; simple ops vs Elasticsearch | Sync pipeline; another service |
| **C. Elasticsearch** | TaskRabbit-proven | Heavy to operate; overkill early |

**Chosen: A for Layers 2–4; defer B to Layer 7** when `list_verified_providers()` + open jobs exceed comfortable latency (rule of thumb: >5k providers or p95 admin/match query >300ms).  
**Not C:** Operational cost unjustified.  
**Not B now:** City + skills + verified flag is enough for MVP marketplace in one metro.

---

### 3.5 Geo / service area

| Option | Pros | Cons |
|--------|------|------|
| **A. Text `city` column** (current: `0011_request_city_provider_city.sql`) | Done; simple | No radius; ambiguous metros |
| **B. PostGIS** (`geography`, radius queries) | Accurate matching | Migration + client geocoding |
| **C. External geocoder only** (Mapbox) without PostGIS | Good UX | Still need stored coordinates for queries |

**Chosen: A through Layer 4; introduce B in Layer 4 or 7** when multiple cities overlap or “within 10 miles” is a product requirement.  
**Not B immediately:** Current product copy is city-level; PostGIS adds complexity before demand proof.

---

### 3.6 Messaging

| Option | Pros | Cons |
|--------|------|------|
| **A. `messages` table + Supabase Realtime + RLS** | Same stack; job-scoped threads | No rich moderation UI; mobile push separate |
| **B. Stream / Sendbird** | Production chat features | Cost; data outside Postgres |
| **C. Email-only** | Simple | Poor UX vs TaskRabbit |

**Chosen: A.**  
**Not B:** Trust/community MVP benefits from data in your DB for admin review.  
**Not C:** Insufficient for booking coordination.

---

### 3.7 Payments

| Option | Pros | Cons |
|--------|------|------|
| **A. Stripe Connect** (Express accounts) | Marketplace splits, compliance, payouts | Onboarding friction for providers |
| **B. Off-platform payments** (MVP honor system) | Fastest to ship | No platform fee enforcement; trust risk |
| **C. PayPal Marketplace** | Alternative marketplace | Less common in gig stack; second integration |

**Chosen: A in Layer 5** (do not defer forever—marketplace credibility depends on it).  
**Not B for “desired state”:** Acceptable only as a **2-week smoke test** behind a feature flag, not as end state.  
**Not C:** Team already documents Stripe in README direction; smaller SDK community for your stack.

---

### 3.8 Workflow trigger path (keep vs replace)

| Option | Pros | Cons |
|--------|------|------|
| **A. Keep Supabase webhooks → FastAPI** | Working (`supabase/webhooks/README.md`) | Must stay idempotent |
| **B. Replace with Inngest-only DB listeners** | Single bus | Loses simple Supabase-native setup |

**Chosen: A as ingress; Inngest invoked from FastAPI or Next relay for multi-step work.**  
**Not B:** Unnecessary churn.

---

### 3.9 Mobile

| Option | Pros | Cons |
|--------|------|------|
| **A. Responsive web + PWA** | Reuse Next.js | No App Store presence |
| **B. Expo + Supabase JS** | Shared auth; native push | Second delivery surface |
| **C. Native Swift/Kotlin** | Best UX | 2× maintenance |

**Chosen: A through Layer 6; consider B in Layer 7** if push notifications and camera verification drive mobile retention.  
**Not C:** Resource-intensive without PMF.

---

### 3.10 E2E test infrastructure

| Option | Pros | Cons |
|--------|------|------|
| **A. Extend `supabase-stub.mjs` + webhook recorder** (current Playwright setup) | Fast CI; no secrets; already used in `auth.spec.ts`, `outbound-webhooks.spec.ts` | Stub must evolve with each new table/route |
| **B. Supabase local (`supabase start`) in CI** | Real RLS/Postgres | Slower; flaky in GitHub Actions; port conflicts (note in `playwright.config.ts`) |
| **C. Testcontainers Postgres** | Real SQL | No Supabase Auth/Storage without heavy setup |

**Chosen: A for default CI; optional B for nightly or pre-release** when RLS policies become too complex to stub.  
**Not B as default:** Playwright already avoids 54321 for this reason.  
**Re-check:** When Layer 5 (Stripe) lands, use **Stripe CLI fixtures + mocked Connect** in E2E, not live charges.

---

## 4. Layered roadmap (ship one layer at a time)

Layers are ordered by **dependency**. Each layer has: scope, schema/API touchpoints, testing expectations, and exit criteria.

```mermaid
flowchart LR
  L0[Layer 0 Baseline]
  L1[Layer 1 Job domain]
  L2[Layer 2 Offers and matching]
  L3[Layer 3 Messaging]
  L4[Layer 4 Scheduling]
  L5[Layer 5 Commerce]
  L6[Layer 6 Trust]
  L7[Layer 7 Scale]
  L0 --> L1 --> L2
  L2 --> L3
  L2 --> L4
  L4 --> L5
  L3 --> L5
  L5 --> L6
  L6 --> L7
```

---

### Layer 0 — Baseline (document only; no net-new product code) ✅

Shipped on `platform-evolution-update`: frontend CI job, E2E fixture README, Node 22+ requirement, README testing section.

**Goal:** Freeze contracts tests rely on.

**Exit criteria**

- CI green: `ruff`, `mypy`, `pytest --cov-fail-under=85` (backend); frontend `pnpm test` + `pnpm test:e2e` documented locally.
- README reflects admin proxy and webhook env vars.

**Testing (maintain)**

| Type | Where | What |
|------|-------|------|
| Unit | `backend/tests/unit/**` | Services with `FakeGateway`; auth, webhooks |
| Integration | `backend/tests/integration/routers/**` | FastAPI routes with test client |
| Unit | `frontend/tests/unit/**` | Vitest + Testing Library |
| E2E | `frontend/tests/e2e/**` | Playwright + stub + webhook recorder |

**CI gap to close (small task):** Add a `frontend` job to `.github/workflows/ci.yml` running `pnpm test` and `pnpm test:e2e` (same as local).

---

### Layer 1 — Job domain & lifecycle (data + domain only) ✅

Shipped on `platform-evolution-update`: migration `0012_job_lifecycle.sql`, `JobStatus` / `can_transition`, `JobService`, `job_events`, admin match via transitions, dashboard status labels.

**Goal:** Replace implicit “request + match” with an explicit **job state machine** without changing UX much yet.

**Deliverables**

1. **Migration** (evolve, don’t big-bang rename in prod):
   - Add `service_categories` (seed data).
   - Add `jobs` view or rename path: extend `requests` with `category_id`, `pricing_type` (`hourly` \| `fixed`), `scheduled_starts_at`, `scheduled_ends_at` (nullable).
   - Add `job_events` (append-only): `job_id`, `from_status`, `to_status`, `actor_id`, `payload jsonb`.
   - Expand status enum: `draft`, `published`, `matched`, `scheduled`, `in_progress`, `completed`, `cancelled` (map old `pending` → `published`).
2. **Domain**: `JobStatus` enum, `JobTransition` rules in `girlsgirl/domain/` (pure functions: `can_transition(from, to, role)`).
3. **Service**: `JobService` — `publish`, `cancel`, `complete` (admin or participant); audit via `job_events` + existing `admin_audit` for admin actions.
4. **Gateway**: extend `SupabaseGatewayProtocol` + `FakeGateway`.
5. **Frontend**: dashboard shows status timeline; no new matching UX.

**Alternatives considered for migration strategy**

| Option | Decision |
|--------|----------|
| New `jobs` table + copy | Rejected: duplicate data during MVP |
| Extend `requests` in place | **Chosen**: fewer joins; matches README mental model |

**Exit criteria**

- All status changes go through `JobService` (including admin match still sets `matched`).
- RLS updated: clients see own jobs; providers see jobs they’re matched to (prepare for Layer 2).

**Unit tests**

- `backend/tests/unit/domain/test_job_transitions.py` — table-driven allowed/denied transitions.
- `backend/tests/unit/services/test_job.py` — `FakeGateway`; assert `job_events` rows and illegal transition raises domain error.
- Extend `test_matching.py` only if match flow writes new statuses.

**Integration tests**

- `test_admin.py`: match still works; response includes new status field.
- Optional: SQL policy tests via **pgTAP** or one integration test against local Supabase (nightly only).

**E2E tests**

- Extend `supabase-stub.mjs` with `requests.status` transitions.
- `dashboard-job-status.spec.ts`: submit request → stub shows `published` (or mapped label) on dashboard.

---

### Layer 2 — Offers & matching (automated + admin override)

**Goal:** Providers can receive and accept offers; admin queue remains fallback.

**Deliverables**

1. **Schema**: `job_offers` (`job_id`, `provider_id`, `status`, `expires_at`, unique active offer per pair).
2. **Service**: `MatchingService` (evolve `MatchService`):
   - `find_candidates(job)` — verified, `is_provider`, city match, skills overlap (text).
   - `create_offers(job, limit=N)` — idempotent; admin can still `force_match`.
   - `accept_offer` / `decline_offer` — transactional; sets job `matched`, creates `matches` row (keep table for compatibility).
3. **Workflow**: Supabase insert on `requests`/`jobs` when `published` → webhook → FastAPI → Inngest function `job.notify_candidates`.
4. **Frontend**: provider inbox (“Available jobs” / “Invitations”); client sees offer status.
5. **Notifications**: email template for new offer (extend `notifications` service).

**Alternatives for match mode**

| Option | Decision |
|--------|----------|
| Instant auto-assign | Rejected for trust-first community |
| Broadcast + first accept | **Chosen** for v1 automation |
| Admin-only | Kept as override |

**Exit criteria**

- Happy path: publish job → N offers → provider accepts → `matched` without admin click.
- Admin `/admin/queue` can still force match and audit.

**Unit tests**

- `test_matching.py`: candidate ranking order; offer expiry; accept declines others; `NotFound` / conflict cases.
- Mock Inngest client in unit tests (inject `WorkflowClientProtocol`).

**Integration tests**

- `POST /webhooks/request` triggers candidate pipeline (mock Inngest).
- New `test_offers.py` routes if exposed via FastAPI for accept/decline.

**E2E tests**

- Stub: `job_offers` endpoints + provider session fixture.
- `matching-flow.spec.ts`: client creates request → login as provider → accept → client sees matched (assert stub state or UI badge).

---

### Layer 3 — Messaging (engagement)

**Goal:** Job-scoped chat between client and assigned provider.

**Deliverables**

1. **Schema**: `messages` (`job_id`, `sender_id`, `body`, `created_at`); RLS: only client + assigned provider (+ admin read).
2. **Realtime**: Supabase channel per `job_id` on dashboard job detail page.
3. **Service**: `MessageService` — optional profanity/rate limit; no business logic in components.
4. **Notifications**: Inngest debounced “new message” email if recipient offline (respect opt-out table later).

**Exit criteria**

- Messages persist and appear in realtime for both parties; admin cannot post as user without audit.

**Unit tests**

- `test_message.py`: gateway insert; RLS helpers tested via policy documentation + stub behavior.
- Frontend: `message-thread.test.tsx` — render list, send calls Supabase mock.

**E2E tests**

- Stub REST for `messages` + Realtime optional (poll UI in E2E if Realtime flaky in CI).
- `job-chat.spec.ts`: two browser contexts (client + provider) or sequential logins with shared job id in stub state.

---

### Layer 4 — Scheduling & availability

**Goal:** Appointments and provider calendars.

**Deliverables**

1. **Schema**: `provider_availability_rules`, `provider_availability_exceptions`, `appointments` (`job_id`, `starts_at`, `ends_at`, `timezone`).
2. **Service**: `SchedulingService` — conflict detection; on create/update appointment → job `scheduled`; denormalize busy blocks (trigger or Inngest).
3. **Frontend**: provider sets weekly hours; client picks slot from free windows (`react-day-picker` already in deps).
4. **Optional**: PostGIS if product requires radius (see §3.5).

**Exit criteria**

- Double-booking rejected; job moves to `scheduled` with visible appointment.

**Unit tests**

- `test_scheduling.py`: overlap cases, timezone boundaries (use `freezegun` already in dev deps).

**E2E tests**

- `scheduling.spec.ts`: provider sets availability → client books slot → both dashboards show time.

---

### Layer 5 — Commerce (Stripe Connect)

**Goal:** Charge on completion (or booking—pick one policy and document); platform fee; provider payout.

**Deliverables**

1. **Schema**: `stripe_accounts` (provider `stripe_account_id`), `payments` (`job_id`, `stripe_payment_intent_id`, `amount_cents`, `platform_fee_cents`, `status`), `payouts`; `stripe_webhook_events` (idempotency).
2. **Infra**: `StripeGateway` protocol; implement with official SDK in FastAPI only.
3. **Service**: `CommerceService` — `create_payment_intent`, `handle_webhook`, `record_payout`; strict idempotency keys.
4. **Frontend**: provider Connect onboarding link; client payment method collection (Stripe Elements via server-created intent).
5. **Job transition**: `completed` → payment capture → `paid` (or substates `payment_pending`, `paid`).

**Alternatives for charge timing**

| Option | Decision |
|--------|----------|
| Charge at booking | Rejected initially: disputes before work |
| Charge at completion | **Chosen** (aligns with TaskRabbit post-task flow) |

**Exit criteria**

- Test mode E2E: complete job → webhook → `payments.status = succeeded`; provider dashboard shows payout pending.

**Unit tests**

- `test_commerce.py`: webhook replay ignored twice; amount/fee math; invalid state transition blocked.
- Use **Stripe test fixtures** (JSON event payloads on disk); no network in unit tests.

**Integration tests**

- `test_stripe_webhook.py`: POST signed webhook with `WEBHOOK_SECRET` pattern (parallel to existing `test_webhook.py`).

**E2E tests**

- Mock Stripe.js in browser; stub FastAPI payment endpoints.
- Do **not** hit live Stripe in CI.

---

### Layer 6 — Trust extensions

**Goal:** Reviews, reports, strengthened moderation.

**Deliverables**

1. **Schema**: `reviews` ( bilateral optional), `reports` (`reporter_id`, `target_id`, `job_id`, `reason`).
2. **Service**: `TrustService` — only after `paid` or `completed`; aggregate rating on `profiles`.
3. **Admin**: queue filters for open reports; link to job chat + verification video.

**Exit criteria**

- One review per job per side; report triggers admin email (existing webhook pattern).

**Unit tests**

- `test_trust.py`: duplicate review rejected; average rating computation.

**E2E tests**

- `reviews.spec.ts`: complete job (stub `paid`) → submit review → profile shows rating.

---

### Layer 7 — Scale & polish (optional)

**Goal:** Only when Layers 1–6 stress the monolith.

**Deliverables**

- Meilisearch sync worker (if §3.4 threshold hit).
- PostGIS + geocoding API.
- Expo app sharing Supabase auth.
- Sentry + OpenTelemetry on FastAPI; read replica via Supabase pooler.
- Nightly Playwright against `supabase start` for RLS regression.

**Exit criteria**

- Documented SLOs; search p95 < 100ms at target provider count.

---

## 5. Testing strategy by layer (summary matrix)

| Layer | Backend unit | Backend integration | Frontend unit | E2E (Playwright) |
|-------|----------------|----------------------|---------------|------------------|
| 0 | Existing 85% cov | Routers health/webhooks/admin | Vitest components | auth, sign-up, webhooks |
| 1 | `test_job_transitions`, `test_job` | admin match + status | dashboard status UI | request → status display |
| 2 | matching/offers/workflow mock | webhook → offer pipeline | provider inbox | client + provider accept |
| 3 | `test_message` | — | message thread | two-party chat (stub) |
| 4 | `test_scheduling` | — | calendar picker | book appointment |
| 5 | `test_commerce` + Stripe fixtures | stripe webhook route | payment UI mock | complete → paid stub |
| 6 | `test_trust` | — | review form | review after complete |
| 7 | indexer sync unit | optional Supabase local nightly | — | smoke on staging |

### Testing principles (all layers)

1. **Domain rules**: pure Python tests, no I/O.  
2. **Services**: `FakeGateway` / `FakeMailer` / fake Stripe; assert calls and audit payloads (pattern in `test_matching.py`).  
3. **Routers**: `httpx`/`TestClient` with dependency overrides (`backend/tests/integration/routers/conftest.py`).  
4. **Frontend**: Vitest for hooks and components; mock Supabase client (`frontend/tests/unit/helpers/supabase.ts`).  
5. **E2E**: prefer **stub** over live Supabase in PR CI; extend stub routes in the same PR as features.  
6. **Contract tests**: keep `analytics-events.ts` and `analytics_events.py` in sync (already a project convention).

### FakeGateway evolution checklist

When a layer ships, update `backend/tests/_fakes.py`:

- [ ] New gateway methods with in-memory stores  
- [ ] Call lists for assertions (`set_request_status_calls` style)  
- [ ] Default fixtures for open jobs, providers, offers  

### Playwright stub evolution checklist

When a layer ships, update `frontend/tests/e2e/fixtures/supabase-stub.mjs`:

- [ ] REST paths for new tables  
- [ ] Session roles: `client`, `provider`, `admin`  
- [ ] Seed state helpers for multi-step flows  

---

## 6. Suggested file/module map (per layer)

| Layer | Migrations | Backend | Frontend |
|-------|------------|---------|----------|
| 1 | `0012_job_lifecycle.sql` | `domain/job.py`, `services/job.py` | dashboard job detail + status |
| 2 | `0013_job_offers.sql` | `services/matching.py` (expand), Inngest handler | `/dashboard/offers`, provider inbox |
| 3 | `0014_messages.sql` | `services/messages.py` (thin) | job chat component |
| 4 | `0015_availability.sql`, `0016_appointments.sql` | `services/scheduling.py` | availability editor, booking UI |
| 5 | `0017_payments.sql` | `services/commerce.py`, `infra/stripe_gateway.py` | Connect onboarding, pay flow |
| 6 | `0018_reviews_reports.sql` | `services/trust.py` | review + report modals |
| 7 | — | `workers/search_sync.py` | — |

---

## 7. Risk register

| Risk | Mitigation |
|------|------------|
| RLS bugs on new tables | Policy review checklist per migration; optional nightly local Supabase E2E |
| Stripe webhook duplication | `stripe_webhook_events` unique on `event_id`; CommerceService idempotent |
| Stub drift from prod | Stub updated in same PR as API; document stub contract in `tests/e2e/fixtures/README.md` (create when Layer 2 starts) |
| Email confirmation blocks verification | Already documented in README; keep E2E stub bypassing confirm for sign-up video |
| Scope creep (TaskRabbit parity) | Layers 1–4 deliver core marketplace; 5–6 monetize and trust; 7 only on metrics |

---

## 8. Decision log (final, after re-check)

| Topic | Final choice | Would reconsider if |
|-------|--------------|---------------------|
| Topology | Modular monolith | >10 engineers on backend or p99 latency SLA unmet |
| Workflows | Inngest + existing webhooks | Inngest cost/limits; then Trigger.dev |
| Search | Postgres first | Provider count or slow admin queue |
| Geo | City text first | Product requires radius matching |
| Messaging | Supabase Realtime | Moderation/attachments need vendor |
| Payments | Stripe Connect at Layer 5 | Regulatory block; then legal review before off-platform |
| E2E | Stub-first CI | RLS regressions escape stub; add nightly local Supabase |
| Mobile | Web/PWA first | Retention data shows mobile-only users |

---

## 9. Immediate next steps (Layer 1 kickoff)

1. Write migration `0012_*` extending `requests` status enum + `job_events`.  
2. Add `JobStatus`, transition matrix, `JobService` + tests.  
3. Wire admin match to emit `job_events`.  
4. Update dashboard copy for new statuses.  
5. Extend stub + one E2E path.  
6. Add frontend job to GitHub Actions CI.

This plan intentionally **does not** require rewriting the stack TaskRabbit used (Rails → Kafka → Nest). It evolves **Girl's Girl** where it is strongest: Supabase as source of truth, FastAPI for privileged domain logic, Next.js for UX, and disciplined tests at each layer.
