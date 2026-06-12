import type { MetadataRoute } from "next";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app";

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
  const sitemap = `${BASE.replace(/\/$/, "")}/sitemap.xml`;

  return {
    rules: CRAWLER_USER_AGENTS.map((userAgent) => ({
      userAgent,
      disallow: ["/*?"],
      allow: ASSET_ALLOW,
    })),
    sitemap,
  };
}
