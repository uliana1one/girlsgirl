import { NextResponse } from 'next/server'

import { sendFeedbackFallbackEmail } from '@/lib/server/feedback-fallback-email'
import {
  createServiceRoleSupabase,
  forwardFeedbackToBackend,
  jsonForForwardFailure,
} from '@/lib/server/feedback-relay'
import { createClient } from '@/lib/supabase/server'

const MAX_MESSAGE_LEN = 4000

/** PostgREST may return one row as an array; e2e stub always returns arrays. */
function asFeedbackRow(data: unknown): Record<string, unknown> | null {
  if (!data) return null
  if (Array.isArray(data)) {
    const first = data[0]
    return typeof first === 'object' && first !== null ? (first as Record<string, unknown>) : null
  }
  if (typeof data === 'object') return data as Record<string, unknown>
  return null
}

function supabaseRestUrl(): string | undefined {
  return process.env.E2E_SUPABASE_ORIGIN?.trim() || process.env.NEXT_PUBLIC_SUPABASE_URL
}

/**
 * Server-side feedback submission: inserts with service role when configured (reliable),
 * falls back to the user's Supabase session (anon or authenticated), then relays to
 * `/webhooks/feedback`. If all inserts fail, optionally emails via Resend when
 * RESEND_API_KEY + ADMIN_EMAIL are set.
 */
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
  const messageRaw = typeof b.message === 'string' ? b.message : ''
  const message = messageRaw.trim()
  const pageUrl =
    typeof b.page_url === 'string' && b.page_url.trim() ? b.page_url.trim() : ''

  if (!message) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 })
  }
  if (message.length > MAX_MESSAGE_LEN) {
    return NextResponse.json(
      { error: `Message must be at most ${MAX_MESSAGE_LEN} characters` },
      { status: 400 },
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const payload = {
    user_id: user?.id ?? null,
    message,
    page_url: pageUrl || null,
  }

  const url = supabaseRestUrl()
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

  let row: Record<string, unknown> | null = null

  if (url && serviceKey) {
    const admin = createServiceRoleSupabase(url, serviceKey)
    const { data, error } = await admin.from('feedback').insert(payload).select('*').single()
    if (!error && data) {
      row = asFeedbackRow(data)
    } else if (error) {
      console.warn('feedback api: service-role insert failed', error.message)
    }
  }

  if (!row) {
    const { data, error } = await supabase.from('feedback').insert(payload).select('*').single()
    if (!error && data) {
      row = asFeedbackRow(data)
    } else if (error) {
      console.warn('feedback api: session insert failed', error.message)
    }
  }

  if (!row) {
    const emailed = await sendFeedbackFallbackEmail({
      message,
      pageUrl: pageUrl || '/',
      userId: user?.id ?? null,
    })
    if (emailed) {
      return NextResponse.json({
        ok: true,
        savedViaEmail: true,
      })
    }
    return NextResponse.json(
      {
        ok: false,
        error:
          'Could not save your feedback. Please try again or email the founder (see link in the widget).',
      },
      { status: 503 },
    )
  }

  const relay = await forwardFeedbackToBackend(row)
  if (!relay.ok && relay.reason === 'missing_env') {
    return NextResponse.json({ ok: true, notifySkipped: true })
  }
  if (!relay.ok) {
    const fail = jsonForForwardFailure(relay)
    return NextResponse.json({
      ok: true,
      notifyFailed: true,
      notifyHint: fail.hint,
      upstreamDetail: fail.upstreamDetail,
    })
  }

  return NextResponse.json({ ok: true })
}
