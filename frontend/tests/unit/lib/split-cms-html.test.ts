import { describe, expect, it } from "vitest";

import {
  listCmsComponents,
  normalizeCmsComponentHtml,
  splitCmsHtml,
} from "@/lib/cms/split-cms-html";

describe("normalizeCmsComponentHtml", () => {
  it("decodes entity-encoded quotes", () => {
    expect(
      normalizeCmsComponentHtml(
        '<div data-gg-component=&quot;waitlist-form&quot;></div>',
      ),
    ).toBe('<div data-gg-component="waitlist-form"></div>');
  });
});

describe("listCmsComponents", () => {
  it("lists component names in document order", () => {
    const html =
      '<p>a</p><div data-gg-component="waitlist-form"></div><div data-gg-component="waitlist"></div>';
    expect(listCmsComponents(html)).toEqual(["waitlist-form", "waitlist"]);
  });
});

describe("splitCmsHtml", () => {
  it("returns a single html segment when no placeholders exist", () => {
    const html = '<section class="sec"><p>Hello</p></section>';
    expect(splitCmsHtml(html)).toEqual([{ type: "html", content: html }]);
  });

  it("splits around a waitlist placeholder", () => {
    const before = '<section class="sec"><p>Before</p></section>';
    const placeholder = '<div data-gg-component="waitlist"></div>';
    const after = '<section class="sec"><p>After</p></section>';
    const html = `${before}${placeholder}${after}`;

    expect(splitCmsHtml(html)).toEqual([
      { type: "html", content: before },
      { type: "component", name: "waitlist" },
      { type: "html", content: after },
    ]);
  });

  it("supports self-closing placeholder tags", () => {
    const html = '<p>Top</p><section data-gg-component="waitlist" /><p>Bottom</p>';

    expect(splitCmsHtml(html)).toEqual([
      { type: "html", content: "<p>Top</p>" },
      { type: "component", name: "waitlist" },
      { type: "html", content: "<p>Bottom</p>" },
    ]);
  });

  it("supports entity-encoded attributes", () => {
    const html =
      '<div class="wait"><div data-gg-component=&quot;waitlist-form&quot;></div></div>';

    expect(splitCmsHtml(html)).toEqual([
      { type: "html", content: '<div class="wait">' },
      { type: "component", name: "waitlist-form" },
      { type: "html", content: "</div>" },
    ]);
  });
});
