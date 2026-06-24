import { cache } from "react";

import { cmsUnavailable, getCms } from "./payload";

export interface PostMeta {
  id: string;
  slug: string;
  title: string;
  description: string;
  date: string;
  author: string;
  published: boolean;
}

export interface Post extends PostMeta {
  html: string;
  seo_noindex: boolean;
}

function mapPostMeta(doc: Record<string, unknown>): PostMeta {
  return {
    id: String(doc.id),
    slug: doc.slug as string,
    title: doc.title as string,
    description: (doc.description as string) ?? "",
    date: (doc.publishedAt as string) ?? (doc.createdAt as string) ?? "",
    author: (doc.author as string) ?? "Girl's Girl",
    published: Boolean(doc.published),
  };
}

function mapPost(doc: Record<string, unknown>): Post {
  return {
    ...mapPostMeta(doc),
    html: doc.html as string,
    seo_noindex: Boolean(doc.seoNoindex),
  };
}

export const getAllPostMeta = cache(async (): Promise<PostMeta[]> => {
  try {
    const cms = await getCms();
    const { docs } = await cms.find({
      collection: "posts",
      where: { published: { equals: true } },
      sort: "-publishedAt",
      limit: 100,
    });
    return docs.map((d) =>
      mapPostMeta(d as unknown as Record<string, unknown>)
    );
  } catch (error) {
    if (cmsUnavailable(error)) return [];
    console.error("[cms] posts list:", error);
    return [];
  }
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  try {
    const cms = await getCms();
    const { docs } = await cms.find({
      collection: "posts",
      where: {
        and: [{ slug: { equals: slug } }, { published: { equals: true } }],
      },
      limit: 1,
    });
    const doc = docs[0];
    return doc ? mapPost(doc as unknown as Record<string, unknown>) : null;
  } catch (error) {
    if (cmsUnavailable(error)) return null;
    console.error(`[cms] post ${slug}:`, error);
    return null;
  }
});

export const getPublishedPostsForSitemap = cache(async () => {
  try {
    const cms = await getCms();
    const { docs } = await cms.find({
      collection: "posts",
      where: {
        and: [
          { published: { equals: true } },
          { seoNoindex: { equals: false } },
        ],
      },
      limit: 500,
    });
    return docs.map((d) => ({
      slug: d.slug as string,
      updatedAt:
        (d.updatedAt as string) ??
        (d.publishedAt as string) ??
        new Date().toISOString(),
    }));
  } catch {
    return [];
  }
});
