# Lessons Learned

Running record of mistakes made and how they were corrected. Each entry has a root cause and the concrete fix applied.

---

## 1 — PL/pgSQL `%rowtype` fails at compile time in some Supabase environments

**Mistake:** Migration 0014 (`transition_job` RPC) declared a local variable as:
```sql
DECLARE
  v_request public.requests%rowtype;
```
Supabase's SQL Editor reported `ERROR: 42P01: relation "public.requests" does not exist` during *compilation* of the function, even though the table existed at runtime.

**Root cause:** The `%rowtype` syntax causes the PL/pgSQL compiler to resolve the table at parse/compile time rather than at execution time. In some Supabase execution environments the search path at compile time differs from the active schema, causing the table lookup to fail even when it would succeed at runtime.

**Fix:** Replaced `%rowtype` with explicit scalar variables:
```sql
DECLARE
  v_status text;
  v_user_id uuid;
BEGIN
  SELECT status, user_id INTO v_status, v_user_id
  FROM public.requests WHERE id = p_job_id;
```
Explicit `SELECT … INTO` resolves at execution time and is immune to compile-time schema resolution issues.

**Rule:** Never use `%rowtype` in Supabase-hosted PL/pgSQL functions. Always declare explicit scalar variables and use `SELECT col INTO var`.

---

## 2 — `userEvent.upload` respects the `accept` attribute, silently dropping non-matching files

**Mistake:** A test in `photo-upload-step.test.tsx` tried to verify that our custom MIME-type validation fires for unsupported file types (e.g. `application/pdf`). It used:
```typescript
await userEvent.upload(input, pdf)
```
The test timed out waiting for the error alert — `userEvent.upload` v14 applies the input's `accept` attribute as a pre-filter and silently drops the PDF before calling `onChange`, so the component's own validation code never ran.

**Root cause:** `@testing-library/user-event` v14 added `applyAccept: true` as the default for `upload()`. When the file's MIME type doesn't match the `accept` attribute, the file list passed to the event is empty, bypassing the handler entirely.

**Fix:** Use `fireEvent.change` directly for tests that intentionally supply files outside the accepted MIME set:
```typescript
fireEvent.change(input, { target: { files: [pdf] } })
```
This skips the `accept` pre-filter and lets the component's own validation execute.

**Rule:** Use `userEvent.upload` only when the file matches the input's `accept` attribute. To test custom validation for rejected file types, use `fireEvent.change`.

---

## 3 — `getByLabelText` matches ARIA labels on non-input elements

**Mistake:** The wizard controller test used:
```typescript
screen.getByLabelText(/description/i)
```
to target the `<textarea>` on step 4. The progress bar also carries `aria-label="Step 4 of 5: Description"`, so the regex matched two elements and threw "Found multiple elements".

**Root cause:** `getByLabelText` searches all elements with a matching `aria-label`, `aria-labelledby`, or `<label for>` relationship — not only form controls. The progress bar `<div role="progressbar" aria-label="…">` was also a match.

**Fix:** Use a role-scoped query that targets only the interactive element:
```typescript
screen.getByRole("textbox")   // or: getByRole("textbox", { name: /description/i })
```
`getByRole("textbox")` returns only `<textarea>` and `<input type="text">` elements, making it unambiguous.

**Rule:** Prefer `getByRole` over `getByLabelText` when the label text could appear on non-interactive elements (progress indicators, sections, dialogs). `getByRole` scopes the search to the ARIA role, not the label string.

---

## 4 — Hardcoded secrets in SQL files tracked by git

**Mistake:** The webhook secret (`0dBX5PYJNt5TXfx`) and the backend URL (`https://girlsgirl.vercel.app`) were inlined directly into `supabase/webhooks/install.sql` and committed.

**Root cause:** The file was edited locally as a "ready to paste" convenience, then staged without reviewing that it now contained real credentials.

**Fix:** Move secrets to Vercel environment variables; reference them via a placeholder token at the point of use. The SQL file should use `__WEBHOOK_SECRET__` (or a substitution wrapper script) so the actual value never lives in the repo. See the section below for Vercel setup instructions.

**Rule:** Never commit real secrets, API keys, or webhook tokens to the repository. Rotate any secret that was committed before it is removed from history.

---

## 5 — `ResizeObserver is not defined` in jsdom tests using Radix UI

**Mistake:** Tests covering the `<Checkbox>` component (Radix UI) failed with `ReferenceError: ResizeObserver is not defined` in the jsdom environment.

**Root cause:** Radix UI's internal layout calculations use `ResizeObserver`, which is a browser API not provided by jsdom.

**Fix:** Added a minimal polyfill to `frontend/tests/unit/setup.ts`:
```typescript
if (typeof ResizeObserver === "undefined") {
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
```

**Rule:** When introducing a new Radix UI component to the project, check whether it relies on browser APIs absent in jsdom (`ResizeObserver`, `IntersectionObserver`, `matchMedia`) and add stubs to the test setup file proactively.

---

## 6 — Analytics tests broke after adding a cookie-consent gate

**Mistake:** After adding `if (!hasConsented()) return` at the top of `analytics.ts`'s `track()` function, the existing analytics unit tests started recording zero Supabase inserts — all assertions failed.

**Root cause:** The test environment's `localStorage` is empty, so `hasConsented()` returns `false` (no consent stored), causing `track()` to return early before any insert.

**Fix:** Added a module mock at the top of `analytics.test.ts`:
```typescript
vi.mock("@/lib/cookie-consent", () => ({ hasConsented: () => true }))
```
This makes the analytics module behave as if consent was granted for the duration of those tests, without altering the cookie-consent tests themselves.

**Rule:** When adding a guard that reads ambient state (localStorage, cookies, feature flags), update the existing unit tests of the affected module to mock that state explicitly. Don't rely on the test environment's default (usually empty) state.

---

## 7 — `ALTER DATABASE SET` for custom parameters is blocked in Supabase's SQL Editor

**Mistake:** After removing a hardcoded secret from `supabase/webhooks/install.sql`, the replacement used `current_setting('app.backend_url')` and instructed the user to run `ALTER DATABASE postgres SET app.backend_url = '...'` once to seed the value. The SQL Editor returned `ERROR: 42501: permission denied to set parameter "app.backend_url"`.

**Root cause:** Supabase's SQL Editor does not run with full superuser privileges. Setting custom GUC parameters at the database level via `ALTER DATABASE SET` is blocked. `ALTER ROLE SET` and `SET LOCAL` for custom `app.*` parameters are similarly restricted in the hosted environment.

**Fix:** Reverted to the placeholder pattern: `__BACKEND_URL__` and `__WEBHOOK_SECRET__` tokens live in the SQL template in git. Before running the file in the SQL Editor the user substitutes real values via browser Find & Replace (Cmd+H). The real values are compiled into the function bodies stored in the database — they never touch the git file.

**Rule:** Do not use `ALTER DATABASE SET` or `current_setting()` to inject secrets into Supabase-hosted PL/pgSQL functions. Use Find-and-Replace-on-paste for one-off install scripts. For values that change frequently, consider a dedicated `_config` table with restricted RLS instead.
