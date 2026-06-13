import type { MetadataRoute } from "next";

import { createClient } from "@/lib/supabase/server";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app";

/** `2025-08-15T10:05:34+00:00` — Next.js passes strings through as-is. */
const fmt = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, "+00:00");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = fmt(new Date());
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
