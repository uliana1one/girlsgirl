import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { LegalPageView } from '@/components/cms/legal-page-view'
import { getCmsPage, getCmsPageSlugs } from '@/lib/cms/pages'
import { createClient } from '@/lib/supabase/server'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  const slugs = await getCmsPageSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const page = await getCmsPage(slug)
  if (!page) return { title: 'Page not found' }
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: { canonical: `/${slug}` },
    openGraph: { title: `${page.title} — Girl's Girl`, description: page.metaDescription },
  }
}

export default async function CmsPageRoute({ params }: PageProps) {
  const { slug } = await params
  const [page, supabase] = await Promise.all([getCmsPage(slug), createClient()])
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!page) notFound()
  return <LegalPageView user={user} page={page} breadcrumbLabel={page.title} />
}
