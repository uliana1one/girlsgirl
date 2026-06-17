import type { Metadata } from 'next'

import { CmsPageRoute, cmsPageMetadata } from '@/components/cms/cms-page-route'

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata('terms')
}

export default function TermsPage() {
  return <CmsPageRoute slug="terms" breadcrumbLabel="Terms & Conditions" />
}
