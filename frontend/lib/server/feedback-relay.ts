import { createClient as createServiceRoleClient } from '@supabase/supabase-js'

/** Next.js may cache undici GETs; Supabase REST reads after insert must be fresh. */
export function createServiceRoleSupabase(url: string, serviceKey: string) {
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

export type ForwardResult =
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

export function jsonForForwardFailure(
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

/**
 * Forwards a feedback row to FastAPI `POST /webhooks/feedback` (same contract as DB webhooks).
 */
export async function forwardFeedbackToBackend(record: Record<string, unknown>): Promise<ForwardResult> {
  const backendBase = normalizeBackendBase(process.env.BACKEND_URL)
  const secret = process.env.WEBHOOK_SECRET?.trim()
  if (!backendBase || !secret) {
    console.warn('feedback-relay: skip — missing env', {
      hasBackendUrl: Boolean(backendBase),
      hasWebhookSecret: Boolean(secret),
      rawBackendUrlSet: Boolean(process.env.BACKEND_URL?.trim()),
    })
    return { ok: false, reason: 'missing_env' }
  }

  const bypass = process.env.BACKEND_VERCEL_PROTECTION_BYPASS?.trim()

  console.info('feedback-relay: POST /webhooks/feedback', {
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
    console.error('feedback-relay: fetch failed', { host: backendHostname(backendBase), message })
    return { ok: false, reason: 'fetch_error', message }
  }

  if (!res.ok) {
    const text = await res.text()
    const detail = parseUpstreamDetail(text)
    console.error('feedback-relay: backend error', {
      status: res.status,
      host: backendHostname(backendBase),
      detail,
      body: truncateForLog(text),
    })
    return { ok: false, reason: 'backend', status: res.status, detail }
  }

  console.info('feedback-relay: backend ok', { host: backendHostname(backendBase) })
  return { ok: true }
}
