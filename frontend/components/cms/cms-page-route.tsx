import { draftMode } from "next/headers";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LegalPageView } from "@/components/cms/legal-page-view";
import { RefreshRouteOnSave } from "@/components/cms/refresh-route-on-save";
import { getCmsPage } from "@/lib/cms/pages";
import { createClient } from "@/lib/supabase/server";

type CmsPageRouteProps = {
  slug: string;
};

const DEFAULT_OG_IMAGE = "/gg_og.png";

export async function cmsPageMetadata(slug: string): Promise<Metadata> {
  const { isEnabled: isDraft } = await draftMode();
  const page = await getCmsPage(slug);
  if (!page) return { title: "Page not found" };

  return {
    title: page.title,
    description: page.metaDescription,
    alternates: { canonical: `/${slug}` },
    openGraph: {
      title: `${page.title}`,
      description: page.metaDescription,
      images: [DEFAULT_OG_IMAGE],
      ...(page.publishedAt ? { publishedTime: page.publishedAt } : {}),
      ...(page.updatedAt ? { modifiedTime: page.updatedAt } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.title}`,
      description: page.metaDescription,
      images: [DEFAULT_OG_IMAGE],
    },
    robots: isDraft ? { index: false, follow: false } : undefined,
  };
}

export async function CmsPageRoute({ slug }: CmsPageRouteProps) {
  const { isEnabled: isDraft } = await draftMode();
  const [page, supabase] = await Promise.all([
    getCmsPage(slug),
    createClient(),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!page) notFound();

  return (
    <>
      <RefreshRouteOnSave />
      <LegalPageView user={user} page={page} isDraftPreview={isDraft} />
    </>
  );
}
