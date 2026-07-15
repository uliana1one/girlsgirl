import type { CollectionConfig } from "payload";
import { revalidatePath, revalidateTag } from "next/cache";

import { cmsPagePreviewUrl } from "@/lib/cms/preview";
import { isLoggedIn, publishedPageRead } from "@/lib/cms/payload-access";
import { CMS_SITEMAP_TAG } from "@/lib/cms/cache-tags";

function revalidatePublishedPage(slug: string | null | undefined) {
  revalidateTag(CMS_SITEMAP_TAG, "max");
  // Next/Vercel sometimes miss one of these for app/sitemap.ts
  revalidatePath("/sitemap.xml");
  revalidatePath("/sitemap");
  if (slug) {
    revalidatePath(`/${slug}`);
    revalidatePath(`/${slug}`, "page");
  }
}

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "_status", "publishedAt", "updatedAt"],
    preview: (doc) => {
      if (!doc?.slug) return null;
      return cmsPagePreviewUrl(doc.slug as string);
    },
    livePreview: {
      url: ({ data }) => {
        if (!data?.slug) return null;
        return cmsPagePreviewUrl(data.slug as string);
      },
    },
    components: {
      edit: {
        editMenuItems: [
          "@/components/cms/admin/pages-edit-menu#PagesEditMenuItems",
        ],
      },
      views: {
        edit: {
          versions: {
            Component:
              "@/components/cms/admin/pages-versions-view#PagesVersionsView",
          },
        },
      },
    },
  },
  access: {
    read: publishedPageRead,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
    readVersions: isLoggedIn,
  },
  versions: {
    maxPerDoc: 25,
    drafts: {
      autosave: {
        interval: 500,
      },
    },
  },
  fields: [
    {
      name: "htmlImport",
      type: "ui",
      admin: {
        components: {
          Field:
            "@/components/cms/admin/pages-html-import#PagesHtmlImportField",
        },
      },
    },
    {
      name: "title",
      type: "text",
      required: true,
    },
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: {
        description:
          "URL path without slash, e.g. terms, authors/sarah-mitchell",
      },
    },
    {
      name: "metaDescription",
      type: "textarea",
    },
    {
      name: "sitemapPriority",
      type: "number",
      defaultValue: 0.7,
      min: 0,
      max: 1,
      admin: {
        description: "Sitemap priority (0–1). Used in sitemap.xml.",
        step: 0.1,
      },
    },
    {
      name: "dateLabel",
      type: "text",
      defaultValue: "Effective date",
      admin: {
        description:
          'Label for publishedAt on the live page, e.g. "Effective date" or "Last reviewed"',
      },
    },
    {
      name: "publishedAt",
      type: "date",
      label: "Published At",
      admin: {
        readOnly: true,
        date: { pickerAppearance: "dayAndTime" },
        description:
          "Set once when the page is first saved. Same value in every version and on the live site.",
      },
    },
    {
      name: "createdAt",
      type: "date",
      admin: {
        hidden: true,
        disableListColumn: true,
        disableListFilter: true,
      },
    },
    {
      name: "html",
      type: "textarea",
      required: true,
      label: "Body (HTML)",
      admin: {
        description:
          'Embed live React widgets with an empty element. Full section: <div data-gg-component="waitlist"></div>. Inside a dark CTA block, replace the fake email input with <div data-gg-component="waitlist-form"></div>.',
      },
    },
    {
      name: "jsonLd",
      type: "textarea",
      label: "Structured data (JSON-LD)",
      admin: {
        description:
          "Optional schema.org JSON object (without <script> tags). Paste @graph blocks for ProfilePage, Article, FAQPage, etc.",
        rows: 14,
      },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data }) => {
        const raw = data?.jsonLd;
        if (typeof raw === "string" && raw.trim()) {
          try {
            JSON.parse(raw);
          } catch {
            throw new Error("Structured data (JSON-LD) must be valid JSON");
          }
        }
        return data;
      },
    ],
    beforeChange: [
      ({ data, originalDoc, operation }) => {
        const preserved =
          (originalDoc?.publishedAt as string | undefined) ||
          (data?.publishedAt as string | undefined);

        if (preserved) {
          data.publishedAt = preserved;
        } else if (operation === "create") {
          data.publishedAt = new Date().toISOString();
        } else if (originalDoc?.createdAt) {
          data.publishedAt = originalDoc.createdAt as string;
        }

        return data;
      },
    ],
    afterChange: [
      ({ doc, previousDoc }) => {
        const isPublished = doc?._status === "published";
        const wasPublished = previousDoc?._status === "published";

        if (isPublished || wasPublished) {
          revalidatePublishedPage(doc?.slug as string | undefined);
        }

        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        if (doc?._status === "published") {
          revalidatePublishedPage(doc?.slug as string | undefined);
        }

        return doc;
      },
    ],
  },
};
