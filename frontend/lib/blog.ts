import { createClient } from "@/lib/supabase/server"

export type { Post, PostMeta } from "@/lib/cms/blog"
export { getAllPostMeta, getPost, getPublishedPostsForSitemap } from "@/lib/cms/blog"
