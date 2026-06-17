/** Parse CMS JSON-LD field; accepts a JSON object only (no script tags). */
export function parseJsonLd(raw: string | null | undefined): Record<string, unknown> | null {
  const trimmed = raw?.trim()
  if (!trimmed) return null

  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>
    }
    return null
  } catch {
    return null
  }
}
