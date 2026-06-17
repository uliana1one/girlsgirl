import type { Metadata } from 'next'

import { CmsPageRoute, cmsPageMetadata } from '@/components/cms/cms-page-route'

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata('cookies')
}

export default function CookiesPage() {
  return <CmsPageRoute slug="cookies" breadcrumbLabel="Cookie Policy" />
}
