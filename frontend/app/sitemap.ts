import type { MetadataRoute } from "next";

import { getPublishedPagesForSitemap } from "@/lib/cms/pages";
import { getPublishedPostsForSitemap } from "@/lib/blog"
import { SITE_URL } from "@/lib/site"

const BASE = SITE_URL;

/** Formats a Date as `2025-08-15T10:05:34+00:00` — Next.js passes strings through as-is. */
const fmt = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "+00:00");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = fmt(new Date());
  // Legal pages last updated at launch; bump this when content changes.
  const legal = fmt(new Date("2026-06-05"));

  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    {
      url: `${BASE}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE}/sf`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${BASE}/terms`,
      lastModified: legal,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE}/privacy`,
      lastModified: legal,
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${BASE}/cookies`,
      lastModified: legal,
      changeFrequency: "monthly",
      priority: 0.2,
    },
    {
      url: `${BASE}/accessibility`,
      lastModified: legal,
      changeFrequency: "monthly",
      priority: 0.2,
    },
  ];

  const posts = await getPublishedPostsForSitemap()
  const postEntries = posts.map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: fmt(new Date(post.updatedAt)),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const cmsPages = await getPublishedPagesForSitemap()
  const cmsEntries = cmsPages.map((page) => ({
    url: `${BASE}/${page.slug}`,
    lastModified: fmt(new Date(page.updatedAt)),
    changeFrequency: "monthly" as const,
    priority: page.priority,
  }));

  return [...staticPages, ...postEntries, ...cmsEntries];
}
