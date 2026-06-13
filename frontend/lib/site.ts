export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://girlsgirlhq.com"

export const SITE_DOMAIN = new URL(SITE_URL).hostname
