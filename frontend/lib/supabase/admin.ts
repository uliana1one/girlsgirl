import { createServerClient } from "@supabase/ssr"

/**
 * Server-only Supabase client that uses the service-role key.
 * Bypasses RLS — only call from Server Components or Server Actions after
 * verifying the caller is an admin.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error(
      "Admin client requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to be set."
    )
  }
  return createServerClient(url, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  })
}
