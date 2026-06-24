import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { FeedbackWidget } from "@/components/feedback-widget"
import { DashboardContent, type MatchedJob, type ClientMatch } from "@/components/dashboard-content"
import { Breadcrumb } from "@/components/breadcrumb"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; preferred_provider_id?: string; preferred_provider_name?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single()

  const { data: requests } = await supabase
    .from("requests")
    .select("id, title, description, city, budget, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  // Providers: fetch jobs they are matched to, joined with client profile
  const { data: matchedJobs } = profile?.is_provider
    ? await supabase
        .from("matches")
        .select(`
          id,
          request_id,
          requests (
            id, title, description, city, budget, status, created_at,
            user_id,
            profiles!requests_user_id_fkey (
              full_name
            )
          )
        `)
        .eq("provider_id", user.id)
        .order("created_at", { ascending: false })
    : { data: null }

  // Clients: for each matched/in_progress/completed request, fetch the assigned provider.
  // Guard against empty .in() array which generates invalid SQL.
  const matchableRequestIds = (requests ?? [])
    .filter(r => ["matched", "scheduled", "in_progress", "completed"].includes(r.status))
    .map(r => r.id)

  const { data: clientMatches } = matchableRequestIds.length > 0
    ? await supabase
        .from("matches")
        .select(`
          request_id,
          profiles!matches_provider_id_fkey (
            full_name,
            provider_skills
          )
        `)
        .in("request_id", matchableRequestIds)
    : { data: [] }

  const params = await searchParams

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar user={user} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-4">
          <Breadcrumb items={[{ label: "Dashboard" }]} />
        </div>
        <DashboardContent
          user={user}
          profile={profile}
          requests={requests || []}
          matchedJobs={(matchedJobs || []) as unknown as MatchedJob[]}
          clientMatches={(clientMatches || []) as unknown as ClientMatch[]}
          initialTab={params.tab}
          preferredProviderId={params.preferred_provider_id}
          preferredProviderName={params.preferred_provider_name ? decodeURIComponent(params.preferred_provider_name) : undefined}
        />
      </main>

      <FeedbackWidget />
    </div>
  )
}
