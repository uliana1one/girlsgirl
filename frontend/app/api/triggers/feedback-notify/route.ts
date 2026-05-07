import { createClient as createServiceRoleClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'

/**
 * After a feedback row is inserted, forwards the row to the FastAPI `/webhooks/feedback`
 * handler (same as Database Webhooks). Avoids relying on pg_net from Supabase.
 *
 * Env (Vercel / Next server):
 * - BACKEND_URL — FastAPI base URL (no trailing slash)
 * - WEBHOOK_SECRET — must match the backend WEBHOOK_SECRET
 * - SUPABASE_SERVICE_ROLE_KEY — required for anonymous feedback (cannot SELECT own row under RLS)
 */
async function forwardToBackend(record: Record<string, unknown>) {
  const backendBase = process.env.BACKEND_URL?.replace(/\/$/, '')
  const secret = process.env.WEBHOOK_SECRET
  if (!backendBase || !secret) {
    console.warn('feedback-notify: BACKEND_URL or WEBHOOK_SECRET missing')
    return { ok: false as const, reason: 'missing_env' }
  }

  const res = await fetch(`${backendBase}/webhooks/feedback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-webhook-secret': secret,
    },
    body: JSON.stringify({ record }),
  })

  if (!res.ok) {
    const text = await res.text()
    console.error('feedback-notify: backend', res.status, text)
    return { ok: false as const, reason: 'backend', status: res.status }
  }

  return { ok: true as const }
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
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  /** Anonymous insert path: find the row we just inserted (RLS blocks RETURNING for anon). */
  if (b.anon === true) {
    const message = typeof b.message === 'string' ? b.message.trim() : ''
    const pageUrl = typeof b.page_url === 'string' ? b.page_url : ''
    if (!message || !pageUrl || !url || !serviceKey) {
      return NextResponse.json({ ok: true, skipped: true })
    }

    const admin = createServiceRoleClient(url, serviceKey)
    const recent = new Date(Date.now() - 120_000).toISOString()
    const { data: rows } = await admin
      .from('feedback')
      .select('*')
      .is('user_id', null)
      .eq('message', message)
      .eq('page_url', pageUrl)
      .gte('created_at', recent)
      .order('created_at', { ascending: false })
      .limit(1)

    const row = rows?.[0]
    if (!row) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    const result = await forwardToBackend(row as Record<string, unknown>)
    if (!result.ok && result.reason === 'missing_env') {
      return NextResponse.json({ ok: true, skipped: true })
    }
    if (!result.ok) {
      return NextResponse.json({ error: 'Notify failed' }, { status: 502 })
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
    const admin = createServiceRoleClient(url, serviceKey)
    const { data: rowAdmin } = await admin.from('feedback').select('*').eq('id', id).maybeSingle()
    if (rowAdmin && user && rowAdmin.user_id === user.id) {
      record = rowAdmin as Record<string, unknown>
    }
  }

  if (!record) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const result = await forwardToBackend(record)
  if (!result.ok && result.reason === 'missing_env') {
    return NextResponse.json({ ok: true, skipped: true })
  }
  if (!result.ok) {
    return NextResponse.json({ error: 'Notify failed' }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
