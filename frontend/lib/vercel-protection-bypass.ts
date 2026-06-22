/** Append Vercel Deployment Protection bypass for iframe Live Preview. */
export function appendVercelProtectionBypass(url: string): string {
  const bypass =
    process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim() ??
    process.env.VERCEL_PROTECTION_BYPASS?.trim()

  if (!bypass) return url

  try {
    const parsed = new URL(url)
    parsed.searchParams.set('x-vercel-protection-bypass', bypass)
    parsed.searchParams.set('x-vercel-set-bypass-cookie', 'samesitenone')
    return parsed.toString()
  } catch {
    return url
  }
}
