"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { createClient } from "@/lib/supabase/server"

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login?next=/admin")

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single()
  if (!profile?.is_admin) redirect("/dashboard")

  return { actorId: user.id as string, supabase }
}

export async function approveUser(formData: FormData) {
  const profileId = formData.get("profile_id") as string
  const { actorId, supabase } = await requireAdmin()

  await supabase
    .from("profiles")
    .update({ verification_status: "verified" })
    .eq("id", profileId)

  await supabase.from("admin_audit").insert({
    actor: actorId,
    action: "verify_approve",
    target_table: "profiles",
    target_id: profileId,
    payload: {},
  })

  revalidatePath("/admin")
  redirect("/admin?tab=users")
}

export async function rejectUser(formData: FormData) {
  const profileId = formData.get("profile_id") as string
  const reason = (formData.get("reason") as string | null) || null
  const { actorId, supabase } = await requireAdmin()

  await supabase
    .from("profiles")
    .update({
      verification_status: "rejected",
      ...(reason ? { verification_rejection_reason: reason } : {}),
    })
    .eq("id", profileId)

  await supabase.from("admin_audit").insert({
    actor: actorId,
    action: "verify_reject",
    target_table: "profiles",
    target_id: profileId,
    payload: { reason },
  })

  revalidatePath("/admin")
  redirect("/admin?tab=users")
}

export async function assignProvider(formData: FormData) {
  const requestId = formData.get("request_id") as string
  const providerId = formData.get("provider_id") as string
  const note = (formData.get("note") as string | null) || null
  const { actorId, supabase } = await requireAdmin()

  const { data: req } = await supabase
    .from("requests")
    .select("status")
    .eq("id", requestId)
    .single()

  const { data: match } = await supabase
    .from("matches")
    .insert({ request_id: requestId, provider_id: providerId, note })
    .select("id")
    .single()

  await supabase.from("requests").update({ status: "matched" }).eq("id", requestId)

  await supabase.from("job_events").insert({
    job_id: requestId,
    from_status: req?.status ?? null,
    to_status: "matched",
    actor_id: actorId,
    payload: { provider_id: providerId, match_id: match?.id },
  })

  await supabase.from("admin_audit").insert({
    actor: actorId,
    action: "create_match",
    target_table: "matches",
    target_id: match?.id,
    payload: { request_id: requestId, provider_id: providerId },
  })

  revalidatePath("/admin")
  redirect("/admin?tab=requests")
}

export async function upsertContent(formData: FormData) {
  const key = formData.get("key") as string
  const value = formData.get("value") as string
  const { supabase } = await requireAdmin()

  await supabase
    .from("site_content")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" })

  revalidatePath("/")
  revalidatePath("/admin")
  redirect("/admin?tab=content")
}

export async function createPost(formData: FormData) {
  const { supabase } = await requireAdmin()
  const published    = formData.get("published")   === "1"
  const seo_noindex  = formData.get("seo_noindex") === "1"
  const scheduledRaw = (formData.get("scheduled_at") as string | null)?.trim()

  const { error } = await supabase.from("blog_posts").insert({
    slug:         (formData.get("slug")        as string).trim(),
    title:        (formData.get("title")       as string).trim(),
    description:  (formData.get("description") as string).trim(),
    author:       (formData.get("author")      as string).trim(),
    reviewer:     (formData.get("reviewer")    as string | null)?.trim() || null,
    version:      ((formData.get("version")    as string | null)?.trim()) || "v1",
    content:      formData.get("content")      as string,
    published,
    seo_noindex,
    published_at:  published ? new Date().toISOString() : null,
    scheduled_at:  scheduledRaw ? new Date(scheduledRaw).toISOString() : null,
  })

  if (error) throw new Error(error.message)

  revalidatePath("/blog")
  revalidatePath("/admin")
  redirect("/admin?tab=blog")
}

export async function updatePost(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id           = formData.get("id")          as string
  const slug         = (formData.get("slug")        as string).trim()
  const published    = formData.get("published")    === "1"
  const seo_noindex  = formData.get("seo_noindex")  === "1"
  const scheduledRaw = (formData.get("scheduled_at") as string | null)?.trim()

  const { data: current } = await supabase
    .from("blog_posts")
    .select("published_at")
    .eq("id", id)
    .single()

  const { error } = await supabase.from("blog_posts").update({
    slug,
    title:        (formData.get("title")       as string).trim(),
    description:  (formData.get("description") as string).trim(),
    author:       (formData.get("author")      as string).trim(),
    reviewer:     (formData.get("reviewer")    as string | null)?.trim() || null,
    version:      ((formData.get("version")    as string | null)?.trim()) || "v1",
    content:      formData.get("content")      as string,
    published,
    seo_noindex,
    published_at: published
      ? (current?.published_at ?? new Date().toISOString())
      : null,
    scheduled_at:  scheduledRaw ? new Date(scheduledRaw).toISOString() : null,
    updated_at: new Date().toISOString(),
  }).eq("id", id)

  if (error) throw new Error(error.message)

  revalidatePath("/blog")
  revalidatePath(`/blog/${slug}`)
  revalidatePath("/admin")
  redirect("/admin?tab=blog")
}

export async function deletePost(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id   = formData.get("id")   as string
  const slug = formData.get("slug") as string

  const { error } = await supabase.from("blog_posts").delete().eq("id", id)
  if (error) throw new Error(error.message)

  revalidatePath("/blog")
  revalidatePath(`/blog/${slug}`)
  revalidatePath("/admin")
  redirect("/admin?tab=blog")
}
