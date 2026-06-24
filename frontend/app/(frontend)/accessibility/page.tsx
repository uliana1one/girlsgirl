import type { Metadata } from 'next'

import { CmsPageRoute, cmsPageMetadata } from '@/components/cms/cms-page-route'

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata('accessibility')
}

export default function AccessibilityPage() {
  return <CmsPageRoute slug="accessibility" breadcrumbLabel="Accessibility Statement" />
}
