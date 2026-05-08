import { createClient as createServiceRoleClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'

/** Next.js may cache undici GETs; feedback-notify retries must see fresh rows from Supabase REST. */
function createServiceRoleSupabase(url: string, serviceKey: string) {
  return createServiceRoleClient(url, serviceKey, {
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, { ...init, cache: 'no-store' }),
    },
  })
}

function backendHostname(backendBase: string | undefined): string {
  if (!backendBase) return '(unset)'
  try {
    return new URL(backendBase).hostname
  } catch {
    return '(invalid BACKEND_URL)'
  }
}

function truncateForLog(text: string, max = 600): string {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length <= max ? t : `${t.slice(0, max)}…`
}

/** Accepts `https://host`, `host`, strips trailing slash; rejects invalid values. */
function normalizeBackendBase(raw: string | undefined): string | null {
  if (!raw) return null
  let s = raw.trim().replace(/\/$/, '')
  if (!s) return null
  if (!/^https?:\/\//i.test(s)) {
    s = `https://${s}`
  }
  try {
    const u = new URL(s)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    return `${u.protocol}//${u.host}`
  } catch {
    return null
  }
}

function parseUpstreamDetail(text: string): string | undefined {
  try {
    const j = JSON.parse(text) as { detail?: unknown }
    if (typeof j.detail === 'string') return j.detail
  } catch {
    return undefined
  }
  return undefined
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * After a feedback row is inserted, forwards the row to the FastAPI `/webhooks/feedback`
 * handler (same as Database Webhooks). Avoids relying on pg_net from Supabase.
 *
 * Env (Vercel / Next server):
 * - BACKEND_URL — FastAPI base URL (`https://…` recommended; bare hostname gets https://)
 * - WEBHOOK_SECRET — must match the backend WEBHOOK_SECRET
 * - SUPABASE_SERVICE_ROLE_KEY — required for anonymous feedback (cannot SELECT own row under RLS)
 * - BACKEND_VERCEL_PROTECTION_BYPASS (optional) — if the backend project uses Vercel Deployment
 *   Protection, set this to the same bypass secret and we send header x-vercel-protection-bypass.
 *
 * Logs (Vercel → Functions → feedback-notify): look for prefix `feedback-notify:`.
 */
type ForwardResult =
  | { ok: true }
  | { ok: false; reason: 'missing_env' }
  | { ok: false; reason: 'backend'; status: number; detail?: string }
  | { ok: false; reason: 'fetch_error'; message: string }

function hintForUpstreamStatus(status: number): string {
  if (status === 401) {
    return (
      'Backend returned 401. Fix WEBHOOK_SECRET (must match backend env), or disable Deployment ' +
      'Protection on the backend Vercel project, or set BACKEND_VERCEL_PROTECTION_BYPASS here ' +
      '(same value as the bypass secret in the backend project settings).'
    )
  }
  if (status >= 500) {
    return (
      'Backend returned 5xx — check backend Vercel logs for the error (often missing env vars, ' +
      'SMTP failure, or Supabase settings on the API project).'
    )
  }
  return `Backend returned HTTP ${status}. See Vercel logs for the backend and feedback-notify functions.`
}

function jsonForForwardFailure(
  result:
    | Extract<ForwardResult, { reason: 'backend' }>
    | Extract<ForwardResult, { reason: 'fetch_error' }>,
) {
  if (result.reason === 'fetch_error') {
    return {
      error: 'Notify failed',
      hint: `Could not reach BACKEND_URL: ${result.message}`,
    }
  }
  const base = hintForUpstreamStatus(result.status)
  const detailNote =
    result.detail && !base.includes(result.detail)
      ? ` Backend said: ${result.detail}`
      : ''
  return {
    error: 'Notify failed',
    upstreamStatus: result.status,
    upstreamDetail: result.detail,
    hint: base + detailNote,
  }
}

async function forwardToBackend(record: Record<string, unknown>): Promise<ForwardResult> {
  const backendBase = normalizeBackendBase(process.env.BACKEND_URL)
  const secret = process.env.WEBHOOK_SECRET?.trim()
  if (!backendBase || !secret) {
    console.warn('feedback-notify: skip — missing env', {
      hasBackendUrl: Boolean(backendBase),
      hasWebhookSecret: Boolean(secret),
      rawBackendUrlSet: Boolean(process.env.BACKEND_URL?.trim()),
    })
    return { ok: false, reason: 'missing_env' }
  }

  const bypass = process.env.BACKEND_VERCEL_PROTECTION_BYPASS?.trim()

  console.info('feedback-notify: POST /webhooks/feedback', {
    host: backendHostname(backendBase),
    recordKeys: Object.keys(record),
    protectionBypassSet: Boolean(bypass),
  })

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-webhook-secret': secret,
  }
  if (bypass) {
    headers['x-vercel-protection-bypass'] = bypass
  }

  let res: Response
  try {
    res = await fetch(`${backendBase}/webhooks/feedback`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ record }),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('feedback-notify: fetch failed', { host: backendHostname(backendBase), message })
    return { ok: false, reason: 'fetch_error', message }
  }

  if (!res.ok) {
    const text = await res.text()
    const detail = parseUpstreamDetail(text)
    console.error('feedback-notify: backend error', {
      status: res.status,
      host: backendHostname(backendBase),
      detail,
      body: truncateForLog(text),
    })
    return { ok: false, reason: 'backend', status: res.status, detail }
  }

  console.info('feedback-notify: backend ok', { host: backendHostname(backendBase) })
  return { ok: true }
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const b = body as Record<string, unknown>
  /** Playwright sets this so `.env.local` (real project URL) does not override the stub origin for `pnpm dev`. */
  const url =
    process.env.E2E_SUPABASE_ORIGIN?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  /** Anonymous insert path: find the row we just inserted (RLS blocks RETURNING for anon). */
  if (b.anon === true) {
    const message = typeof b.message === 'string' ? b.message.trim() : ''
    const pageUrl = typeof b.page_url === 'string' ? b.page_url : ''
    if (!message || !pageUrl || !url || !serviceKey) {
      console.warn('feedback-notify: anon path skipped — incomplete data or env', {
        hasMessage: Boolean(message),
        hasPageUrl: Boolean(pageUrl),
        hasSupabaseUrl: Boolean(url),
        hasServiceRoleKey: Boolean(serviceKey),
      })
      return NextResponse.json({ ok: true, skipped: true })
    }

    const admin = createServiceRoleSupabase(url, serviceKey)
    const windowMs = 300_000
    const recent = new Date(Date.now() - windowMs).toISOString()
    const maxAttempts = 8
    const delayMs = 200

    let row: Record<string, unknown> | undefined

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const { data: rows, error: qErr } = await admin
        .from('feedback')
        .select('*')
        .is('user_id', null)
        .eq('message', message)
        .eq('page_url', pageUrl)
        .gte('created_at', recent)
        .order('created_at', { ascending: false })
        .limit(1)

      if (qErr) {
        console.error('feedback-notify: anon lookup failed', qErr)
        return NextResponse.json({ error: 'Lookup failed' }, { status: 500 })
      }

      const found = rows?.[0]
      if (found) {
        row = found as Record<string, unknown>
        break
      }

      if (attempt < maxAttempts - 1) {
        console.info(
          'feedback-notify: anon row not visible yet, retry %s/%s',
          attempt + 1,
          maxAttempts,
        )
        await sleep(delayMs)
      }
    }

    if (!row) {
      console.warn('feedback-notify: anon row not found after retries')
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    console.info('feedback-notify: anon relay row id=%s', row.id)
    const result = await forwardToBackend(row as Record<string, unknown>)
    if (!result.ok && result.reason === 'missing_env') {
      return NextResponse.json({ ok: true, skipped: true })
    }
    if (!result.ok) {
      const payload = jsonForForwardFailure(result)
      const status = result.reason === 'fetch_error' ? 503 : 502
      return NextResponse.json(payload, { status })
    }
    return NextResponse.json({ ok: true })
  }

  const id = typeof b.id === 'string' ? b.id : ''
  if (!id) {
    return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let record: Record<string, unknown> | null = null

  const { data: rowUser } = await supabase.from('feedback').select('*').eq('id', id).maybeSingle()
  if (rowUser && user && rowUser.user_id === user.id) {
    record = rowUser as Record<string, unknown>
  }

  if (!record && url && serviceKey) {
    const admin = createServiceRoleSupabase(url, serviceKey)
    const { data: rowAdmin } = await admin.from('feedback').select('*').eq('id', id).maybeSingle()
    if (rowAdmin && user && rowAdmin.user_id === user.id) {
      record = rowAdmin as Record<string, unknown>
    }
  }

  if (!record) {
    console.warn('feedback-notify: no feedback row for id=%s (auth lookup failed)', id)
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  console.info('feedback-notify: authenticated relay id=%s', id)
  const result = await forwardToBackend(record)
  if (!result.ok && result.reason === 'missing_env') {
    return NextResponse.json({ ok: true, skipped: true })
  }
  if (!result.ok) {
    const payload = jsonForForwardFailure(result)
    const status = result.reason === 'fetch_error' ? 503 : 502
    return NextResponse.json(payload, { status })
  }

  return NextResponse.json({ ok: true })
}
