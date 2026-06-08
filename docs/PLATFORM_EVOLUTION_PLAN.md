# Platform evolution plan: MVP → marketplace (TaskRabbit-style)

## Progress tracker

| # | Layer | Status | Notes |
|---|-------|--------|-------|
| 0 | Baseline (CI, docs, Node 22) | ✅ Done | |
| 1 | Job domain & lifecycle (state machine, job_events, admin transitions) | ✅ Done | |
| 1.5 | Legal & compliance (terms, privacy, cookies, accessibility, cookie banner, T&C checkbox) | ✅ Done | |
| 2a | Provider dashboard, client visibility, job action buttons, wizard steps 1–5, match email | ✅ Done | |
| 2a+ | 15 trades categories, emoji removal, bug fixes, browsing space (/browse) | ✅ Done | Merged from `feature/browsing-space` |
| 2a++ | data validation on entry ie zip is numbers only and only x symbols, neighborhoods dropdown, etc | TODO | ASAP |
| 2b | Automated offers, Inngest pipeline, ProfessionalMatchesStep (wizard step 6) | ⏳ Pending | Start when admin matching is the bottleneck (20+ active users) |
| 2c | SEO optimisation | 🔄 In progress | Branch: `feature/seo-updates` |
| 2c.1 | `robots.ts` — block auth/admin/dashboard, allow public pages | 🔄 In progress | |
| 2c.2 | `sitemap.ts` — enumerate all public pages including blog | 🔄 In progress | |
| 2c.3 | Homepage metadata: title, description, OpenGraph, Twitter card | 🔄 In progress | |
| 2c.4 | Noindex on auth/private pages (dashboard, browse, login, sign-up, etc.) | 🔄 In progress | |
| 2c.5 | Full metadata + OG on policy pages (terms, privacy, cookies, accessibility) | 🔄 In progress | |
| 2c.6 | JSON-LD structured data on homepage (Organization + Service schema) | 🔄 In progress | |
| 2c.7 | Re-enable Next.js image optimization (remove `unoptimized: true`) | 🔄 In progress | |
| 2c.8 | Blog section (`/blog`) — MDX-based articles, individual post pages, sitemap entries | 🔄 In progress | |
| 2d | administrator page fixes: should be able to assign jobs, validate users, and add texts to website| TODO | ASAP |
| 3 | In-app messaging, MessageThread, wizard step 7 | TODO | Before launch, to prevent people from going off the platform |
| 4 | Scheduling & availability (appointments, conflict detection) | ⏳ Pending | Start when providers have 3+ concurrent jobs |
| 5 | Commerce — Stripe Connect, payment capture, payouts | ⏳ Pending | Once the legal side is cleared for the company to accept payments|
| 6 | Trust — reviews, reports, moderation queue | ⏳ Pending | After Stripe ships |
| 7 | Scale & polish — Meilisearch, PostGIS, Expo, observability | ⏳ Pending | Only if metrics demand it |

---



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

## 1.5 MVP scope: what 10–20 users actually need right now

> **North star for a closed pilot:** user posts request → admin matches → provider sees the job → work happens → job marked complete. That loop already almost closes. Close it before building anything else.

### What is already working (Layers 0–1, shipped)

- Sign-up, video verification, admin approve/reject
- Request submission (title, description, budget, city, category, pricing type)
- Admin queue: pending verifications, open requests, verified providers, analytics funnel
- Admin manual matching → `matched` status
- Job lifecycle state machine (`published → matched → in_progress → completed`)
- Email notifications on key events (feedback, request, match)
- Audit trail (`job_events`)
- RLS updated so providers can read jobs they're matched to (migration `0012`)

### The one gap to close before inviting users

Providers cannot yet see their matched jobs on the dashboard, and clients cannot see who was matched to their request. The schema, RLS, and service layer are ready — the dashboard just needs to surface it. This is a **pure frontend task, 2–3 days**.

A second gap: the current request submission is a single flat form (title, description, city, budget). A guided multi-step **Job Request Flow** (wizard) replaces this, improving completion rates and collecting richer data (job category, photos) without requiring new schema beyond `category_id` and `photos` (both exist or are additive). Steps 1–5 of the wizard ship in Layer 2a alongside provider/client visibility; step 6 (professional matches screen) ships in Layer 2b; step 7 (in-app chat) ships in Layer 3.

