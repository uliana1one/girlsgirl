import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { getAllPostMeta } from "@/lib/blog";
import { ArrowRight, CalendarDays, User } from "lucide-react";
import { Breadcrumb } from "@/components/breadcrumb";

const DEFAULT_OG_IMAGE = "/gg_og.png";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Stories, guides, and community updates from Girl's Girl — a women-only services platform connecting clients with verified female professionals.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog — Girl's Girl",
    description: "Stories, guides, and community updates from Girl's Girl.",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog — Girl's Girl",
    description: "Stories, guides, and community updates from Girl's Girl.",
    images: [DEFAULT_OG_IMAGE],
  },
};

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function BlogPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const posts = await getAllPostMeta();

  const base = SITE_URL;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Blog — Girl's Girl",
    description: "Stories, guides, and community updates from Girl's Girl.",
    url: `${base}/blog`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${base}/blog/${post.slug}`,
        name: post.title,
      })),
    },
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavbarWrapper user={user} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <Breadcrumb items={[{ label: "Blog" }]} />
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-foreground">Blog</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Stories, guides, and updates from our community.
          </p>
        </div>

        {posts.length === 0 ? (
          <p className="text-muted-foreground">
            No posts yet — check back soon.
          </p>
        ) : (
          <div className="space-y-8">
            {posts.map((post) => (
              <article
                key={post.slug}
                className="border border-border rounded-2xl p-6 hover:border-primary/30 transition-colors"
              >
                <Link href={`/blog/${post.slug}`} className="group block">
                  <h2 className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-muted-foreground mt-2 line-clamp-2">
                    {post.description}
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                    {post.date && (
                      <span className="flex items-center gap-1">
                        <CalendarDays className="h-3 w-3" />{" "}
                        {formatDate(post.date)}
                      </span>
                    )}
                    {post.author && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" /> {post.author}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1 mt-4 text-sm text-primary font-medium">
                    Read more <ArrowRight className="h-3 w-3" />
                  </span>
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
