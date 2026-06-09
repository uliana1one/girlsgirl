import { createClient } from "@/lib/supabase/server"

export interface PostMeta {
  id: string
  slug: string
  title: string
  description: string
  date: string
  author: string
  published: boolean
}

export interface Post extends PostMeta {
  html: string
  seo_noindex: boolean
}

export async function getAllPostMeta(): Promise<PostMeta[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("blog_posts")
    .select("id, slug, title, description, published_at, created_at, author, published")
    .eq("published", true)
    .order("published_at", { ascending: false })
  return (data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    date: r.published_at ?? r.created_at ?? "",
    author: r.author,
    published: r.published,
  }))
}

export async function getPost(slug: string): Promise<Post | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single()
  if (!data) return null
  return {
    id: data.id,
    slug: data.slug,
    title: data.title,
    description: data.description,
    date: data.published_at ?? data.created_at ?? "",
    author: data.author,
    published: data.published,
    seo_noindex: data.seo_noindex ?? false,
    html: data.content,
  }
}