### What is NOT needed for 10–20 users

| Feature | Why it can wait |
|---------|----------------|
| Automated / Inngest offer pipeline | Admin matches manually in seconds at this scale |
| In-app messaging | Email is sufficient; providers and clients can coordinate directly |
| Scheduling / availability calendar | Coordinate via email/phone outside the app |
| Stripe Connect | Off-platform payment (Venmo, bank transfer) is acceptable for a trust-first pilot; collect payment details in the request description if needed |
| Reviews / dispute resolution | Manual admin moderation is faster and more personal at this scale |
| Layers 3–7 | Build them only when you have a bottleneck or validated demand |

### Revised sequencing for MVP

| Priority | What | Effort | Trigger to move on |
|----------|------|--------|--------------------|
| **This week** | Legal pages (`/terms`, `/privacy`, `/cookies`) + cookie consent banner | 1 day | Required before any public invite |
| **This week** | Provider dashboard: list matched jobs, show client name + details | 2–3 days | Providers can self-serve without emailing admin |
| **This week** | Client dashboard: show matched provider name/skills | 1 day | Clients know who's coming |
| **This week** | Job actions on dashboard: provider marks `in_progress`, client marks `complete` | 1 day | Admin no longer needs to manually close jobs |
| **This week** | `JobRequestFlow` wizard (steps 1–5) replacing Submit Request tab | 2–3 days | Richer request data; better UX completion rate |
| **After first 5 jobs completed** | Verify match email fires to provider (existing webhook) | 1 hour | Check Resend/Gmail logs |
| **After 20+ active users** | Layer 2b — automated offers, professional matches screen (step 6) | 1 week | Admin matching becomes the bottleneck |
| **After PMF signal** | Layers 3–5 (messaging / step 7, scheduling, Stripe) | months | Don't build on unvalidated demand |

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

**Chosen: B for pilot (<50 users), A for growth (50+ users).**  
Off-platform payment (Venmo, bank transfer, cash) is acceptable — and preferable — for a closed 10–20 user pilot. Marketplace credibility at that scale comes from trust and outcomes, not payment rails. Collect payment preferences in the request description or via email.  
**Switch to A when:** you have 50+ users, providers are strangers to clients (not warm referrals), or you want to enforce a platform fee. Stripe Connect onboarding adds 1–2 days of provider friction that is not worth it before PMF.  
**Not C:** Smaller SDK community for this stack; Stripe is the right choice when the time comes.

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
  L15[Layer 1.5 Legal]
  L2a[Layer 2a Visibility + Wizard steps 1-5]
  L2b[Layer 2b Offers + Matches step 6]
  L3[Layer 3 Messaging step 7]
  L4[Layer 4 Scheduling]
  L5[Layer 5 Commerce]
  L6[Layer 6 Trust]
  L7[Layer 7 Scale]
  L0 --> L1
  L1 --> L15
  L15 --> L2a
  L2a --> L2b
  L2b --> L3
  L2b --> L4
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

### Layer 1.5 — Legal & Compliance (ship before first pilot invite)

> **Trigger to start:** immediately, in parallel with Layer 2a. These pages are a legal prerequisite for inviting any external users — even a closed 10-person pilot.

**Goal:** Satisfy minimum legal obligations for a US-based two-sided marketplace serving a women-only community: consent to terms, data privacy disclosures, cookie transparency, and accessibility baseline.

**Deliverables**

1. **Legal pages** (static Next.js pages, no auth required):
   - `/terms` — Terms & Conditions: user eligibility, acceptable use, provider obligations, dispute resolution, limitation of liability, governing law.
   - `/privacy` — Privacy Policy: what data is collected (profile, video, requests, analytics events), how it is stored (Supabase, Vercel), retention periods, user rights (access, deletion, portability), contact for requests.
   - `/cookies` — Cookie Policy: list of first-party cookies (Supabase auth token, analytics) and any third-party scripts; legal basis under GDPR / CCPA opt-out mechanism.

2. **Cookie consent banner** — lightweight, SSR-safe; fires before any analytics write; stores consent in a first-party cookie (`gg_cookie_consent`). Blocks `lib/analytics.ts` event writes until consent is given. No third-party CMP library required at this scale — a custom shadcn `Alert`-based banner is sufficient.

