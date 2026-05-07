/**
 * Minimal HTTP stub for NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 used in Playwright.
 * Handles middleware + SSR Supabase calls; browser requests can still be overridden via page.route().
 */
import http from "node:http"

const PORT = 54321

const JSON_HDR = { "Content-Type": "application/json" }

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, PUT, OPTIONS, DELETE",
  "Access-Control-Allow-Headers":
    "authorization, content-type, apikey, x-client-info, prefer, accept-profile, content-profile",
}

function jsonHeaders() {
  return { ...JSON_HDR, ...CORS }
}

const server = http.createServer((req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS)
    res.end()
    return
  }
  const chunks = []
  req.on("data", (c) => chunks.push(c))
  req.on("end", () => {
    const rawBody = Buffer.concat(chunks).toString()
    const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`)
    const p = url.pathname

    if (p === "/health") {
      res.writeHead(200, jsonHeaders())
      res.end(JSON.stringify({ ok: true }))
      return
    }

    if (p.endsWith("/auth/v1/user") && req.method === "GET") {
      const auth = req.headers.authorization ?? ""
      if (auth.includes("login-access-token")) {
        res.writeHead(200, jsonHeaders())
        res.end(
          JSON.stringify({
            id: "00000000-0000-0000-0000-0000000000bb",
            aud: "authenticated",
            email: "login@example.com",
          }),
        )
        return
      }
      if (auth.includes("test-access-token")) {
        res.writeHead(200, jsonHeaders())
        res.end(
          JSON.stringify({
            id: "00000000-0000-0000-0000-0000000000aa",
            aud: "authenticated",
            email: "jane@example.com",
          }),
        )
        return
      }
      res.writeHead(401, jsonHeaders())
      res.end(JSON.stringify({ error: "invalid_jwt", message: "no session" }))
      return
    }

    if (p.endsWith("/auth/v1/token") && req.method === "POST") {
      let grantType = url.searchParams.get("grant_type") ?? ""
      let email = ""
      try {
        const j = JSON.parse(rawBody || "{}")
        if (!grantType) grantType = j.grant_type ?? ""
        email = j.email ?? ""
      } catch {
        const q = new URLSearchParams(rawBody)
        if (!grantType) grantType = q.get("grant_type") ?? ""
        email = q.get("email") ?? ""
      }
      if (!grantType) {
        grantType = url.searchParams.get("grant_type") ?? ""
      }

      // Playwright e2e: invalid login (avoid brittle route mocking).
      if (email === "nope@example.com") {
        res.writeHead(400, jsonHeaders())
        res.end(
          JSON.stringify({
            error: "invalid_grant",
            error_description: "Invalid login credentials",
          }),
        )
        return
      }

      email = email || "user@example.com"

      const user = {
        id: "00000000-0000-0000-0000-0000000000bb",
        aud: "authenticated",
        role: "authenticated",
        email,
        email_confirmed_at: new Date().toISOString(),
      }

      res.writeHead(200, jsonHeaders())
      res.end(
        JSON.stringify({
          access_token:
            grantType === "password" ? "login-access-token" : "test-access-token",
          refresh_token: "stub-refresh",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          token_type: "bearer",
          user,
        }),
      )
      return
    }

    if (p.endsWith("/auth/v1/signup") && req.method === "POST") {
      let email = "signer@example.com"
      try {
        email = JSON.parse(rawBody || "{}").email ?? email
      } catch {
        /* ignore */
      }
      const user = {
        id: "00000000-0000-0000-0000-0000000000aa",
        aud: "authenticated",
        role: "authenticated",
        email,
        email_confirmed_at: new Date().toISOString(),
      }
      res.writeHead(200, jsonHeaders())
      res.end(
        JSON.stringify({
          access_token: "test-access-token",
          refresh_token: "stub-refresh",
          expires_in: 3600,
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          token_type: "bearer",
          user,
        }),
      )
      return
    }

    if (p.endsWith("/auth/v1/logout") && req.method === "POST") {
      res.writeHead(204, CORS)
      res.end()
      return
    }

    if (p.startsWith("/storage/v")) {
      res.writeHead(200, jsonHeaders())
      res.end(JSON.stringify({ Key: "stub" }))
      return
    }

    if (p.includes("/rest/v1/")) {
      res.writeHead(200, jsonHeaders())
      res.end("[]")
      return
    }

    res.writeHead(200, jsonHeaders())
    res.end("{}")
  })
})

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`supabase stub listening on ${PORT}\n`)
})
