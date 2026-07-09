export const CMS_COMPONENT_ATTR = "data-gg-component";

export type CmsHtmlSegment =
  | { type: "html"; content: string }
  | { type: "component"; name: string };

/** Normalize CMS HTML before matching component placeholders. */
export function normalizeCmsComponentHtml(html: string): string {
  return html
    .replace(/&quot;/gi, '"')
    .replace(/&#34;/g, '"')
    .replace(/&#x22;/gi, '"')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'");
}

// Empty element with data-gg-component, e.g. <div data-gg-component="waitlist"></div>
const COMPONENT_RE =
  /<([a-z][a-z0-9]*)[^>]*\bdata-gg-component=(?:"([^"]+)"|'([^']+)')[^>]*\/?>(?:\s*<\/\1>)?/gi;

export function splitCmsHtml(html: string): CmsHtmlSegment[] {
  const normalized = normalizeCmsComponentHtml(html);

  if (!normalized.includes(CMS_COMPONENT_ATTR)) {
    return [{ type: "html", content: normalized }];
  }

  const segments: CmsHtmlSegment[] = [];
  let lastIndex = 0;

  for (const match of normalized.matchAll(COMPONENT_RE)) {
    const index = match.index ?? 0;

    if (index > lastIndex) {
      const chunk = normalized.slice(lastIndex, index);
      if (chunk) segments.push({ type: "html", content: chunk });
    }

    const name = (match[2] ?? match[3] ?? "").trim();
    if (name) segments.push({ type: "component", name });
    lastIndex = index + match[0].length;
  }

  if (lastIndex < normalized.length) {
    const tail = normalized.slice(lastIndex);
    if (tail) segments.push({ type: "html", content: tail });
  }

  return segments.length > 0 ? segments : [{ type: "html", content: normalized }];
}

export function listCmsComponents(html: string): string[] {
  const normalized = normalizeCmsComponentHtml(html);
  const names: string[] = [];

  for (const match of normalized.matchAll(COMPONENT_RE)) {
    const name = (match[2] ?? match[3] ?? "").trim();
    if (name) names.push(name);
  }

  return names;
}
