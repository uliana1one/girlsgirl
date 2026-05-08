function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Last resort when feedback cannot be inserted into Supabase (same Resend API as backend mailer).
 * Set RESEND_API_KEY and ADMIN_EMAIL on the Next.js host (e.g. Vercel).
 */
export async function sendFeedbackFallbackEmail(args: {
  message: string
  pageUrl: string
  userId: string | null
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const to = process.env.ADMIN_EMAIL?.trim()
  if (!apiKey || !to) {
    console.warn('feedback-fallback-email: missing RESEND_API_KEY or ADMIN_EMAIL')
    return false
  }

  const from = process.env.RESEND_FROM?.trim() || to
  const subject = 'New feedback (database unavailable)'
  let html = `<p>${esc(args.message)}</p>`
  if (args.pageUrl) {
    html += `<p>Page: <code>${esc(args.pageUrl)}</code></p>`
  }
  if (args.userId) {
    html += `<p>User id: <code>${esc(args.userId)}</code></p>`
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
      }),
    })
    if (!res.ok) {
      const text = await res.text()
      console.error('feedback-fallback-email: Resend error', res.status, text)
      return false
    }
    console.info('feedback-fallback-email: sent ok')
    return true
  } catch (e) {
    console.error('feedback-fallback-email: fetch failed', e)
    return false
  }
}
