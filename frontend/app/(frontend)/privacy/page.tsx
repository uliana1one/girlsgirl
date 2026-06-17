import type { Metadata } from 'next'

import { CmsPageRoute, cmsPageMetadata } from '@/components/cms/cms-page-route'

export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata('privacy')
}

export default function PrivacyPage() {
  return <CmsPageRoute slug="privacy" breadcrumbLabel="Privacy Policy" />
}
