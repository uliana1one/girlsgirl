const DATE_BEARING_SCHEMA_TYPES = new Set([
  "WebPage",
  "Article",
  "ProfilePage",
  "BlogPosting",
  "NewsArticle",
]);

function schemaNodeAcceptsDates(node: Record<string, unknown>): boolean {
  const type = node["@type"];
  const types = Array.isArray(type) ? type : type ? [type] : [];
  return types.some((entry) =>
    DATE_BEARING_SCHEMA_TYPES.has(String(entry)),
  );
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
): Record<string, unknown> | null {
  const dates = pageDateFields(createdAt, updatedAt);
  if (Object.keys(dates).length === 0) return jsonLd;

  if (!jsonLd) return dates;

  const graph = jsonLd["@graph"];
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
    if (touched) return { ...jsonLd, "@graph": nextGraph };
  }

  if (schemaNodeAcceptsDates(jsonLd)) {
    return { ...jsonLd, ...dates };
  }

  return { ...jsonLd, ...dates };
}
