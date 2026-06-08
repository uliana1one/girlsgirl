import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app"

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/blog", "/blog/", "/terms", "/privacy", "/cookies", "/accessibility"],
        disallow: [
          "/dashboard",
          "/browse",
          "/admin",
          "/auth/",
          "/api/",
          "/cookies/",   // allow canonical /cookies but not sub-paths
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  }
}
