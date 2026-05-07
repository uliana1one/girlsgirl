import type { Page, Route } from "@playwright/test"

type Recorded = {
  signup?: { email: string; password: string; data?: Record<string, unknown> }
  /** Password grant (sign-in) attempts captured from `/auth/v1/token`. */
  signIns: Array<{ email: string }>
  uploads: Array<{ bucket: string; path: string; bytes: number }>
  inserts: Array<{ table: string; rows: unknown }>
  updates: Array<{ table: string; payload: unknown; query: string }>
}

export async function installSupabaseRoutes(
  page: Page,
  opts: {
    signupShouldFail?: "network" | "rejected"
    signupNoSession?: boolean
    uploadShouldFail?: boolean
  } = {},
): Promise<Recorded> {
  const recorded: Recorded = { uploads: [], inserts: [], updates: [], signIns: [] }

  const handler = async (route: Route) => {
    const req = route.request()
    const url = new URL(req.url())
    const path = url.pathname
    const method = req.method()

    if (opts.signupShouldFail === "network" && path.endsWith("/auth/v1/signup")) {
      await route.abort("failed")
      return
    }

    if (path.endsWith("/auth/v1/signup") && method === "POST") {
      const body = req.postDataJSON() as {
        email: string
        password: string
        data?: Record<string, unknown>
      }
      recorded.signup = { email: body.email, password: body.password, data: body.data }
      if (opts.signupShouldFail === "rejected") {
        await route.fulfill({
          status: 400,
          contentType: "application/json",
          body: JSON.stringify({ error: "user_already_registered", msg: "User already registered" }),
        })
        return
      }
      // Real gotrue returns a session shape directly when confirmation is off,
      // or a user shape when confirmation is on; supabase-js infers which is which.
      const user = {
        id: "00000000-0000-0000-0000-0000000000aa",
        aud: "authenticated",
        role: "authenticated",
        email: body.email,
        email_confirmed_at: opts.signupNoSession ? null : new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: body.data ?? {},
      }
      const responseBody = opts.signupNoSession
        ? user
        : {
            access_token: "test-access-token",
            refresh_token: "test-refresh-token",
            expires_in: 3600,
            expires_at: Math.floor(Date.now() / 1000) + 3600,
            token_type: "bearer",
            user,
          }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(responseBody),
      })
      return
    }

    if (path.endsWith("/auth/v1/token") && method === "POST") {
      const raw = req.postData() ?? ""
      let email = ""
      let grantType = ""
      try {
        const j = JSON.parse(raw) as { email?: string; grant_type?: string }
        grantType = j.grant_type ?? ""
        email = j.email ?? ""
      } catch {
        const params = new URLSearchParams(raw)
        grantType = params.get("grant_type") ?? ""
        email = params.get("email") ?? ""
      }
      if (!grantType) {
        grantType = url.searchParams.get("grant_type") ?? ""
      }

      const user = {
        id: "00000000-0000-0000-0000-0000000000bb",
        aud: "authenticated",
        role: "authenticated",
        email: email || "user@example.com",
        email_confirmed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        app_metadata: {},
        user_metadata: {},
      }

      if (grantType === "password") {
        recorded.signIns.push({ email })
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          access_token: "login-access-token",
          refresh_token: "login-refresh-token",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          token_type: "bearer",
          user,
        }),
      })
      return
    }

    if (path.endsWith("/auth/v1/logout") && method === "POST") {
      await route.fulfill({ status: 204, body: "" })
      return
    }

    if (path.endsWith("/auth/v1/user") && method === "GET") {
      const authHeader = req.headers()["authorization"] ?? ""
      const useLoginSession = authHeader.includes("login-access-token")
      const id = useLoginSession
        ? "00000000-0000-0000-0000-0000000000bb"
        : "00000000-0000-0000-0000-0000000000aa"
      const email = useLoginSession ? "login@example.com" : "jane@example.com"
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id,
          aud: "authenticated",
          email,
        }),
      })
      return
    }

    if (path.startsWith("/storage/v1/object/") && method === "POST") {
      const after = path.replace("/storage/v1/object/", "")
      const slash = after.indexOf("/")
      const bucket = after.slice(0, slash)
      const objectPath = after.slice(slash + 1)
      const bytes = (req.postDataBuffer() ?? Buffer.alloc(0)).length
      recorded.uploads.push({ bucket, path: objectPath, bytes })
      if (opts.uploadShouldFail) {
        await route.fulfill({
          status: 403,
          contentType: "application/json",
          body: JSON.stringify({
            statusCode: "403",
            error: "Unauthorized",
            message: "new row violates row-level security policy",
          }),
        })
        return
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ Key: `${bucket}/${objectPath}` }),
      })
      return
    }

    const restMatch = path.match(/\/rest\/v1\/([^/?]+)/)
    if (restMatch) {
      const table = restMatch[1]
      if (method === "POST") {
        const rows = req.postDataJSON()
        recorded.inserts.push({ table, rows })
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify(Array.isArray(rows) ? rows : [rows]),
        })
        return
      }
      if (method === "PATCH") {
        recorded.updates.push({
          table,
          payload: req.postDataJSON(),
          query: url.search,
        })
        await route.fulfill({
          status: 204,
          contentType: "application/json",
          body: "",
        })
        return
      }
      if (method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "[]",
        })
        return
      }
    }

    await route.continue()
  }

  await page.route("**/auth/v1/**", handler)
  await page.route("**/storage/v1/**", handler)
  await page.route("**/rest/v1/**", handler)

  return recorded
}
