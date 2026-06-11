import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  // Domain is being migrated — disallow all crawlers until the new domain is live.
  return {
    rules: [{ userAgent: "*", disallow: ["/"] }],
  }
}
