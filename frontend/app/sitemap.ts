import type { MetadataRoute } from "next"
import { getAllPostMeta } from "@/lib/blog"

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app"

const STATIC_PAGES: MetadataRoute.Sitemap = [
  {
    url: BASE,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 1.0,
  },
  {
    url: `${BASE}/blog`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  },
  {
    url: `${BASE}/terms`,
    lastModified: new Date("2026-06-05"),
    changeFrequency: "monthly",
    priority: 0.3,
  },
  {
    url: `${BASE}/privacy`,
    lastModified: new Date("2026-06-05"),
    changeFrequency: "monthly",
    priority: 0.3,
  },
  {
    url: `${BASE}/cookies`,
    lastModified: new Date("2026-06-05"),
    changeFrequency: "monthly",
    priority: 0.2,
  },
  {
    url: `${BASE}/accessibility`,
    lastModified: new Date("2026-06-05"),
    changeFrequency: "monthly",
    priority: 0.2,
  },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await getAllPostMeta()).map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }))

  return [...STATIC_PAGES, ...posts]
}
