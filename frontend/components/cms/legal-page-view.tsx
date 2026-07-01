import type { User } from "@supabase/supabase-js";

import { Breadcrumb, type BreadcrumbItem } from "@/components/breadcrumb";
import { CmsRichHtml } from "@/components/cms/cms-rich-html";
import { JsonLdScript } from "@/components/cms/json-ld-script";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { SiteFooter } from "@/components/site-footer";
import { applyCmsDatesToHtml, buildPageJsonLd, formatCmsDisplayDate, type CmsPage } from "@/lib/cms/pages";

interface LegalPageViewProps {
  user: User | null;
  page: CmsPage;
  isDraftPreview?: boolean;
}

const LEGAL_PAGE_SLUGS = new Set([
  "terms",
  "privacy",
  "cookies",
  "accessibility",
]);

function isRichCmsPage(page: CmsPage): boolean {
  // Imported gg HTML never stores `gg-page` on the body (wrapper is added by CmsRichHtml).
  // All marketing/author pages need the rich layout; only legal docs use prose.
  return !LEGAL_PAGE_SLUGS.has(page.slug);
}

function labelFromSlugSegment(segment: string): string {
  const decoded = decodeURIComponent(segment).replace(/[-_]+/g, " ").trim();
  if (!decoded) return segment;
  return decoded
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function breadcrumbItemsForPage(page: CmsPage): BreadcrumbItem[] {
  const segments = page.slug.split("/").filter(Boolean);
  if (segments.length === 0) return [{ label: page.title }];

  return segments.map((segment, index) => {
    const isLast = index === segments.length - 1;
    return {
      label: labelFromSlugSegment(segment),
      href: isLast ? undefined : `/${segments.slice(0, index + 1).join("/")}`,
    };
  });
}

export function LegalPageView({
  user,
  page,
  isDraftPreview = false,
}: LegalPageViewProps) {
  const rich = isRichCmsPage(page);
  const authorPage =
    page.slug.startsWith("authors/") || page.html.includes("author-page");
  const bodyHtml = applyCmsDatesToHtml(
    page.html,
    page.dateLabel,
    page.publishedAt,
    page.updatedAt,
  );
  const pageJsonLd = buildPageJsonLd(page);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {pageJsonLd && <JsonLdScript data={pageJsonLd} />}
      {isDraftPreview && (
        <div
          className="bg-amber-400 text-amber-950 text-center py-2 px-4 text-sm font-medium"
          role="status"
        >
          Draft preview — this version is not visible on the live site until you
          publish.
        </div>
      )}
      <NavbarWrapper user={user} />
      {rich ? (
        <div className="w-full flex-1 py-8 sm:py-10">
          <div className="gg-page">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
              <Breadcrumb items={breadcrumbItemsForPage(page)} />
            </div>
          </div>
          <CmsRichHtml
            html={bodyHtml}
            className={`cms-rich-html gg-page${
              authorPage ? " author-page" : ""
            }`}
          />
        </div>
      ) : (
        <div className="max-w-3xl mx-auto w-full px-4 py-12 space-y-8 flex-1">
          <Breadcrumb items={breadcrumbItemsForPage(page)} />
          <div>
            <h1 className="text-3xl font-bold text-foreground">{page.title}</h1>
            {(page.publishedAt || page.updatedAt) && (
              <div className="text-sm text-muted-foreground mt-2 space-y-0.5">
                {page.publishedAt && (
                  <p>
                    {page.dateLabel}: {formatCmsDisplayDate(page.publishedAt)}
                  </p>
                )}
                {page.updatedAt && page.updatedAt !== page.publishedAt && (
                  <p>Last updated: {formatCmsDisplayDate(page.updatedAt)}</p>
                )}
              </div>
            )}
          </div>
          <div
            className="prose prose-neutral max-w-none space-y-8
            prose-headings:font-semibold prose-headings:text-foreground
            prose-p:text-muted-foreground prose-a:text-primary prose-a:underline
            prose-li:text-muted-foreground prose-strong:text-foreground"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </div>
      )}
      <SiteFooter />
    </div>
  );
}
