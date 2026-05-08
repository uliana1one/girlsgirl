import { NextResponse } from 'next/server'

import {
  createServiceRoleSupabase,
  forwardFeedbackToBackend,
  jsonForForwardFailure,
} from '@/lib/server/feedback-relay'
import { createClient } from '@/lib/supabase/server'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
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
    const result = await forwardFeedbackToBackend(row as Record<string, unknown>)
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
  const result = await forwardFeedbackToBackend(record)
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
