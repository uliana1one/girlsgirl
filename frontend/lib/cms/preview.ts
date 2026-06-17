import { SITE_URL } from '@/lib/site'

export function cmsPagePath(slug: string): string {
  return `/${slug}`
}

/** Opens Next.js draft mode after Payload auth check (Preview + Live Preview). */
export function cmsPagePreviewUrl(slug: string): string {
  const params = new URLSearchParams({
    slug,
    collection: 'pages',
    path: cmsPagePath(slug),
    previewSecret: process.env.PREVIEW_SECRET ?? '',
  })
  return `${SITE_URL}/preview?${params.toString()}`
}
