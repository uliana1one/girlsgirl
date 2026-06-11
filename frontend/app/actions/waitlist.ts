"use server"

import { createClient } from "@/lib/supabase/server"

export interface WaitlistPayload {
  name:     string
  email:    string
  role:     "client" | "provider"
  services: string[]
  area?:    string
}

export async function joinWaitlist(data: WaitlistPayload): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from("waitlist").insert({
    name:     data.name.trim(),
    email:    data.email.trim().toLowerCase(),
    role:     data.role,
    services: data.services,
    area:     data.area?.trim() || null,
  })

  if (error) {
    // Unique constraint on email — friendly message
    if (error.code === "23505") return { error: "You're already on the list!" }
    return { error: "Something went wrong — please try again." }
  }

  return {}
}
