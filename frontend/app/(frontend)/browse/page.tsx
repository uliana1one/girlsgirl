import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { FeedbackWidget } from "@/components/feedback-widget"
import { BrowsingSpaceContent } from "@/components/browse/BrowsingSpaceContent"
import { Breadcrumb } from "@/components/breadcrumb"

export const metadata: Metadata = {
  title: "Browse",
  robots: { index: false, follow: false },
}

export default async function BrowsePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login?next=/browse")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, is_provider, verification_status")
    .eq("id", user.id)
    .single()

  // Fetch verified providers (RLS policy allows this for authenticated users)
  const { data: providers } = await supabase
    .from("profiles")
    .select("id, full_name, provider_skills, provider_description, provider_city, verification_status")
    .eq("is_provider", true)
    .eq("verification_status", "verified")
    .order("full_name", { ascending: true })

  // Fetch open requests (pending/published) — excludes user's own requests to keep browsing relevant
  const { data: openRequests } = await supabase
    .from("requests")
    .select("id, title, description, city, budget, status, created_at")
    .in("status", ["pending", "published"])
    .neq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar user={user} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-4">
          <Breadcrumb items={[{ label: "Browse" }]} />
        </div>
        <BrowsingSpaceContent
          userId={user.id}
          isProvider={profile?.is_provider ?? false}
          isVerifiedProvider={profile?.is_provider === true && profile?.verification_status === "verified"}
          providers={providers || []}
          openRequests={openRequests || []}
        />
      </main>

      <FeedbackWidget />
    </div>
  )
}
