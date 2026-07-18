import { draftMode } from "next/headers";
import { unstable_cache } from "next/cache";
import { cache } from "react";

import { SITE_URL } from "@/lib/site";

import { CMS_SITEMAP_TAG } from "./cache-tags";
import { cmsUnavailable, getCms } from "./payload";
import { parseJsonLd, inferCmsPageSchemaType, withPageDates } from "./json-ld";

export { CMS_SITEMAP_TAG } from "./cache-tags";

export interface CmsPage {
  slug: string;
  title: string;
  metaDescription: string;
  dateLabel: string;
  publishedAt?: string;
  updatedAt?: string;
  html: string;
  jsonLd: Record<string, unknown> | null;
}

export function formatCmsDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function hasJsonLdContent(jsonLd: Record<string, unknown> | null): boolean {
  return Boolean(jsonLd && Object.keys(jsonLd).length > 0);
}

export function buildPageJsonLd(page: CmsPage): Record<string, unknown> | null {
  const fallback = {
    name: page.title,
    description: page.metaDescription,
    url: `${SITE_URL}/${page.slug}`,
    schemaType: inferCmsPageSchemaType(page.slug, page.html),
  };
  const hasDates = Boolean(page.publishedAt || page.updatedAt);
  const custom = hasJsonLdContent(page.jsonLd) ? page.jsonLd : null;

  if (!custom && !hasDates) return null;
  if (!custom) {
    return withPageDates(null, page.publishedAt, page.updatedAt, fallback);
  }
  if (!hasDates) return custom;

  return withPageDates(custom, page.publishedAt, page.updatedAt, fallback);
}

const FALLBACK_PAGES: Record<string, CmsPage> = {
  terms: {
    slug: "terms",
    title: "Terms & Conditions",
    metaDescription:
      "Read the Terms & Conditions governing use of the Girl's Girl platform — eligibility, acceptable use, provider obligations, and your rights.",
    dateLabel: "Effective date",
    html: `<section class="space-y-4"><h2 class="text-xl font-semibold">1. Acceptance</h2><p class="text-muted-foreground">By creating an account on Girl's Girl ("Platform") you agree to these Terms. If you do not agree, do not use the Platform.</p></section>`,
    jsonLd: null,
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    metaDescription:
      "How Girl's Girl collects, uses, and protects your personal data. Covers data processors, retention periods, and your rights under GDPR and CCPA.",
    dateLabel: "Effective date",
    html: `<p class="text-muted-foreground">Privacy policy content is managed in Payload CMS at /cms.</p>`,
    jsonLd: null,
  },
  cookies: {
    slug: "cookies",
    title: "Cookie Policy",
    metaDescription:
      "Girl's Girl cookie policy: what cookies we use, why, and how to control them.",
    dateLabel: "Effective date",
    html: `<p class="text-muted-foreground">Cookie policy content is managed in Payload CMS at /cms.</p>`,
    jsonLd: null,
  },
  accessibility: {
    slug: "accessibility",
    title: "Accessibility Statement",
    metaDescription:
      "Girl's Girl accessibility statement: our WCAG 2.1 AA commitment.",
    dateLabel: "Last reviewed",
    html: `<p class="text-muted-foreground">Accessibility statement content is managed in Payload CMS at /cms.</p>`,
    jsonLd: null,
  },
};

const STATIC_PAGE_ROUTES = new Set([
  "terms",
  "privacy",
  "cookies",
  "accessibility",
]);

function cmsDateLines(
  dateLabel: string,
  publishedAt?: string,
  updatedAt?: string,
): string[] {
  const label = dateLabel.trim() || "Effective date";
  const lines: string[] = [];
  if (publishedAt) lines.push(`${label}: ${formatCmsDisplayDate(publishedAt)}`);
  if (updatedAt && updatedAt !== publishedAt) {
    lines.push(`Last updated: ${formatCmsDisplayDate(updatedAt)}`);
  }
  return lines;
}

/** Replace hardcoded dates in imported gg HTML with Payload timestamps. */
export function applyCmsDatesToHtml(
  html: string,
  dateLabel: string,
  publishedAt?: string,
  updatedAt?: string,
): string {
  const lines = cmsDateLines(dateLabel, publishedAt, updatedAt);
  if (lines.length === 0) return html;
  const replacement = lines.join(" · ");
  return html
    .replace(/Last updated:\s*[^<\n]+/gi, replacement)
    .replace(/Last reviewed:\s*[^<\n]+/gi, replacement)
    .replace(/Effective date:\s*[^<\n]+/gi, replacement);
}

function mapPageDoc(doc: Record<string, unknown>): CmsPage {
  return {
    slug: doc.slug as string,
    title: doc.title as string,
    metaDescription: (doc.metaDescription as string) ?? "",
    dateLabel: (doc.dateLabel as string) ?? "Effective date",
    publishedAt: (doc.publishedAt as string) || undefined,
    updatedAt: (doc.updatedAt as string) || undefined,
    html: doc.html as string,
    jsonLd: parseJsonLd(doc.jsonLd as string | undefined),
  };
}

async function isDraftPreview(): Promise<boolean> {
  const { isEnabled } = await draftMode();
  return isEnabled;
}

const DEFAULT_SITEMAP_PRIORITY = 0.7;

function normalizeSitemapPriority(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_SITEMAP_PRIORITY;
  }
  return Math.min(1, Math.max(0, value));
}

const fetchPublishedPagesForSitemap = unstable_cache(
  async () => {
    try {
      const cms = await getCms();
      const { docs } = await cms.find({
        collection: "pages",
        limit: 500,
        pagination: false,
        draft: false,
        overrideAccess: true,
        where: { _status: { equals: "published" } },
      });
      return docs
        .map((doc) => ({
          slug: doc.slug as string,
          priority: normalizeSitemapPriority(doc.sitemapPriority),
          updatedAt:
            (doc.updatedAt as string) ??
            (doc.publishedAt as string) ??
            new Date().toISOString(),
        }))
        .filter((page) => page.slug && !STATIC_PAGE_ROUTES.has(page.slug));
    } catch (error) {
      if (cmsUnavailable(error)) return [];
      console.error("[cms] pages for sitemap:", error);
      return [];
    }
  },
  [CMS_SITEMAP_TAG],
  { tags: [CMS_SITEMAP_TAG], revalidate: 300 },
);

export const getPublishedPagesForSitemap = cache(async () => {
  return fetchPublishedPagesForSitemap();
});

export const getCmsPageSlugs = cache(async (): Promise<string[]> => {
  const pages = await getPublishedPagesForSitemap();
  return pages.map((page) => page.slug);
});

export const getCmsPage = cache(
  async (slug: string): Promise<CmsPage | null> => {
    const draft = await isDraftPreview();

    try {
      const cms = await getCms();
      const { docs } = await cms.find({
        collection: "pages",
        where: { slug: { equals: slug } },
        limit: 1,
        draft,
        overrideAccess: draft,
      });
      const doc = docs[0];
      if (!doc) return draft ? null : FALLBACK_PAGES[slug] ?? null;
      return mapPageDoc(doc as unknown as Record<string, unknown>);
    } catch (error) {
      if (cmsUnavailable(error)) return FALLBACK_PAGES[slug] ?? null;
      console.error(`[cms] page ${slug}:`, error);
      return draft ? null : FALLBACK_PAGES[slug] ?? null;
    }
  }
);
