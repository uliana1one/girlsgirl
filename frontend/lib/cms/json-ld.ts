/** Schema.org types that support datePublished / dateModified on page-like entities. */
const DATE_BEARING_SCHEMA_TYPES = new Set([
  // WebPage family
  "WebPage",
  "AboutPage",
  "ProfilePage",
  "ContactPage",
  "FAQPage",
  "QAPage",
  "CollectionPage",
  "ItemPage",
  "SearchResultsPage",
  "CheckoutPage",
  "MedicalWebPage",
  // Article family
  "Article",
  "BlogPosting",
  "NewsArticle",
  "TechArticle",
  "ScholarlyArticle",
  "Report",
  "SocialMediaPosting",
]);

const DEFAULT_SCHEMA_TYPE = "WebPage";

export type PageJsonLdFallback = {
  name: string;
  description: string;
  url: string;
  schemaType?: string;
};

/** Infer schema.org @type for CMS pages when JSON-LD is not provided in admin. */
export function inferCmsPageSchemaType(slug: string, html = ""): string {
  const normalized = slug.replace(/^\/+|\/+$/g, "").toLowerCase();

  if (normalized === "about") return "AboutPage";
  if (normalized.startsWith("authors/")) return "ProfilePage";
  if (normalized === "contact") return "ContactPage";
  if (html.includes("author-page")) return "ProfilePage";

  return DEFAULT_SCHEMA_TYPE;
}

function schemaTypes(node: Record<string, unknown>): string[] {
  const type = node["@type"];
  if (Array.isArray(type)) return type.map(String);
  if (type) return [String(type)];
  return [];
}

function schemaNodeAcceptsDates(node: Record<string, unknown>): boolean {
  return schemaTypes(node).some((entry) => DATE_BEARING_SCHEMA_TYPES.has(entry));
}

function pageDateFields(
  createdAt?: string,
  updatedAt?: string,
): Record<string, string> {
  const dates: Record<string, string> = {};
  if (createdAt) dates.datePublished = createdAt;
  if (updatedAt) dates.dateModified = updatedAt;
  return dates;
}

function resolveSchemaType(fallback?: PageJsonLdFallback): string {
  const candidate = fallback?.schemaType?.trim();
  if (candidate && DATE_BEARING_SCHEMA_TYPES.has(candidate)) return candidate;
  return DEFAULT_SCHEMA_TYPE;
}

function buildPageSchema(
  fallback: PageJsonLdFallback,
  dates: Record<string, string> = {},
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": resolveSchemaType(fallback),
    name: fallback.name,
    description: fallback.description,
    url: fallback.url,
    ...dates,
  };
}

function graphNodeWithoutContext(
  node: Record<string, unknown>,
): Record<string, unknown> {
  const { "@context": _context, ...rest } = node;
  return rest;
}

function hasJsonLdContent(jsonLd: Record<string, unknown> | null): boolean {
  return Boolean(jsonLd && Object.keys(jsonLd).length > 0);
}

function ensureSchemaContext(
  jsonLd: Record<string, unknown>,
): Record<string, unknown> {
  return {
    "@context": jsonLd["@context"] ?? "https://schema.org",
    ...jsonLd,
  };
}

/** Parse CMS JSON-LD field; accepts a JSON object only (no script tags). */
export function parseJsonLd(
  raw: string | null | undefined
): Record<string, unknown> | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      !Array.isArray(parsed)
    ) {
      return parsed as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

/** Merge Payload created/updated timestamps into JSON-LD for Google. */
export function withPageDates(
  jsonLd: Record<string, unknown> | null,
  createdAt?: string,
  updatedAt?: string,
  fallback?: PageJsonLdFallback,
): Record<string, unknown> | null {
  const dates = pageDateFields(createdAt, updatedAt);
  if (Object.keys(dates).length === 0) return jsonLd;

  if (!hasJsonLdContent(jsonLd)) {
    return fallback ? buildPageSchema(fallback, dates) : null;
  }

  const graph = jsonLd!["@graph"];
  if (Array.isArray(graph)) {
    let touched = false;
    const nextGraph = graph.map((node) => {
      if (typeof node !== "object" || node === null || Array.isArray(node)) {
        return node;
      }
      const record = node as Record<string, unknown>;
      if (!schemaNodeAcceptsDates(record)) return record;
      touched = true;
      return { ...record, ...dates };
    });
    if (touched) return ensureSchemaContext({ ...jsonLd, "@graph": nextGraph });

    if (!fallback) {
      return ensureSchemaContext({
        ...jsonLd,
        "@type": resolveSchemaType(),
        ...dates,
      });
    }

    const pageNode = graphNodeWithoutContext(buildPageSchema(fallback, dates));
    return ensureSchemaContext({
      ...jsonLd,
      "@graph": [...graph, pageNode],
    });
  }

  if (schemaNodeAcceptsDates(jsonLd!)) {
    return ensureSchemaContext({ ...jsonLd, ...dates });
  }

  if (fallback) {
    return buildPageSchema(
      {
        ...fallback,
        schemaType: schemaTypes(jsonLd!).find((type) =>
          DATE_BEARING_SCHEMA_TYPES.has(type),
        ) ?? fallback.schemaType,
      },
      dates,
    );
  }

  const existingType = schemaTypes(jsonLd!).find((type) =>
    DATE_BEARING_SCHEMA_TYPES.has(type),
  );

  return ensureSchemaContext({
    ...jsonLd,
    "@type": existingType ?? DEFAULT_SCHEMA_TYPE,
    ...dates,
  });
}
