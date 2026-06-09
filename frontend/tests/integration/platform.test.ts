/**
 * Integration tests against the live Supabase project.
 *
 * PREREQUISITES:
 *   1. Create two test accounts in Supabase once (Auth → Users → Invite user):
 *        TEST_USER_EMAIL / TEST_USER_PASSWORD   — a regular user
 *        TEST_PROVIDER_EMAIL / TEST_PROVIDER_PASSWORD — used as the provider
 *      Then add to .env.local:
 *        TEST_USER_EMAIL=...
 *        TEST_USER_PASSWORD=...
 *        TEST_PROVIDER_EMAIL=...
 *        TEST_PROVIDER_PASSWORD=...
 *
 *   2. Run updated migration 0021 SQL in Supabase SQL Editor (adds REVOKE fixes).
 *
 *   3. If site_content / provider_applications tests fail with PGRST202/PGRST205,
 *      restart PostgREST: Dashboard → Settings → Infrastructure → Restart API.
 *
 * Run: pnpm vitest run --config vitest.integration.ts --reporter=verbose
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import { beforeAll, afterAll, describe, it, expect } from "vitest"

// ─── constants ───────────────────────────────────────────────────────────────

const SUPABASE_URL = "https://aclnakznvfrrcjaxvbon.supabase.co"
const ANON_KEY = "sb_publishable_ZqOFVeezayz12U8l5ZxAVQ_MOyP40Yv"
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""

const TEST_USER_EMAIL = process.env.TEST_USER_EMAIL ?? ""
const TEST_USER_PASSWORD = process.env.TEST_USER_PASSWORD ?? ""
const TEST_PROVIDER_EMAIL = process.env.TEST_PROVIDER_EMAIL ?? ""
const TEST_PROVIDER_PASSWORD = process.env.TEST_PROVIDER_PASSWORD ?? ""

// ─── clients ─────────────────────────────────────────────────────────────────

const anon = createClient(SUPABASE_URL, ANON_KEY)
const authAdmin = SERVICE_KEY ? createClient(SUPABASE_URL, SERVICE_KEY) : null

// ─── state ───────────────────────────────────────────────────────────────────

let userClient: SupabaseClient
let providerClient: SupabaseClient
let userId: string
let providerId: string
let createdRequestIds: string[] = []
let setupError: string | null = null

// ─── lifecycle ────────────────────────────────────────────────────────────────

beforeAll(async () => {
  if (!TEST_USER_EMAIL || !TEST_USER_PASSWORD || !TEST_PROVIDER_EMAIL || !TEST_PROVIDER_PASSWORD) {
    setupError =
      "Test credentials not set — add TEST_USER_EMAIL, TEST_USER_PASSWORD, " +
      "TEST_PROVIDER_EMAIL, TEST_PROVIDER_PASSWORD to .env.local"
    return
  }

  userClient = createClient(SUPABASE_URL, ANON_KEY)
  providerClient = createClient(SUPABASE_URL, ANON_KEY)

  const [s1, s2] = await Promise.all([
    userClient.auth.signInWithPassword({ email: TEST_USER_EMAIL, password: TEST_USER_PASSWORD }),
    providerClient.auth.signInWithPassword({ email: TEST_PROVIDER_EMAIL, password: TEST_PROVIDER_PASSWORD }),
  ])

  if (s1.error) { setupError = `signIn(user): ${s1.error.message}`; return }
  if (s2.error) { setupError = `signIn(provider): ${s2.error.message}`; return }

  userId = s1.data.user!.id
  providerId = s2.data.user!.id
}, 20000)

afterAll(async () => {
  // Clean up any requests created during the test run
  if (userClient && createdRequestIds.length > 0) {
    await Promise.allSettled(
      createdRequestIds.map((id) => userClient.from("requests").delete().eq("id", id))
    )
  }
}, 20000)

function guardSetup(fn: () => Promise<void>) {
  return async () => {
    if (setupError) {
      console.warn(`⚠ setup failed — skipping: ${setupError}`)
      return
    }
    await fn()
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Site content — viewing / creating / saving texts
// ─────────────────────────────────────────────────────────────────────────────

describe("site content", () => {
  it("anon: get_site_content() returns an array of key/value rows", async () => {
    const { data, error } = await anon.rpc("get_site_content")
    expect(error, `${error?.code}: ${error?.message}`).toBeNull()
    expect(Array.isArray(data)).toBe(true)
    expect((data as { key: string }[]).every((r) => typeof r.key === "string")).toBe(true)
  })

  it("authenticated: get_site_content() returns the same data", guardSetup(async () => {
    const { data, error } = await userClient.rpc("get_site_content")
    expect(error, `${error?.code}: ${error?.message}`).toBeNull()
    expect(Array.isArray(data)).toBe(true)
  }))

  it("anon cannot call upsert_site_content()", async () => {
    const { error } = await anon.rpc("upsert_site_content", {
      p_key: "anon_attempt",
      p_value: "should fail",
    })
    expect(error).not.toBeNull()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// 2. Profiles — becoming a professional
// ─────────────────────────────────────────────────────────────────────────────

describe("becoming a professional", () => {
  it("authenticated user has a profile row", guardSetup(async () => {
    const { data, error } = await userClient
      .from("profiles")
      .select("id, is_provider, verification_status")
      .eq("id", userId)
      .single()

    expect(error, error?.message).toBeNull()
    expect(data?.id).toBe(userId)
  }))

  it("provider can set is_provider = true and fill skills/city", guardSetup(async () => {
    const { error } = await providerClient
      .from("profiles")
      .update({
        is_provider: true,
        provider_skills: ["cleaning", "errands"],
        provider_description: "Integration test provider",
        provider_city: "New York",
      })
      .eq("id", providerId)

    expect(error, error?.message).toBeNull()
  }))

  it("provider profile reflects the updated values", guardSetup(async () => {
    const { data, error } = await providerClient
      .from("profiles")
      .select("is_provider, provider_city")
      .eq("id", providerId)
      .single()

    expect(error, error?.message).toBeNull()
    expect(data?.is_provider).toBe(true)
    expect(data?.provider_city).toBe("New York")
  }))

  it("user cannot modify another user's profile", guardSetup(async () => {
    // RLS returns 0 rows updated — no error, but the change doesn't apply
    await userClient
      .from("profiles")
      .update({ provider_description: "hacked" })
      .eq("id", providerId)

    const { data } = await providerClient
      .from("profiles")
      .select("provider_description")
      .eq("id", providerId)
      .single()

    expect(data?.provider_description).not.toBe("hacked")
  }))

  it("user cannot elevate their own is_admin flag", guardSetup(async () => {
    const { error } = await userClient
      .from("profiles")
      .update({ is_admin: true })
      .eq("id", userId)

    // Trigger in migration 0006 raises an exception for this
    expect(error).not.toBeNull()
  }))
})

// ─────────────────────────────────────────────────────────────────────────────
// 3. Requests — creating a request
// ─────────────────────────────────────────────────────────────────────────────

describe("creating a request", () => {
  it("authenticated user can create a request", guardSetup(async () => {
    const { data, error } = await userClient
      .from("requests")
      .insert({
        user_id: userId,
        title: `Integration test request ${Date.now()}`,
        description: "Test request created by the integration test suite.",
        budget: 50,
        pricing_type: "fixed",
        city: "New York",
      })
      .select("id, title, status")
      .single()

    expect(error, error?.message).toBeNull()
    expect(data?.title).toBeTruthy()
    expect(data?.status).toBe("published")
    if (data?.id) createdRequestIds.push(data.id)
  }))

  it("owner can read their own request back", guardSetup(async () => {
    if (!createdRequestIds[0]) { console.warn("no request — skip"); return }

    const { data, error } = await userClient
      .from("requests")
      .select("id, title")
      .eq("id", createdRequestIds[0])
      .single()

    expect(error, error?.message).toBeNull()
    expect(data?.id).toBe(createdRequestIds[0])
  }))

  it("anon cannot insert a request", async () => {
    const { error } = await anon
      .from("requests")
      .insert({
        user_id: "00000000-0000-0000-0000-000000000000",
        title: "Anon request",
        description: "Should be blocked by RLS",
        budget: 10,
      })

    expect(error).not.toBeNull()
  })

  it("user cannot spoof another user_id on a request", guardSetup(async () => {
    const { error } = await userClient
      .from("requests")
      .insert({
        user_id: providerId,
        title: "Spoofed",
        description: "RLS should reject this",
        budget: 10,
      })

    expect(error).not.toBeNull()
  }))
})

// ─────────────────────────────────────────────────────────────────────────────
// 4. Requests — requesting a specific professional
// ─────────────────────────────────────────────────────────────────────────────

describe("requesting a specific professional", () => {
  it("user can set preferred_provider_id on a request", guardSetup(async () => {
    const { data, error } = await userClient
      .from("requests")
      .insert({
        user_id: userId,
        title: `Directed request ${Date.now()}`,
        description: "I want this specific provider.",
        budget: 100,
        pricing_type: "hourly",
        city: "Brooklyn",
        preferred_provider_id: providerId,
      })
      .select("id, preferred_provider_id")
      .single()

    expect(error, error?.message).toBeNull()
    expect(data?.preferred_provider_id).toBe(providerId)

    if (data?.id) createdRequestIds.push(data.id)
  }))
})

// ─────────────────────────────────────────────────────────────────────────────
// 5. Applications — applying to a request
// ─────────────────────────────────────────────────────────────────────────────

describe("applying to a request", () => {
  it("provider can apply via insert_provider_application RPC", guardSetup(async () => {
    if (!createdRequestIds[0]) { console.warn("no request — skip"); return }

    const { error } = await providerClient.rpc("insert_provider_application", {
      p_request_id: createdRequestIds[0],
      p_provider_id: providerId,
      p_message: "Hi, I am interested in this request.",
    })

    expect(error, `${error?.code}: ${error?.message}`).toBeNull()
  }))

  it("applying twice to the same request returns code 23505", guardSetup(async () => {
    if (!createdRequestIds[0]) { console.warn("no request — skip"); return }

    const { error } = await providerClient.rpc("insert_provider_application", {
      p_request_id: createdRequestIds[0],
      p_provider_id: providerId,
      p_message: "Applying again.",
    })

    expect(error).not.toBeNull()
    expect(error?.code).toBe("23505")
  }))

  it("anon cannot call insert_provider_application", async () => {
    const fakeId = "00000000-0000-0000-0000-000000000001"
    const { error } = await anon.rpc("insert_provider_application", {
      p_request_id: fakeId,
      p_provider_id: fakeId,
      p_message: "Anon attempt.",
    })

    expect(error).not.toBeNull()
  })
})
