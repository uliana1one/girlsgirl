import type { MetadataRoute } from "next"

// Domain is being migrated — sitemap is intentionally empty until the new domain is live.
// Restore entries (and remove the noindex default in layout.tsx + robots.ts) when the
// new domain is configured.
export default function sitemap(): MetadataRoute.Sitemap {
  return []
}
