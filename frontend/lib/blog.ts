import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { marked } from "marked"

export interface PostMeta {
  slug: string
  title: string
  description: string
  date: string
  author: string
}

export interface Post extends PostMeta {
  html: string
}

const BLOG_DIR = path.join(process.cwd(), "content", "blog")

export function getAllPostMeta(): PostMeta[] {
  if (!fs.existsSync(BLOG_DIR)) return []

  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"))
    .map((filename) => {
      const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf8")
      const { data } = matter(raw)
      return {
        slug: data.slug ?? filename.replace(/\.mdx?$/, ""),
        title: data.title ?? "",
        description: data.description ?? "",
        date: data.date ?? "",
        author: data.author ?? "",
      } satisfies PostMeta
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!fs.existsSync(BLOG_DIR)) return null

  const files = fs.readdirSync(BLOG_DIR).filter(
    (f) => f.endsWith(".md") || f.endsWith(".mdx"),
  )

  for (const filename of files) {
    const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf8")
    const { data, content } = matter(raw)
    const postSlug = data.slug ?? filename.replace(/\.mdx?$/, "")

    if (postSlug === slug) {
      const html = await marked(content)
      return {
        slug: postSlug,
        title: data.title ?? "",
        description: data.description ?? "",
        date: data.date ?? "",
        author: data.author ?? "",
        html,
      }
    }
  }

  return null
}
