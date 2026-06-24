import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { parseStandaloneHtml } from "@/lib/cms/parse-standalone-html";

const DOWNLOADS = path.resolve(
  process.env.HOME ?? "",
  "Downloads/Telegram Desktop"
);

describe("parseStandaloneHtml", () => {
  it("parses author export metadata and body", () => {
    const source = readFileSync(path.join(DOWNLOADS, "gg-author-sarah.html"), "utf8");
    const parsed = parseStandaloneHtml(source);

    expect(parsed.title).toBe(
      "Sarah Mitchell — Licensed Contractor & Home Services Writer"
    );
    expect(parsed.slug).toBe("authors/sarah-mitchell");
    expect(parsed.metaDescription).toContain("licensed general contractor");
    expect(parsed.jsonLd).toContain('"@type": "ProfilePage"');
    expect(parsed.html).toContain('class="wrap"');
    expect(parsed.html).toContain('class="author-name"');
    expect(parsed.html).not.toContain('class="gg-page"');
    expect(parsed.html).not.toContain("<style");
    expect(parsed.html).not.toContain('class="breadcrumb"');
    expect(parsed.html).not.toContain("<header");
    expect(parsed.warnings).toEqual([]);
  });

  it("parses tradeswomen landing export", () => {
    const source = readFileSync(path.join(DOWNLOADS, "gg-for-tradeswomen.html"), "utf8");
    const parsed = parseStandaloneHtml(source);

    expect(parsed.slug).toBe("join-as-provider");
    expect(parsed.title).toContain("Tradesperson");
    expect(parsed.html).toContain('class="wrap"');
    expect(parsed.html).not.toContain('class="gg-page"');
    expect(parsed.html.length).toBeGreaterThan(10_000);
    expect(parsed.warnings).toEqual([]);
  });

  it("wraps legal pages without author-page wrapper", () => {
    const source = `<!DOCTYPE html><html><head>
      <title>Privacy Policy | Girl's Girl</title>
      <link rel="canonical" href="https://girlsgirl.com/privacy"/>
      <meta name="description" content="Privacy policy"/>
    </head><body><main><h2>Privacy</h2><p>We respect your data.</p></main></body></html>`;

    const parsed = parseStandaloneHtml(source);

    expect(parsed.title).toBe("Privacy Policy");
    expect(parsed.slug).toBe("privacy");
    expect(parsed.html).toBe('<h2>Privacy</h2><p>We respect your data.</p>')
    expect(parsed.html).not.toContain("author-page");
  });
});
