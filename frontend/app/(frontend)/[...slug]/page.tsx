import type { Metadata } from 'next'

import { CmsPageRoute, cmsPageMetadata } from '@/components/cms/cms-page-route'

type PageProps = {
  params: Promise<{ slug: string[] }>
}

function cmsSlugFromParams(slug: string[] | undefined): string {
  return slug?.join('/') ?? ''
}

export async function generateStaticParams() {
  const { getCmsPageSlugs } = await import('@/lib/cms/pages')
  const slugs = await getCmsPageSlugs()
  return slugs.map((slug) => ({ slug: slug.split('/') }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  return cmsPageMetadata(cmsSlugFromParams(slug))
}

export default async function DynamicCmsPage({ params }: PageProps) {
  const { slug } = await params
  return <CmsPageRoute slug={cmsSlugFromParams(slug)} />
}
