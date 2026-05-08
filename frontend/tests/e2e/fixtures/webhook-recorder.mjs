/**
 * Minimal HTTP server that records POSTs to /webhooks/* (same paths as FastAPI).
 * Playwright asserts these to stand in for "admin email would be sent" in e2e.
 *
 * GET /health, /healthz, /api/healthz — same JSON shape as backend `GET /healthz` (version 2 + mail summary),
 * so this is not mistaken for an outdated deployment that only returns `{ ok: true }`.
 *
 * GET /__calls — JSON array of { path, body }
 * POST /__reset — clear recordings
 */
import http from "node:http"

const PORT = Number(process.env.WEBHOOK_RECORDER_PORT ?? 3998)

/** @type {{ path: string, body: unknown }[]} */
const calls = []

/** Mirrors FastAPI `girlsgirl.web.routers.health._health_payload` for local e2e only. */
function healthPayload() {
  return {
    ok: true,
    version: 2,
    mail: {
      transport: "none",
      can_send: false,
      admin_email_configured: false,
    },
  }
}

function json(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json" })
  res.end(JSON.stringify(obj))
}

const server = http.createServer((req, res) => {
  const chunks = []
  req.on("data", (c) => chunks.push(c))
  req.on("end", () => {
    const raw = Buffer.concat(chunks).toString()
    const url = new URL(req.url || "/", `http://127.0.0.1:${PORT}`)

    if (
      req.method === "GET" &&
      (url.pathname === "/health" ||
        url.pathname === "/healthz" ||
        url.pathname === "/api/healthz")
    ) {
      json(res, 200, healthPayload())
      return
    }

    if (req.method === "GET" && url.pathname === "/__calls") {
      json(res, 200, calls)
      return
    }

    if (req.method === "POST" && url.pathname === "/__reset") {
      calls.length = 0
      json(res, 200, { ok: true })
      return
    }

    if (req.method === "POST" && url.pathname.startsWith("/webhooks/")) {
      let body = null
      try {
        body = raw ? JSON.parse(raw) : null
      } catch {
        body = { _raw: raw }
      }
      calls.push({ path: url.pathname, body })
      json(res, 200, { ok: true })
      return
    }

    res.writeHead(404)
    res.end()
  })
})

server.listen(PORT, "127.0.0.1", () => {
  process.stdout.write(`webhook recorder on ${PORT}\n`)
})
