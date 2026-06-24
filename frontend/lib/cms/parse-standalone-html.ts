export type ParsedStandaloneHtmlPage = {
  title: string
  slug: string
  metaDescription: string
  html: string
  jsonLd: string
  warnings: string[]
}

const TITLE_SUFFIX_RE = /\s*[|–—-]\s*Girl'?s Girl.*$/i

function getDomParser(): DOMParser | null {
  if (typeof DOMParser === 'undefined') return null
  return new DOMParser()
}

function textContent(el: Element | null | undefined): string {
  return el?.textContent?.trim() ?? ''
}

function slugFromCanonical(href: string | null | undefined): string | null {
  if (!href?.trim()) return null
  try {
    const url = new URL(href, 'https://example.com')
    return url.pathname.replace(/^\/+|\/+$/g, '')
  } catch {
    const path = href.replace(/^https?:\/\/[^/]+/i, '')
    return path.replace(/^\/+|\/+$/g, '') || null
  }
}

function cleanTitle(raw: string): string {
  return raw.trim().replace(TITLE_SUFFIX_RE, '').trim()
}

function formatJsonLd(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  return JSON.stringify(JSON.parse(trimmed), null, 2)
}

function transformMainHtml(mainHtml: string, doc: Document): string {
  const container = doc.createElement('div')
  container.innerHTML = mainHtml

  container.querySelectorAll('style').forEach((node) => node.remove())
  container.querySelectorAll('nav.breadcrumb, header, footer').forEach((node) => node.remove())

  return container.innerHTML.trim()
}

function extractMainHtml(doc: Document): string {
  const main = doc.querySelector('main')
  if (main) return main.innerHTML.trim()

  const body = doc.body
  if (!body) return ''

  const clone = body.cloneNode(true) as HTMLElement
  clone.querySelectorAll('header, footer, script').forEach((node) => node.remove())
  return clone.innerHTML.trim()
}

/**
 * Parse a standalone marketing HTML export into CMS Pages fields.
 * Expects optional <head> metadata, JSON-LD script, and <main> body content.
 */
export function parseStandaloneHtml(
  source: string,
  options?: { defaultSlug?: string },
): ParsedStandaloneHtmlPage {
  const warnings: string[] = []
  const parser = getDomParser()

  if (!parser) {
    throw new Error('HTML parser is not available in this environment')
  }

  const doc = parser.parseFromString(source, 'text/html')

  const title = cleanTitle(textContent(doc.querySelector('title')))
  if (!title) warnings.push('Missing <title>; fill Title manually.')

  const metaDescription =
    doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? ''

  const canonicalSlug = slugFromCanonical(
    doc.querySelector('link[rel="canonical"]')?.getAttribute('href'),
  )
  const slug = canonicalSlug || options?.defaultSlug || ''
  if (!slug) warnings.push('Missing canonical URL; fill Slug manually.')

  let jsonLd = ''
  const jsonLdNode = doc.querySelector('script[type="application/ld+json"]')
  if (jsonLdNode) {
    try {
      jsonLd = formatJsonLd(jsonLdNode.textContent ?? '')
    } catch {
      warnings.push('JSON-LD block is not valid JSON; fix Structured data manually.')
    }
  }

  const mainHtml = extractMainHtml(doc)
  if (!mainHtml) {
    warnings.push('No <main> content found.')
  }

  const html = mainHtml ? transformMainHtml(mainHtml, doc) : ''

  return {
    title,
    slug,
    metaDescription,
    html,
    jsonLd,
    warnings,
  }
}
