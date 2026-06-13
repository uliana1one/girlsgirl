import type { Metadata } from "next"
import { redirect } from "next/navigation"
import QRCode from "qrcode"

import { Breadcrumb } from "@/components/breadcrumb"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/server"

import { createLink, deleteLink, updateLink } from "./actions"

export const metadata: Metadata = {
  title: "Tracking Links — Admin",
  robots: { index: false, follow: false },
}

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://girlsgirl.vercel.app"

function fmtDate(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit", timeZone: "UTC",
  })
}

export default async function TrackingLinksPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles").select("is_admin").eq("id", user.id).single()
  if (!profile?.is_admin) redirect("/dashboard")

  const { data: links } = await supabase
    .from("tracking_links")
    .select("id, code, label, target_url, created_at")
    .order("created_at", { ascending: false })

  // Generate QR code data URLs server-side for each link.
  const linksWithQR = await Promise.all(
    (links ?? []).map(async (link) => {
      const url = `${BASE}/l/${link.code}`
      const qr = await QRCode.toDataURL(url, { width: 200, margin: 2 })
      return { ...link, url, qr }
    })
  )

  // Per-link click counts + last 50 clicks for the most recent link shown first.
  const { data: clicks } = await supabase
    .from("link_clicks")
    .select("id, link_id, clicked_at, country, city, device, os, browser, referrer")
    .order("clicked_at", { ascending: false })
    .limit(200)

  const clicksByLink = (clicks ?? []).reduce<Record<string, typeof clicks>>((acc, c) => {
    if (!c) return acc
    ;(acc[c.link_id] ??= []).push(c)
    return acc
  }, {})

  return (
    <>
      <Navbar user={user} />
      <main className="mx-auto max-w-4xl px-4 py-10 space-y-10">
        <Breadcrumb items={[{ label: "Admin", href: "/admin" }, { label: "Tracking Links" }]} />

        <section>
          <h1 className="font-heading text-3xl mb-1">Tracking Links</h1>
          <p className="text-sm text-muted-foreground">
            Each link redirects to a target URL and logs click analytics.
          </p>
        </section>

        {/* Create form */}
        <form action={createLink} className="border rounded-xl p-6 space-y-4 bg-card">
          <h2 className="font-semibold text-lg">New link</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="label">Label</label>
              <input
                id="label" name="label" required placeholder="e.g. SF launch email"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="code">
                Slug <span className="text-muted-foreground font-normal">(girlsgirl.com/l/…)</span>
              </label>
              <input
                id="code" name="code" required placeholder="e.g. launch-sf"
                pattern="[a-z0-9\-]+" title="Lowercase letters, numbers, hyphens only"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium" htmlFor="target_url">Target URL</label>
              <input
                id="target_url" name="target_url" type="url" required placeholder="https://…"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
          <Button type="submit" size="sm">Create link</Button>
        </form>

        {/* Links list */}
        {linksWithQR.length === 0 && (
          <p className="text-muted-foreground text-sm">No tracking links yet.</p>
        )}

        <div className="space-y-8">
          {linksWithQR.map((link) => {
            const linkClicks = clicksByLink[link.id] ?? []
            return (
              <div key={link.id} className="border rounded-xl overflow-hidden">
                {/* Header row */}
                <div className="flex items-start justify-between gap-4 p-5 bg-card">
                  <div className="space-y-1 min-w-0">
                    <p className="font-semibold">{link.label}</p>
                    <p className="text-sm font-mono text-[var(--plum)] break-all">{link.url}</p>
                    <p className="text-xs text-muted-foreground break-all">→ {link.target_url}</p>
                    <p className="text-xs text-muted-foreground">
                      Created {fmtDate(link.created_at)} · {linkClicks.length} click{linkClicks.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  {/* QR code */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={link.qr} alt={`QR code for ${link.url}`} width={100} height={100} className="shrink-0 rounded-lg" />
                </div>

                {/* Edit target + delete */}
                <div className="px-5 py-3 bg-card border-t flex flex-wrap items-end gap-3">
                  <form action={updateLink} className="flex flex-wrap items-end gap-2 flex-1 min-w-0">
                    <input type="hidden" name="id" value={link.id} />
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">Label</label>
                      <input name="label" defaultValue={link.label} required
                        className="rounded-md border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring w-36" />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <label className="text-xs font-medium text-muted-foreground">Redirect to</label>
                      <input name="target_url" type="url" defaultValue={link.target_url} required
                        className="w-full rounded-md border border-input bg-background px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                    </div>
                    <Button type="submit" size="sm" variant="outline" className="text-xs">Save</Button>
                  </form>
                  <form action={deleteLink}>
                    <input type="hidden" name="id" value={link.id} />
                    <Button type="submit" variant="ghost" size="sm"
                      className="text-destructive hover:text-destructive text-xs">
                      Delete
                    </Button>
                  </form>
                </div>

                {/* Click log */}
                {linkClicks.length > 0 && (
                  <div className="border-t overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead className="bg-muted/50">
                        <tr>
                          {["Time", "Country", "City", "Device", "OS", "Browser", "Referrer"].map(h => (
                            <th key={h} className="px-3 py-2 text-left font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {linkClicks.slice(0, 50).map((c) => (
                          <tr key={c!.id} className="border-t hover:bg-muted/30">
                            <td className="px-3 py-2 whitespace-nowrap">{fmtDate(c!.clicked_at)}</td>
                            <td className="px-3 py-2">{c!.country ?? "—"}</td>
                            <td className="px-3 py-2">{c!.city ?? "—"}</td>
                            <td className="px-3 py-2">{c!.device ?? "—"}</td>
                            <td className="px-3 py-2">{c!.os ?? "—"}</td>
                            <td className="px-3 py-2">{c!.browser ?? "—"}</td>
                            <td className="px-3 py-2 max-w-[180px] truncate">{c!.referrer ?? "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </>
  )
}