3. **Sign-up flow amendment** — add T&C + Privacy Policy checkbox to the Step 1 account creation form in `/app/auth/sign-up/page.tsx`. Persist acceptance timestamp to `profiles.terms_accepted_at` (additive migration only; nullable; no breaking change).

4. **Migration `0013_terms_accepted.sql`**: add `terms_accepted_at timestamptz` to `profiles`. RLS: user can update own row only.

5. **Footer links** — add `/terms`, `/privacy`, `/cookies` to the root layout footer (`/app/layout.tsx` or `navbar.tsx`).

6. **Accessibility baseline** (WCAG 2.1 AA, required where legally enforceable):
   - Audit existing forms and navigation for keyboard reachability and `aria-label` coverage.
   - Add `lang="en"` to `<html>` in root layout if missing.
   - Ensure color contrast meets AA ratios (use existing Tailwind tokens — do not introduce a new design system).
   - Add `aria-live` regions for inline error messages in forms.
   - Publish an `/accessibility` page with a short conformance statement.

**What NOT to include at this scale:**
- GDPR Data Protection Officer appointment (required only at >250 employees or high-risk processing)
- Full SOC 2 / ISO 27001 certification
- COPPA compliance (platform is 18+; state this in T&C)

**Exit criteria**

- All three legal pages publicly accessible without login.
- Sign-up form requires T&C checkbox before account creation.
- Cookie banner fires on first visit; analytics events not written until accepted.
- `terms_accepted_at` column present in `profiles`.

**Tests**

- Unit: `legal-pages.test.tsx` — T&C checkbox is required; submit blocked without it.
- E2E: `cookie-consent.spec.ts` — first visit shows banner; analytics events absent before acceptance; banner dismissed on accept; not shown on return visit.

---

### Layer 2a — Provider & client visibility + Job Request Flow (MVP, ship now)

> **Trigger to start:** immediately — this is the only remaining gap before inviting pilot users.

**Goal:** Providers see their matched jobs; clients see their matched provider; clients submit requests via a guided multi-step wizard. No new schema beyond `photos` storage paths (additive). No Inngest. No automation.

#### Part A — Provider & client visibility

**Deliverables**

1. **Frontend — provider dashboard section:** query `matches` joined with `requests` where `provider_id = current_user`; show job title, client first name, status, budget, description, city.
2. **Frontend — job action buttons:** provider can set `in_progress` (POST to job transition endpoint or direct Supabase update); client can set `completed`. State machine in `JobService` enforces rules — no backend changes needed.
3. **Frontend — client dashboard enhancement:** show matched provider name + skills snippet on the request card when status is `matched` or later.
4. **Email check:** confirm the existing match webhook fires an email to the provider when admin clicks “Match” in the queue. If not wired, add the email template call in `webhooks.py` (`/webhooks/match`).

**No new migrations for Part A.** No new backend services. No Inngest.

**Alternatives for match mode**

| Option | Decision |
|--------|----------|
| Instant auto-assign | Rejected for trust-first community |
| Broadcast + first accept | Deferred to Layer 2b (20+ users) |
| Admin-only (current) | **Keep for pilot** — fast, personal, auditability is a feature |

#### Part B — `JobRequestFlow` wizard (steps 1–5)

Replaces the current flat Submit Request tab in `dashboard-content.tsx`. Steps 6 (professional matches) and 7 (in-app chat) ship in Layers 2b and 3 respectively.

**Architecture constraints (non-negotiable)**

| Constraint | Rationale |
|-----------|-----------|
| `JobRequest` immutable type — each step produces a new version via reducer, never mutates in place | Prevents partial-state bugs when navigating back |
| Step components have single responsibility and no navigation logic | Navigation lives exclusively in `JobRequestFlowController` |
| All step-to-step navigation (next, back, skip) managed by controller | Individual steps cannot skip or re-order themselves |
| Price range data from `lib/job-pricing.ts` config — not hardcoded in step component | Config can be updated without touching UI code |
| Professional matching logic in dedicated service layer (prep for Layer 2b) | Components never filter or rank providers |
| No new global state library — `useReducer` is sufficient | Project uses no global store; don't introduce one |
| TypeScript strict; no `any` types | Project is already strict; maintain invariant |

**`JobRequest` type** (`frontend/lib/job-request.ts`):

