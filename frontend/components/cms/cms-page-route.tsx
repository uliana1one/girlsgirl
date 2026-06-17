import { draftMode } from 'next/headers'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegalPageView } from '@/components/cms/legal-page-view'
import { RefreshRouteOnSave } from '@/components/cms/refresh-route-on-save'
import { getCmsPage } from '@/lib/cms/pages'
import { createClient } from '@/lib/supabase/server'

type CmsPageRouteProps = {
  slug: string
  breadcrumbLabel?: string
}

export async function cmsPageMetadata(slug: string): Promise<Metadata> {
  const { isEnabled: isDraft } = await draftMode()
  const page = await getCmsPage(slug)
  if (!page) return { title: 'Page not found' }

  return {
    title: page.title,
    description: page.metaDescription,
    alternates: { canonical: `/${slug}` },
    openGraph: { title: `${page.title} — Girl's Girl`, description: page.metaDescription },
    robots: isDraft ? { index: false, follow: false } : undefined,
  }
}

export async function CmsPageRoute({ slug, breadcrumbLabel }: CmsPageRouteProps) {
  const { isEnabled: isDraft } = await draftMode()
  const [page, supabase] = await Promise.all([getCmsPage(slug), createClient()])
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!page) notFound()

  return (
    <>
      <RefreshRouteOnSave />
      <LegalPageView
        user={user}
        page={page}
        breadcrumbLabel={breadcrumbLabel ?? page.title}
        isDraftPreview={isDraft}
      />
    </>
  )
}
