import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const BACKEND_URL = process.env.BACKEND_INTERNAL_URL || "http://127.0.0.1:8000"

const PASSTHROUGH_REQUEST_HEADERS = new Set(["content-type"])
const PASSTHROUGH_RESPONSE_HEADERS = new Set([
  "content-type",
  "cache-control",
  "etag",
])

type RouteContext = { params: Promise<{ path: string[] }> }

async function proxy(req: NextRequest, path: string[]): Promise<NextResponse> {
  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    const target = new URL("/auth/login", req.url)
    target.searchParams.set("next", req.nextUrl.pathname + req.nextUrl.search)
    return NextResponse.redirect(target, { status: 303 })
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", session.user.id)
    .maybeSingle()

  if (profileError || !profile?.is_admin) {
    return NextResponse.redirect(new URL("/dashboard", req.url), { status: 303 })
  }

  const targetUrl = new URL(`/admin/${path.join("/")}`, BACKEND_URL)
  for (const [k, v] of req.nextUrl.searchParams.entries()) {
    targetUrl.searchParams.append(k, v)
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${session.access_token}`,
  }
  for (const [k, v] of req.headers.entries()) {
    if (PASSTHROUGH_REQUEST_HEADERS.has(k.toLowerCase())) {
      headers[k] = v
    }
  }

  const init: RequestInit = {
    method: req.method,
    headers,
    redirect: "manual",
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = await req.text()
  }

  let upstream: Response
  try {
    upstream = await fetch(targetUrl.toString(), init)
  } catch (err) {
    const detail = err instanceof Error ? err.message : "unknown error"
    return new NextResponse(`Admin backend unavailable: ${detail}`, {
      status: 502,
      headers: { "content-type": "text/plain; charset=utf-8" },
    })
  }

  if (upstream.status >= 300 && upstream.status < 400) {
    const loc = upstream.headers.get("location")
    if (loc) {
      // Backend redirects use absolute paths like "/admin/queue" — keep them
      // same-origin so the browser hits this proxy again with the user's
      // session, instead of the backend directly.
      const redirectUrl = loc.startsWith("/")
        ? new URL(loc, req.url)
        : new URL(loc)
      return NextResponse.redirect(redirectUrl, { status: upstream.status })
    }
  }

  // Render server errors (especially the 503 "service-role key not configured"
  // path) as readable HTML so the operator sees an actionable message instead
  // of a blank screen.
  if (upstream.status >= 500 && upstream.status < 600) {
    let detail = `Status ${upstream.status}`
    try {
      const text = await upstream.text()
      if (text) {
        try {
          const parsed = JSON.parse(text) as { detail?: unknown }
          if (parsed && typeof parsed.detail === "string") {
            detail = parsed.detail
          } else {
            detail = text
          }
        } catch {
          detail = text
        }
      }
    } catch {
      // ignore body read failures, fall back to status code
    }
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>Admin backend error</title>
<style>body{font-family:system-ui,sans-serif;max-width:42rem;margin:4rem auto;padding:0 1rem;color:#0f172a}code{background:#f1f5f9;padding:0.1rem 0.3rem;border-radius:.25rem}</style>
</head><body>
<h1>Admin backend error (${upstream.status})</h1>
<p>${detail.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</p>
<p><a href="/dashboard">Back to dashboard</a></p>
</body></html>`
    return new NextResponse(html, {
      status: upstream.status,
      headers: { "content-type": "text/html; charset=utf-8" },
    })
  }

  const body = await upstream.arrayBuffer()
  const res = new NextResponse(body, { status: upstream.status })
  for (const [k, v] of upstream.headers.entries()) {
    if (PASSTHROUGH_RESPONSE_HEADERS.has(k.toLowerCase())) {
      res.headers.set(k, v)
    }
  }
  return res
}

export async function GET(req: NextRequest, ctx: RouteContext) {
  const { path } = await ctx.params
  return proxy(req, path ?? [])
}

export async function POST(req: NextRequest, ctx: RouteContext) {
  const { path } = await ctx.params
  return proxy(req, path ?? [])
}
