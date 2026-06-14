"use server"

import { createClient } from "@/lib/supabase/server"

export async function submitApplication(
  requestId: string,
  providerId: string,
  message: string | null
): Promise<{ error: string | null; code: string | null }> {
  const supabase = await createClient()
  const { error } = await supabase.rpc("insert_provider_application", {
    p_request_id: requestId,
    p_provider_id: providerId,
    p_message: message || null,
  })
  return { error: error?.message ?? null, code: error?.code ?? null }
}
