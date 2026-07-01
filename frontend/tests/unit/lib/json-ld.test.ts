import { describe, expect, it } from "vitest";

import { inferCmsPageSchemaType, withPageDates } from "@/lib/cms/json-ld";

const dates = {
  createdAt: "2026-07-01T19:10:54.000Z",
  updatedAt: "2026-07-01T19:11:35.000Z",
};

describe("inferCmsPageSchemaType", () => {
  it("maps known slugs to specific schema types", () => {
    expect(inferCmsPageSchemaType("about")).toBe("AboutPage");
    expect(inferCmsPageSchemaType("authors/sarah-mitchell")).toBe("ProfilePage");
    expect(inferCmsPageSchemaType("contact")).toBe("ContactPage");
    expect(inferCmsPageSchemaType("for-tradeswomen")).toBe("WebPage");
    expect(inferCmsPageSchemaType("terms")).toBe("WebPage");
  });

  it("detects author pages from imported HTML", () => {
    expect(
      inferCmsPageSchemaType("team/sarah", '<div class="author-page">'),
    ).toBe("ProfilePage");
  });
});

describe("withPageDates", () => {
  it("builds an AboutPage when CMS JSON-LD is empty", () => {
    const fallback = {
      name: "About Girl's Girl",
      description: "What Girl's Girl is and who it is for.",
      url: "https://www.girlsgirlhq.com/about",
      schemaType: "AboutPage",
    };

    const result = withPageDates({}, dates.createdAt, dates.updatedAt, fallback);

    expect(result).toMatchObject({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: fallback.name,
      datePublished: dates.createdAt,
      dateModified: dates.updatedAt,
    });
  });

  it("injects dates into an existing ProfilePage node in @graph", () => {
    const result = withPageDates(
      {
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", name: "Girl's Girl" },
          {
            "@type": "ProfilePage",
            name: "Sarah Mitchell",
            url: "https://www.girlsgirlhq.com/authors/sarah-mitchell",
          },
        ],
      },
      dates.createdAt,
      dates.updatedAt,
      {
        name: "Sarah Mitchell",
        description: "Licensed contractor.",
        url: "https://www.girlsgirlhq.com/authors/sarah-mitchell",
        schemaType: "ProfilePage",
      },
    );

    expect(result?.["@graph"]).toEqual(
      expect.arrayContaining([
        { "@type": "Organization", name: "Girl's Girl" },
        expect.objectContaining({
          "@type": "ProfilePage",
          datePublished: dates.createdAt,
          dateModified: dates.updatedAt,
        }),
      ]),
    );
    expect(result).not.toHaveProperty("datePublished");
  });

  it("appends the inferred page node to @graph when no date-bearing node exists", () => {
    const fallback = {
      name: "About Girl's Girl",
      description: "What Girl's Girl is and who it is for.",
      url: "https://www.girlsgirlhq.com/about",
      schemaType: "AboutPage",
    };

    const result = withPageDates(
      {
        "@context": "https://schema.org",
        "@graph": [{ "@type": "Organization", name: "Girl's Girl" }],
      },
      dates.createdAt,
      dates.updatedAt,
      fallback,
    );

    expect(result?.["@graph"]).toEqual(
      expect.arrayContaining([
        { "@type": "Organization", name: "Girl's Girl" },
        expect.objectContaining({
          "@type": "AboutPage",
          name: fallback.name,
          datePublished: dates.createdAt,
          dateModified: dates.updatedAt,
        }),
      ]),
    );
    expect(result).not.toHaveProperty("datePublished");
  });
});