```typescript
interface JobLocation { city: string; zipCode?: string }

interface JobRequest {
  readonly location: JobLocation | null
  readonly jobType: string | null          // ServiceCategory id
  readonly description: string
  readonly photos: readonly File[]
}

type JobRequestAction =
  | { type: 'SET_LOCATION'; payload: JobLocation }
  | { type: 'SET_JOB_TYPE'; payload: string }
  | { type: 'SET_DESCRIPTION'; payload: string }
  | { type: 'SET_PHOTOS'; payload: readonly File[] }
```

**Module layout** (`frontend/components/job-request-flow/`):

```
job-request-flow/
  JobRequestFlowController.tsx   ← parent: step routing, progress bar, back/next/skip
  steps/
    LocationStep.tsx             ← zip or city input; validates parseable location
    JobTypeStep.tsx              ← visual grid of category cards (from service_categories)
    PricePreviewStep.tsx         ← informational; reads from lib/job-pricing.ts
    DescriptionStep.tsx          ← textarea; min 20 chars before next enabled
    PhotoUploadStep.tsx          ← up to 5 images; thumbnails; skip button prominent
  index.ts                       ← re-exports JobRequestFlowController
```

**Supporting files**:

- `frontend/lib/job-request.ts` — `JobRequest` type + `jobRequestReducer`
- `frontend/lib/job-pricing.ts` — `getPriceRange(jobType): { min, max, avg }` (config object; no network call)
- `frontend/hooks/use-job-request-reducer.ts` — wraps `useReducer(jobRequestReducer, initialState)`

**UX requirements (all steps)**

- Progress indicator at top: “Step N of 5” (steps 6–7 added in later layers)
- Each step validates its own input; surfaces inline error via `aria-live=”polite”` region
- Back restores the previous step's values exactly (reducer state is never cleared on back)
- Fully keyboard-navigable; focus moves to first focusable element on step mount (`useEffect` + `ref`)
- ARIA: each step has a unique `aria-labelledby` pointing to its heading; inputs have `aria-describedby` for errors
- Mobile: each step full-screen (no card border, full `min-h-screen` with scroll)
- Desktop: centered card `max-w-[560px] mx-auto` inside dashboard area; no new modal/dialog component needed
- “Skip” button (Photo step only) is visually distinct from “Next” — positioned separately, not inline

**On submit (after step 5):** call existing Supabase `requests` insert; upload photos to `verifications` bucket under `requests/{request_id}/` path (up to 5); store paths as `jsonb` in `requests.photos` (additive column, migration `0013_request_photos.sql` — nullable array, no breaking change). Redirect to dashboard Overview tab with success toast.

**Migration** `0013_request_photos.sql`: add `photos jsonb default '[]'::jsonb` to `requests`. RLS: user can insert/update own row.

> Note: if migration `0013` conflicts with `0013_terms_accepted.sql` from Layer 1.5, number the terms migration `0013` and this one `0014` — order by dependency: terms first, then photos.

**Alternatives considered**

| Option | Decision |
|--------|----------|
| Keep flat form | Rejected: poor completion rate; insufficient data for matching |
| react-hook-form multi-step | Deferred: `useReducer` is sufficient and already matches project patterns |
| Server-side step persistence | Rejected: no backend need; wizard is transient until final submit |
| URL-based step routing (`/request/step/2`) | Rejected: changes routing structure; plan says do not change existing routing |

**Exit criteria**

- Client submits request through 5-step wizard; request appears in admin queue with category and photos.
- Back navigation restores all entered values.
- Progress indicator updates at each step.
- Skip on photo step works; request submits without photos.
- Provider logs in and sees all their matched jobs without emailing admin.
- Client sees matched provider name on their request.
- Provider can mark `in_progress`; client can mark `completed`; admin queue reflects current status.

**Unit tests**

- `job-request-reducer.test.ts` — all action types; immutability (each dispatch returns new object reference).
- `job-pricing.test.ts` — `getPriceRange` returns expected ranges for known and unknown job types.
- `LocationStep.test.tsx` — invalid input shows error; valid input enables Next.
- `DescriptionStep.test.tsx` — under 20 chars disables Next; exactly 20 chars enables it.
- `PhotoUploadStep.test.tsx` — thumbnails rendered; >5 files rejected with error; skip fires navigation callback.
- `JobRequestFlowController.test.tsx` — step increments on next; back restores; correct step shown per index.
- `provider-jobs.test.tsx` — renders matched job list from mocked Supabase query.
- `job-actions.test.tsx` — action buttons appear per role + status.

