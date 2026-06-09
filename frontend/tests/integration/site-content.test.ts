import { createClient } from "@supabase/supabase-js"
import { describe, it, expect } from "vitest"

const URL = "https://aclnakznvfrrcjaxvbon.supabase.co"
const ANON_KEY = "sb_publishable_ZqOFVeezayz12U8l5ZxAVQ_MOyP40Yv"

const supabase = createClient(URL, ANON_KEY)

describe("site_content", () => {
  it("get_site_content RPC returns rows", async () => {
    const { data, error } = await supabase.rpc("get_site_content")
    console.log("data:", data)
    console.log("error:", error)
    expect(error).toBeNull()
    expect(Array.isArray(data)).toBe(true)
  })

  it("direct table query", async () => {
    const { data, error } = await supabase.from("site_content").select("key, value")
    console.log("direct data:", data)
    console.log("direct error:", error)
    // log both — we expect the RPC to work even if this fails
  })
})
