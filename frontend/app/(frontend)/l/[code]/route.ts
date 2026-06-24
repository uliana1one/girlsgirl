import { NextResponse } from "next/server"

import { createClient } from "@/lib/supabase/server"

// Minimal UA parsing — avoids a heavy library dependency.
function parseUA(ua: string): { device: string; os: string; browser: string } {
  const device = /Mobile|Android|iPhone|iPad/i.test(ua)
    ? /iPad/i.test(ua) ? "tablet" : "mobile"
    : "desktop"

  const os =
    /Windows/i.test(ua) ? "Windows" :
    /Mac OS X/i.test(ua) && !/iPhone|iPad/.test(ua) ? "macOS" :
    /iPhone/i.test(ua) ? "iOS" :
    /iPad/i.test(ua) ? "iPadOS" :
    /Android/i.test(ua) ? "Android" :
    /Linux/i.test(ua) ? "Linux" : "Other"

  const browser =
    /Edg\//i.test(ua) ? "Edge" :
    /OPR\/|Opera/i.test(ua) ? "Opera" :
    /Chrome/i.test(ua) ? "Chrome" :
    /Safari/i.test(ua) && !/Chrome/i.test(ua) ? "Safari" :
    /Firefox/i.test(ua) ? "Firefox" : "Other"

  return { device, os, browser }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params
  const supabase = await createClient()

  const { data: link } = await supabase
    .from("tracking_links")
    .select("id, target_url")
    .eq("code", code)
    .single()

  if (!link) {
    return NextResponse.redirect(new URL("/", request.url))
  }

  // Log the click — fire-and-forget, never blocks the redirect.
  const headers = request.headers
  const ua = headers.get("user-agent") ?? ""
  const { device, os, browser } = parseUA(ua)

  void supabase.from("link_clicks").insert({
    link_id:    link.id,
    country:    headers.get("x-vercel-ip-country"),
    city:       headers.get("x-vercel-ip-city"),
    referrer:   headers.get("referer"),
    user_agent: ua,
    device,
    os,
    browser,
  })

  return NextResponse.redirect(link.target_url)
}
