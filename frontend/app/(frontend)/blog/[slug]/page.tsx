import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { NavbarWrapper } from "@/components/navbar-wrapper";
import { getPost } from "@/lib/blog";
import { CalendarDays, User } from "lucide-react";
import { Breadcrumb } from "@/components/breadcrumb";

interface Props {
  params: Promise<{ slug: string }>;
}

const DEFAULT_OG_IMAGE = "/gg_og.png";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    ...(post.seo_noindex ? { robots: { index: false, follow: false } } : {}),
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      authors: [post.author],
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [post, supabase] = await Promise.all([getPost(slug), createClient()]);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!post) notFound();

  const base = SITE_URL;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    url: `${base}/blog/${post.slug}`,
    datePublished: post.date,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Girl's Girl" },
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavbarWrapper user={user} />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-12">
        <Breadcrumb
          items={[{ label: "Blog", href: "/blog" }, { label: post.title }]}
        />

        <article className="mt-8">
          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight">
              {post.title}
            </h1>
            <p className="text-muted-foreground mt-3 text-lg">
              {post.description}
            </p>
            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              {post.date && (
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-4 w-4" /> {formatDate(post.date)}
                </span>
              )}
              {post.author && (
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" /> {post.author}
                </span>
              )}
            </div>
          </header>

          <div
            className="prose prose-neutral max-w-none
              prose-headings:font-semibold prose-headings:text-foreground
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-strong:text-foreground prose-strong:font-semibold
              prose-li:text-muted-foreground prose-li:leading-relaxed
              prose-hr:border-border"
            dangerouslySetInnerHTML={{ __html: post.html }}
          />
        </article>
      </main>
    </div>
  );
}