**E2E tests**

- Extend `supabase-stub.mjs` with `matches` join fixture, provider session, and `requests` insert with `photos`.
- `job-request-flow.spec.ts`: complete all 5 steps → request in dashboard with category; back navigation restores values; skip photo step.
- `provider-dashboard.spec.ts`: admin matches → provider sees job → marks in_progress → client sees updated status.

---

### Layer 2b — Automated offers + Professional Matches screen (deferred; start when admin matching is the bottleneck)

> **Trigger to start:** admin is spending >30 min/day on manual matching, OR you have 20+ active users posting simultaneously.

**Goal:** Providers can receive and accept offers without admin intervention; clients see matched professionals inline after submitting a request. Admin queue remains fallback.

**Deliverables**

1. **Schema**: `job_offers` (`job_id`, `provider_id`, `status`, `expires_at`, unique active offer per pair).
2. **Service**: `MatchingService` (evolve `MatchService`):
   - `find_candidates(job)` — verified, `is_provider`, city match, skills overlap (text).
   - `create_offers(job, limit=N)` — idempotent; admin can still `force_match`.
   - `accept_offer` / `decline_offer` — transactional; sets job `matched`, creates `matches` row.
3. **Workflow**: Supabase insert on `published` → webhook → FastAPI → Inngest function `job.notify_candidates`.
4. **Frontend — provider inbox** (“Invitations”): list of open offers with accept/decline.
5. **Frontend — `ProfessionalMatchesStep` (step 6 of `JobRequestFlow`)**: after request submitted, display filtered provider cards. Each card shows: name, average rating (from `reviews` aggregate, null-safe), distance label (city match for now; PostGIS in Layer 7), and a “Message” CTA. Cards fetched via `GET /api/candidates?job_id=` (new FastAPI route wrapping `find_candidates`). This step is appended to the flow controller in Layer 2b — the controller increments `totalSteps` from 5 to 6 when the feature flag is active (or simply always, once Layer 2b ships).
6. **Notifications**: email template for new offer.

**`ProfessionalMatchesStep` architecture note**: the component renders a list; all filtering/ranking is done server-side in `MatchingService.find_candidates()`. The component never filters the list itself. “Message” CTA is disabled (shows tooltip: “Messaging coming soon”) until Layer 3 ships and swaps it with a real handler.

**Exit criteria**

- Happy path: publish job → N offers auto-created → provider accepts → `matched` without admin click.
- Client sees professional cards after submission (step 6); “Message” CTA visible but annotated as coming soon.
- Admin `/admin/queue` can still force match and audit.

**Unit tests**

- `test_matching.py`: candidate ranking order; offer expiry; accept declines others; `NotFound` / conflict cases.
- `ProfessionalMatchesStep.test.tsx` — renders cards from mocked API response; empty state when no candidates.
- Mock Inngest client in unit tests (inject `WorkflowClientProtocol`).

**Integration tests**

- `POST /webhooks/request` triggers candidate pipeline (mock Inngest).
- `GET /api/candidates` returns ranked provider list.

**E2E tests**

- Stub: `job_offers` endpoints + provider session fixture + `/api/candidates` stub response.
- `matching-flow.spec.ts`: client creates request → step 6 shows provider cards → login as provider → accept → client sees matched.

---

### Layer 3 — Messaging (engagement)

> **Trigger to start:** you observe that coordination failures (miscommunication, no-shows, rescheduling chaos) are causing job cancellations. For 10–20 users email is sufficient — don't build this before the problem appears. Estimated trigger: 30–50 active jobs/month.

**Goal:** Job-scoped chat between client and assigned provider; reused as step 7 of `JobRequestFlow`.

**Deliverables**

1. **Schema**: `messages` (`job_id`, `sender_id`, `body`, `created_at`); RLS: only client + assigned provider (+ admin read).
2. **Realtime**: Supabase channel per `job_id` on dashboard job detail page.
3. **Service**: `MessageService` — optional profanity/rate limit; no business logic in components.
4. **`MessageThread` component** (`frontend/components/messaging/MessageThread.tsx`): self-contained; accepts `jobId` and `currentUserId`; subscribes to Supabase Realtime; renders message list and send input. No knowledge of `JobRequestFlow`.
5. **Step 7 — `InAppChatStep`** (`frontend/components/job-request-flow/steps/InAppChatStep.tsx`): renders `MessageThread` for the submitted job. Activated when the user taps “Message” on a professional card in step 6. The flow controller increments `totalSteps` to 7 when this step is entered. This step does **not** redirect off-platform.
6. **Notifications**: Inngest debounced “new message” email if recipient offline (respect opt-out table later).

