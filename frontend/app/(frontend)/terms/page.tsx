import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getCmsPage } from "@/lib/cms/pages"
import { LegalPageView } from "@/components/cms/legal-page-view"

export async function generateMetadata(): Promise<Metadata> {
  const page = await getCmsPage("terms")
  if (!page) return { title: "Terms & Conditions" }
  return {
    title: page.title,
    description: page.metaDescription,
    alternates: { canonical: "/terms" },
    openGraph: { title: `${page.title} — Girl's Girl`, description: page.metaDescription },
  }
}

export default async function TermsPage() {
  const [page, supabase] = await Promise.all([getCmsPage("terms"), createClient()])
  const { data: { user } } = await supabase.auth.getUser()
  if (!page) notFound()
  return <LegalPageView user={user} page={page} breadcrumbLabel="Terms & Conditions" />
}
