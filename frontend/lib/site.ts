function normalizeSiteUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/$/, "")
  if (!trimmed) return null

  try {
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    const url = new URL(withProtocol)
    const host = url.hostname
    if (host !== 'localhost' && !host.includes('.')) return null
    return `${url.protocol}//${url.host}`
  } catch {
    return null
  }
}

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) {
    const normalized = normalizeSiteUrl(explicit)
    if (normalized) return normalized
    console.warn(
      `[site] Ignoring invalid NEXT_PUBLIC_SITE_URL="${explicit}" — use a full URL like https://your-domain.vercel.app`,
    )
  }

  const vercel = process.env.VERCEL_URL?.trim()
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`

  return "https://girlsgirlhq.com"
}

export const SITE_URL = resolveSiteUrl()

export const SITE_DOMAIN = new URL(SITE_URL).hostname

/** Brand display name — typographic apostrophe (U+2019), not ASCII U+0027. */
export const SITE_NAME = "Girl\u2019s Girl"