**Architecture note:** `MessageThread` is a reusable component — it appears both in the `JobRequestFlow` (step 7) and standalone on the job detail page in the provider dashboard. The `InAppChatStep` is a thin wrapper that passes the current job context; it contains no chat logic of its own.

**Exit criteria**

- Messages persist and appear in realtime for both parties; admin cannot post as user without audit.
- Tapping “Message” on a professional card in step 6 of `JobRequestFlow` opens step 7 (chat) without navigating away.
- `MessageThread` renders correctly standalone on the job detail page.

**Unit tests**

- `test_message.py`: gateway insert; RLS helpers tested via policy documentation + stub behavior.
- Frontend: `message-thread.test.tsx` — render list, send calls Supabase mock.
- Frontend: `in-app-chat-step.test.tsx` — renders `MessageThread` with correct `jobId`.

**E2E tests**

- Stub REST for `messages` + Realtime optional (poll UI in E2E if Realtime flaky in CI).
- `job-chat.spec.ts`: two browser contexts (client + provider) or sequential logins with shared job id in stub state.
- `job-request-flow-chat.spec.ts`: complete steps 1–6 → tap “Message” → step 7 opens → send message → message visible.

---

### Layer 4 — Scheduling & availability

> **Trigger to start:** providers are double-booked more than once, OR clients frequently report uncertainty about appointment time. For 10–20 users, coordinate via email/phone — a calendar feature doesn't reduce friction until providers have enough volume that they need self-service scheduling. Estimated trigger: 5+ repeat providers each with 3+ concurrent jobs.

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

> **Trigger to start:** you have 50+ users, providers are strangers to clients, or you need to enforce a platform fee for revenue. Do not build before then — Stripe Connect onboarding is 1–2 days of provider friction that will kill conversion in a trust-first pilot. For now, collect payment method preference in the request form and coordinate off-platform.

**Goal:** Charge on completion; platform fee; provider payout.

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
| 1.5 | — | — | `legal-pages.test.tsx` | `cookie-consent.spec.ts` |
| 2a | — | — | reducer, step components, wizard controller, provider/job action | `job-request-flow.spec.ts`, `provider-dashboard.spec.ts` |
| 2b | matching/offers/workflow mock | webhook → offer pipeline + `/api/candidates` | provider inbox, `ProfessionalMatchesStep` | `matching-flow.spec.ts` |
| 3 | `test_message` | — | `message-thread`, `in-app-chat-step` | `job-chat.spec.ts`, `job-request-flow-chat.spec.ts` |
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
| 1.5 | `0013_terms_accepted.sql` | — | `app/terms/page.tsx`, `app/privacy/page.tsx`, `app/cookies/page.tsx`, `app/accessibility/page.tsx`, cookie consent banner, sign-up T&C checkbox |
| 2a | `0014_request_photos.sql` | — | `components/job-request-flow/` (controller + 5 step components), `lib/job-request.ts`, `lib/job-pricing.ts`, `hooks/use-job-request-reducer.ts`, provider dashboard section, job action buttons |
| 2b | `0015_job_offers.sql` | `services/matching.py` (expand), Inngest handler, `routers/candidates.py` | `/dashboard/offers`, provider inbox, `ProfessionalMatchesStep` (step 6) |
| 3 | `0016_messages.sql` | `services/messages.py` (thin) | `components/messaging/MessageThread.tsx`, `InAppChatStep` (step 7) |
| 4 | `0017_availability.sql`, `0018_appointments.sql` | `services/scheduling.py` | availability editor, booking UI |
| 5 | `0019_payments.sql` | `services/commerce.py`, `infra/stripe_gateway.py` | Connect onboarding, pay flow |
| 6 | `0020_reviews_reports.sql` | `services/trust.py` | review + report modals |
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
| Legal pages not in place at pilot launch | Layer 1.5 ships before first user invite; T&C checkbox blocks account creation |
| `JobRequestFlow` wizard step state lost on page refresh | `useReducer` state is in-memory only — acceptable for a wizard; do not persist to Supabase until final submit |
| Photo upload size / cost | Limit 5 images × 5MB each; enforce client-side before upload; set Supabase storage bucket 25MB max object size policy |
| `JobRequestFlow` routing conflicts | Wizard is rendered inside dashboard tab, not a new route; back/next do not change the URL; no conflict with existing routing |
| GDPR non-compliance before EU users | Privacy Policy names Supabase (EU-US DPF) as processor; no additional SCCs needed at MVP scale; revisit if expanding to EU as primary market |

