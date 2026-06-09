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
