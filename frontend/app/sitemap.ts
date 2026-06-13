import type { MetadataRoute } from "next";

import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";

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

  // Only include posts that are published and not explicitly marked noindex.
  const supabase = await createClient();
  const { data } = await supabase
    .from("blog_posts")
    .select("slug, updated_at, published_at")
    .eq("published", true)
    .eq("seo_noindex", false);

  const posts = (data ?? []).map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: fmt(
      new Date(post.updated_at ?? post.published_at ?? Date.now())
    ),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...posts];
}