---

## 8. Decision log (final, after re-check)

| Topic | Final choice | Would reconsider if |
|-------|--------------|---------------------|
| Topology | Modular monolith | >10 engineers on backend or p99 latency SLA unmet |
| Workflows | Inngest + existing webhooks | Inngest cost/limits; then Trigger.dev |
| Search | Postgres first | Provider count or slow admin queue |
| Geo | City text first | Product requires radius matching |
| Messaging | Supabase Realtime | Moderation/attachments need vendor |
| Payments | Off-platform for pilot (<50 users); Stripe Connect at Layer 5 for growth | PMF not proven; don't add Stripe onboarding friction before then |
| E2E | Stub-first CI | RLS regressions escape stub; add nightly local Supabase |
| Mobile | Web/PWA first | Retention data shows mobile-only users |
| Request submission UX | Multi-step `JobRequestFlow` wizard (steps 1–5 now; 6–7 later) | Completion rate data shows wizard hurts conversion — revert to flat form |
| Wizard state | `useReducer` (no global state library) | Wizard exceeds 7 steps or state needs to survive page refresh — then consider URL params or server draft |
| Legal compliance | Static pages + lightweight custom cookie banner | GDPR enforcement action or EU expansion as primary market — then engage a privacy attorney |
| Cookie consent | Custom shadcn banner (no CMP vendor) | IAB TCF consent required (display advertising) — then Cookiebot/OneTrust |

---

## 9. Immediate next steps (Layers 1.5 + 2a — legal baseline + provider visibility + wizard)

**Layer 1 is complete** (migration `0012`, `JobStatus`, `JobService`, `job_events`, admin match transitions, dashboard status labels). The state machine, RLS, and audit trail are ready.

**This week (in order):**

1. **Legal pages + cookie consent (Layer 1.5)** — create `/terms`, `/privacy`, `/cookies`, `/accessibility` as static Next.js pages. Add cookie consent banner to root layout. Add T&C checkbox to sign-up Step 1 form. Run migration `0013_terms_accepted.sql` to add `terms_accepted_at` to `profiles`. Do this first — it is a prerequisite for sending any invites.

2. **Provider matched-job list** — in `dashboard-content.tsx`, add a provider section that queries `matches` joined with `requests` filtered to `provider_id = current_user`. Show: job title, client first name, budget, status, city, description. No new API needed — query Supabase client-side with existing RLS.

3. **Job action buttons** — provider gets "Start job" (`matched → in_progress`) and client gets "Mark complete" (`in_progress → completed`). Call the existing `JobService.transition()` via a FastAPI route or a Supabase RPC; the state machine already enforces role rules.

4. **Client sees matched provider** — on the request card, when status is `matched` or later, show matched provider's first name and skills. Join `matches` → `profiles`.

5. **`JobRequestFlow` wizard (steps 1–5)** — build `JobRequestFlowController` + 5 step components in `frontend/components/job-request-flow/`. Run migration `0014_request_photos.sql`. Replace the Submit Request tab content with the wizard controller. No backend changes needed beyond the migration.

6. **Verify match email** — after an admin match, confirm a notification email fires to the provider. Check `/webhooks/match` handler in `webhooks.py`; add the provider email call if missing (pattern is already in `notifications.py`).

7. **Manual pilot invite** — once (1)–(6) are working end-to-end in staging, invite first 5–10 users directly. Watch admin queue and email logs closely.

**What to ignore until you have 20+ users:** Inngest, `job_offers` table, `ProfessionalMatchesStep` (step 6), provider inbox automation, in-app chat (step 7), scheduling, Stripe.

This plan intentionally **does not** require rewriting the stack TaskRabbit used (Rails → Kafka → Nest). It evolves **Girl's Girl** where it is strongest: Supabase as source of truth, FastAPI for privileged domain logic, Next.js for UX, and disciplined tests at each layer.
