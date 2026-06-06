"use client"

import { createClient } from "@/lib/supabase/client"
import { hasConsented } from "@/lib/cookie-consent"

const ANON_KEY = "gg_anon_id"

function uuid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  // Fallback (older browsers): not cryptographically strong, fine for analytics ID.
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === "x" ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

function getAnonymousId(): string {
  if (typeof window === "undefined") return ""
  try {
    let id = window.localStorage.getItem(ANON_KEY)
    if (!id) {
      id = uuid()
      window.localStorage.setItem(ANON_KEY, id)
    }
    return id
  } catch {
    return ""
  }
}

export async function track(
  event: string,
  properties?: Record<string, unknown>,
): Promise<void> {
  if (typeof window === "undefined") return
  if (!hasConsented()) return
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    await supabase.from("analytics_events").insert({
      event_name: event,
      user_id: user?.id ?? null,
      anonymous_id: getAnonymousId(),
      page_url: window.location.pathname,
      properties: properties ?? null,
    })
  } catch (err) {
    console.warn("analytics insert failed", err)
  }
}

// Fire an event at most once per browser session (per event name).
export function trackOncePerSession(
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (typeof window === "undefined") return
  const key = `gg_evt_${event}`
  try {
    if (window.sessionStorage.getItem(key)) return
    window.sessionStorage.setItem(key, "1")
  } catch {
    // sessionStorage blocked; fall through and just send the event.
  }
  void track(event, properties)
}
