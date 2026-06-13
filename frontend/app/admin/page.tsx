import type { Metadata } from "next"
import { redirect } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Navbar } from "@/components/navbar"
import { Breadcrumb } from "@/components/breadcrumb"
import { Button } from "@/components/ui/button"
import { approveUser, rejectUser, assignProvider, upsertContent, createPost, updatePost, deletePost } from "./actions"
import { BlogEditor } from "@/components/admin/BlogEditor"
import {
  Shield,
  Users,
  FileText,
  CheckCircle,
  XCircle,
  UserCheck,
  ClipboardList,
  Type,
  MapPin,
  DollarSign,
  CalendarDays,
  BookOpen,
  PlusCircle,
  Pencil,
  Trash2,
  Globe,
  EyeOff,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
}

// ─── helpers ────────────────────────────────────────────────────────────────

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

async function getVideoUrl(
  client: Awaited<ReturnType<typeof createClient>>,
  path: string | null
): Promise<string | null> {
  if (!path) return null
  try {
    const { data } = await client.storage
      .from("verifications")
      .createSignedUrl(path, 3600)
    return data?.signedUrl ?? null
  } catch {
    return null
  }
}

// ─── stat card ───────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: number
  icon: React.ElementType
  accent?: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-4 flex items-center gap-3 ${accent ? "border-primary/30 bg-primary/5" : "border-border bg-card"}`}
    >
      <Icon className={`h-5 w-5 shrink-0 ${accent ? "text-primary" : "text-muted-foreground"}`} />
      <div>
        <p className="text-2xl font-bold text-foreground leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
    </div>
  )
}

// ─── tab link ────────────────────────────────────────────────────────────────

function TabLink({
  href,
  active,
  children,
  badge,
}: {
  href: string
  active: boolean
  children: React.ReactNode
  badge?: number
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
        active
          ? "border-primary text-primary"
          : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
      {badge !== undefined && badge > 0 && (
        <span className="inline-flex items-center justify-center h-4 min-w-4 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold">
          {badge}
        </span>
      )}
    </Link>
  )
}

// ─── page ────────────────────────────────────────────────────────────────────

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; blog_mode?: string; blog_edit?: string }>
}) {
  // Auth
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?next=/admin")

  const { data: selfProfile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single()
  if (!selfProfile?.is_admin) redirect("/dashboard")

  const params = await searchParams
  const tab = params.tab ?? "users"
  const blogMode = params.blog_mode
  const blogEditId = params.blog_edit

  // ── Fetch all data (RLS policies in 0020 grant is_admin() users full access) ─

  const [pendingRes, allUsersRes, requestsRes, providersRes, contentRes, analyticsRes, blogRes] =
    await Promise.allSettled([
      supabase
        .from("profiles")
        .select("id, full_name, verification_words, verification_video_path, created_at")
        .eq("verification_status", "pending")
        .order("created_at", { ascending: true }),
      supabase
        .from("profiles")
        .select("id, full_name, verification_status, is_provider, is_admin, created_at")
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("requests")
        .select("id, user_id, title, description, city, budget, status, created_at")
        .in("status", ["pending", "published"])
        .order("created_at", { ascending: false }),
      supabase
        .from("profiles")
        .select("id, full_name, provider_city, provider_skills")
        .eq("is_provider", true)
        .eq("verification_status", "verified")
        .order("full_name", { ascending: true }),
      supabase.from("site_content").select("key, value"),
      supabase.from("analytics_events").select("event_name", { count: "exact", head: true }),
      supabase
        .from("blog_posts")
        .select("id, slug, title, description, author, reviewer, content, published, seo_noindex, version, scheduled_at, published_at, created_at")
        .order("created_at", { ascending: false }),
    ])

  const r = <T,>(res: PromiseSettledResult<{ data: T | null; error: unknown }>) =>
    res.status === "fulfilled" ? res.value : { data: null, error: res.reason }
  const rCount = (res: PromiseSettledResult<{ count: number | null; error: unknown }>) =>
    res.status === "fulfilled" ? res.value : { count: null, error: res.reason }

  const pending    = r(pendingRes).data    ?? []
  const allUsers   = r(allUsersRes).data   ?? []
  const requests   = r(requestsRes).data   ?? []
  const providers  = r(providersRes).data  ?? []
  const contentRows = (r(contentRes).data  ?? []) as { key: string; value: string }[]
  const totalEvents = rCount(analyticsRes as PromiseSettledResult<{ count: number | null; error: unknown }>).count ?? 0
  const blogPosts  = (r(blogRes).data      ?? []) as {
    id: string; slug: string; title: string; description: string
    author: string; reviewer: string | null; content: string
    published: boolean; seo_noindex: boolean
    version: string; scheduled_at: string | null
    published_at: string | null; created_at: string
  }[]
  const blogEditPost = blogEditId ? blogPosts.find((p) => p.id === blogEditId) ?? null : null

  // Surface query errors so misconfiguration is visible rather than silent empty tables
  const usersError   = r(pendingRes).error ?? r(allUsersRes).error
  const requestsError = r(requestsRes).error
  const contentError  = r(contentRes).error

  // Generate signed video URLs for pending profiles
  const pendingWithVideos = await Promise.all(
    pending.map(async (p) => ({
      ...p,
      videoUrl: await getVideoUrl(supabase, p.verification_video_path),
    }))
  )

  // ── Render ──────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar user={user} />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-8">
        <Breadcrumb items={[{ label: "Admin" }]} />

        <div className="mt-6 mb-8">
          <h1 className="text-2xl font-bold text-foreground">Admin Console</h1>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
            <StatCard
              icon={UserCheck}
              label="Pending verifications"
              value={pending.length}
              accent={pending.length > 0}
            />
            <StatCard icon={ClipboardList} label="Open requests" value={requests.length} />
            <StatCard icon={Shield} label="Verified providers" value={providers.length} />
            <StatCard icon={Users} label="Analytics events" value={totalEvents} />
          </div>
        </div>

        {/* Tab nav */}
        <div className="flex border-b border-border mb-8">
          <TabLink href="/admin?tab=users" active={tab === "users"} badge={pending.length}>
            <Users className="h-4 w-4" /> Users
          </TabLink>
          <TabLink href="/admin?tab=requests" active={tab === "requests"} badge={requests.length}>
            <ClipboardList className="h-4 w-4" /> Requests
          </TabLink>
          <TabLink href="/admin?tab=content" active={tab === "content"}>
            <Type className="h-4 w-4" /> Content
          </TabLink>
          <TabLink href="/admin?tab=blog" active={tab === "blog"} badge={blogPosts.filter(p => !p.published).length || undefined}>
            <BookOpen className="h-4 w-4" /> Blog
          </TabLink>
          <Link href="/admin/links" className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <Globe className="h-4 w-4" /> Tracking Links
          </Link>
        </div>

        {/* ── Users tab ─────────────────────────────────────────────────────── */}
        {tab === "users" && (
          <div className="space-y-8">
            {usersError && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm space-y-1">
                <p className="font-medium text-destructive">Users query failed</p>
                <p className="text-muted-foreground font-mono">{usersError.message}</p>
                <p className="text-muted-foreground text-xs">
                  Most likely cause: SUPABASE_SERVICE_ROLE_KEY is set but incorrect, or the dev
                  server wasn&apos;t restarted after editing .env.local.
                </p>
              </div>
            )}
            <section>
              <h2 className="text-lg font-semibold mb-4">
                Pending Verifications{" "}
                <span className="text-muted-foreground font-normal text-sm">
                  ({pending.length})
                </span>
              </h2>

              {pendingWithVideos.length === 0 ? (
                <p className="text-muted-foreground text-sm">No pending verifications.</p>
              ) : (
                <div className="space-y-4">
                  {pendingWithVideos.map((p) => (
                    <div key={p.id} className="border border-border rounded-xl p-5 space-y-4 bg-card">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="font-medium">{p.full_name ?? "(no name)"}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {p.id} · joined {fmt(p.created_at)}
                          </p>
                        </div>
                      </div>

                      {p.verification_words && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">Expected words: </span>
                          <span className="font-medium">{p.verification_words}</span>
                        </div>
                      )}

                      {p.videoUrl ? (
                        <video
                          className="w-full max-h-64 rounded-lg bg-muted"
                          controls
                          src={p.videoUrl}
                        />
                      ) : (
                        <p className="text-sm text-muted-foreground italic">No video uploaded.</p>
                      )}

                      <div className="flex flex-col sm:flex-row gap-2">
                        <form action={approveUser}>
                          <input type="hidden" name="profile_id" value={p.id} />
                          <Button
                            type="submit"
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" /> Approve
                          </Button>
                        </form>

                        <form action={rejectUser} className="flex flex-1 gap-2">
                          <input type="hidden" name="profile_id" value={p.id} />
                          <input
                            name="reason"
                            className="flex-1 border border-border rounded-lg px-3 py-1.5 text-sm bg-background"
                            placeholder="Reject reason (optional)"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            variant="destructive"
                            className="shrink-0"
                          >
                            <XCircle className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </form>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-lg font-semibold mb-4">
                All Users{" "}
                <span className="text-muted-foreground font-normal text-sm">
                  (most recent 50)
                </span>
              </h2>
              <div className="border border-border rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Name</th>
                      <th className="text-left px-4 py-2.5 font-medium text-muted-foreground">Status</th>
                      <th className="text-left px-4 py-2.5 font-medium text-muted-foreground hidden sm:table-cell">Role</th>
                      <th className="text-left px-4 py-2.5 font-medium text-muted-foreground hidden md:table-cell">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {allUsers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-sm text-muted-foreground">
                          {usersError ? "Query failed — see error above." : "No users found."}
                        </td>
                      </tr>
                    ) : allUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-2.5">
                          <p className="font-medium">{u.full_name ?? "(no name)"}</p>
                          <p className="text-xs text-muted-foreground">{u.id.slice(0, 8)}…</p>
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              u.verification_status === "verified"
                                ? "bg-emerald-100 text-emerald-800"
                                : u.verification_status === "rejected"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {u.verification_status}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 hidden sm:table-cell text-muted-foreground">
                          {u.is_admin ? "admin" : u.is_provider ? "provider" : "client"}
                        </td>
                        <td className="px-4 py-2.5 hidden md:table-cell text-muted-foreground">
                          {fmt(u.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* ── Requests tab ──────────────────────────────────────────────────── */}
        {tab === "requests" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold mb-2">
              Open Requests{" "}
              <span className="text-muted-foreground font-normal text-sm">
                ({requests.length})
              </span>
            </h2>

            {requestsError && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm space-y-1">
                <p className="font-medium text-destructive">Requests query failed</p>
                <p className="text-muted-foreground font-mono">{requestsError.message}</p>
              </div>
            )}
            {!requestsError && requests.length === 0 ? (
              <p className="text-muted-foreground text-sm">No open requests.</p>
            ) : (
              requests.map((r) => (
                <div key={r.id} className="border border-border rounded-xl p-5 space-y-4 bg-card">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">{r.title}</p>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {r.description}
                      </p>
                      <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                        {r.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {r.city}
                          </span>
                        )}
                        {r.budget && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="h-3 w-3" /> {r.budget}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" /> {fmt(r.created_at)}
                        </span>
                      </div>
                    </div>
                    <span className="text-xs text-muted-foreground shrink-0">{r.id.slice(0, 8)}…</span>
                  </div>

                  <form action={assignProvider} className="flex flex-col sm:flex-row gap-2">
                    <input type="hidden" name="request_id" value={r.id} />
                    <select
                      name="provider_id"
                      required
                      className="flex-1 border border-border rounded-lg px-3 py-2 text-sm bg-background"
                    >
                      <option value="" disabled>
                        Select provider…
                      </option>
                      {providers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.full_name ?? p.id}
                          {p.provider_city ? ` — ${p.provider_city}` : ""}
                          {p.provider_skills ? ` · ${p.provider_skills}` : ""}
                        </option>
                      ))}
                    </select>
                    <input
                      name="note"
                      className="flex-1 border border-border rounded-lg px-3 py-2 text-sm bg-background"
                      placeholder="Note (optional)"
                    />
                    <Button type="submit" size="sm" className="shrink-0">
                      Assign
                    </Button>
                  </form>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Blog tab ──────────────────────────────────────────────────────── */}
        {tab === "blog" && (
          <div className="space-y-6 max-w-5xl">
            {/* New post form */}
            {blogMode === "new" && (
              <div className="border border-border rounded-xl p-6 bg-card space-y-4">
                <h2 className="font-semibold text-foreground">New post</h2>
                <form action={createPost} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Title</label>
                      <input name="title" required className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Slug <span className="text-muted-foreground/60">(url-safe, e.g. my-first-post)</span></label>
                      <input name="slug" required pattern="[a-z0-9\-]+" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background font-mono" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Description <span className="text-muted-foreground/60">(shown in listing)</span></label>
                    <textarea name="description" rows={2} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background resize-y" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Author</label>
                      <input name="author" defaultValue="Girl's Girl" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Reviewer</label>
                      <input name="reviewer" placeholder="(optional)" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Version</label>
                      <input name="version" defaultValue="v1" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Scheduled publish date</label>
                      <input name="scheduled_at" type="datetime-local" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Content</label>
                    <BlogEditor name="content" />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" name="published" value="1" className="rounded" />
                        Publish immediately
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" name="seo_noindex" value="1" className="rounded" />
                        <EyeOff className="h-3.5 w-3.5 text-muted-foreground" /> Hide from search engines
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <Link href="/admin?tab=blog">
                        <Button type="button" variant="outline" size="sm">Cancel</Button>
                      </Link>
                      <Button type="submit" size="sm">
                        <PlusCircle className="h-3.5 w-3.5 mr-1.5" /> Create post
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Edit form */}
            {blogEditPost && blogMode !== "new" && (
              <div className="border border-border rounded-xl p-6 bg-card space-y-4">
                <h2 className="font-semibold text-foreground">Edit post</h2>
                <form action={updatePost} className="space-y-4">
                  <input type="hidden" name="id" value={blogEditPost.id} />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Title</label>
                      <input name="title" required defaultValue={blogEditPost.title} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Slug</label>
                      <input name="slug" required defaultValue={blogEditPost.slug} pattern="[a-z0-9\-]+" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background font-mono" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Description</label>
                    <textarea name="description" rows={2} defaultValue={blogEditPost.description} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background resize-y" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Author</label>
                      <input name="author" defaultValue={blogEditPost.author} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Reviewer</label>
                      <input name="reviewer" defaultValue={blogEditPost.reviewer ?? ""} placeholder="(optional)" className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Version</label>
                      <input name="version" defaultValue={blogEditPost.version ?? "v1"} className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Scheduled publish date</label>
                      <input
                        name="scheduled_at"
                        type="datetime-local"
                        defaultValue={blogEditPost.scheduled_at
                          ? new Date(blogEditPost.scheduled_at).toISOString().slice(0, 16)
                          : ""}
                        className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-muted-foreground">Content</label>
                    <BlogEditor name="content" defaultValue={blogEditPost.content} />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-5">
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" name="published" value="1" defaultChecked={blogEditPost.published} className="rounded" />
                        Published
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer">
                        <input type="checkbox" name="seo_noindex" value="1" defaultChecked={blogEditPost.seo_noindex} className="rounded" />
                        <EyeOff className="h-3.5 w-3.5 text-muted-foreground" /> Hide from search engines
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <Link href="/admin?tab=blog">
                        <Button type="button" variant="outline" size="sm">Cancel</Button>
                      </Link>
                      <Button type="submit" size="sm">
                        <FileText className="h-3.5 w-3.5 mr-1.5" /> Save changes
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* Post list */}
            {!blogMode && !blogEditId && (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">{blogPosts.length} post{blogPosts.length !== 1 ? "s" : ""}</p>
                  <Link href="/admin?tab=blog&blog_mode=new">
                    <Button size="sm"><PlusCircle className="h-3.5 w-3.5 mr-1.5" /> New post</Button>
                  </Link>
                </div>
                {blogPosts.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No posts yet.</p>
                ) : (
                  <div className="space-y-3">
                    {blogPosts.map((post) => (
                      <div key={post.id} className="border border-border rounded-xl p-4 bg-card flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm text-foreground truncate">{post.title}</span>
                            {post.published
                              ? <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full"><Globe className="h-3 w-3" /> Published</span>
                              : <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full"><EyeOff className="h-3 w-3" /> Draft</span>
                            }
                          </div>
                          <p className="text-xs text-muted-foreground font-mono mt-0.5">/blog/{post.slug}</p>
                          {post.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{post.description}</p>}
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Link href={`/admin?tab=blog&blog_edit=${post.id}`}>
                            <Button variant="outline" size="sm"><Pencil className="h-3.5 w-3.5" /></Button>
                          </Link>
                          <form action={deletePost}>
                            <input type="hidden" name="id" value={post.id} />
                            <input type="hidden" name="slug" value={post.slug} />
                            <Button
                              type="submit"
                              variant="outline"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10"
                              formAction={deletePost}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </form>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── Content tab ───────────────────────────────────────────────────── */}
        {tab === "content" && (
          <div className="space-y-6 max-w-2xl">
            <p className="text-sm text-muted-foreground">
              Edit the text blocks shown on public pages. Changes take effect immediately after
              saving.
            </p>

            {contentError ? (
              <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm space-y-1">
                <p className="font-medium text-destructive">Content query failed</p>
                <p className="text-muted-foreground font-mono">{contentError.message}</p>
                <p className="text-muted-foreground text-xs">
                  If this says &quot;relation does not exist&quot;, the migration hasn&apos;t run yet.
                  If it says &quot;Invalid API key&quot;, check SUPABASE_SERVICE_ROLE_KEY.
                </p>
              </div>
            ) : contentRows.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No content entries yet. Run the seed SQL in Supabase SQL Editor.
              </p>
            ) : (
              contentRows.map((item) => (
                <form
                  key={item.key}
                  action={upsertContent}
                  className="border border-border rounded-xl p-5 space-y-3 bg-card"
                >
                  <input type="hidden" name="key" value={item.key} />
                  <label className="block text-sm font-medium text-foreground">
                    <code className="text-xs bg-muted px-1.5 py-0.5 rounded mr-2">{item.key}</code>
                  </label>
                  <textarea
                    name="value"
                    defaultValue={item.value}
                    rows={item.value.length > 120 ? 4 : 2}
                    className="w-full border border-border rounded-lg px-3 py-2 text-sm bg-background resize-y"
                  />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" variant="outline">
                      <FileText className="h-3.5 w-3.5 mr-1.5" /> Save
                    </Button>
                  </div>
                </form>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  )
}
