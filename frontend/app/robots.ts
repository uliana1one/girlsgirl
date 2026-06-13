import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

// Allow crawlers to load static assets so they can render pages correctly,
// but block nothing else by default — indexing is gated by <meta robots> in layout.tsx.
const ASSET_ALLOW = [
  "/*.js",
  "/*.css",
  "/*.svg",
  "/*.png",
  "/*.avif",
  "/*.webp",
  "/*.jpg",
  "/*.image",
];

// Explicit per-agent rules stop AI training crawlers from scraping content.
// /*? blocks query-string URLs (e.g. /sf?service=plumbing) to prevent duplicate
// index entries for filter variants. Cloudflare AI bot blocking is disabled —
// this list is the single source of truth for bot policy.
const CRAWLER_USER_AGENTS = [
  "*",
  "Amazonbot",
  "Applebot-Extended",
  "Bytespider",
  "CCBot",
  "ClaudeBot",
  "Google-Extended",
  "GPTBot",
  "meta-externalagent",
  "ChatGPT-User",
  "Perplexity-User",
  "PerplexityBot",
  "xAI-Bot",
  "Claude-Web",
  "GensparkBot",
  "NinjaBot",
  "OAI-SearchBot",
  "anthropic-ai",
  "BingBot",
  "Applebot",
  "YouBot",
  "AI2Bot",
  "cohere-ai",
  "ImagesiftBot",
];

export default function robots(): MetadataRoute.Robots {
  const sitemap = `${SITE_URL}/sitemap.xml`;

  return {
    rules: CRAWLER_USER_AGENTS.map((userAgent) => ({
      userAgent,
      disallow: ["/*?"],
      allow: ASSET_ALLOW,
    })),
    sitemap,
  };
}
