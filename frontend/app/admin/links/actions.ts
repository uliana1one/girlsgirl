"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"

async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")
  const { data: profile } = await supabase
    .from("profiles").select("is_admin").eq("id", user.id).single()
  if (!profile?.is_admin) redirect("/dashboard")
  return { supabase, user }
}

export async function createLink(formData: FormData) {
  const { supabase, user } = await requireAdmin()

  const code       = (formData.get("code") as string).trim().toLowerCase()
  const label      = (formData.get("label") as string).trim()
  const target_url = (formData.get("target_url") as string).trim()

  await supabase.from("tracking_links").insert({ code, label, target_url, created_by: user.id })
  revalidatePath("/admin/links")
}

export async function updateLink(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id         = formData.get("id") as string
  const label      = (formData.get("label") as string).trim()
  const target_url = (formData.get("target_url") as string).trim()
  await supabase.from("tracking_links").update({ label, target_url }).eq("id", id)
  revalidatePath("/admin/links")
}

export async function deleteLink(formData: FormData) {
  const { supabase } = await requireAdmin()
  const id = formData.get("id") as string
  await supabase.from("tracking_links").delete().eq("id", id)
  revalidatePath("/admin/links")
}
