import { beforeEach, describe, expect, it, vi } from "vitest"

const insertMock = vi.fn().mockResolvedValue({ error: null })
const fromMock = vi.fn().mockReturnValue({ insert: insertMock })
const getUserMock = vi.fn().mockResolvedValue({ data: { user: { id: "u-1" } } })

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: getUserMock },
    from: fromMock,
  }),
}))

// Consent must be accepted for track() to fire inserts
vi.mock("@/lib/cookie-consent", () => ({
  hasConsented: () => true,
}))

import { track, trackOncePerSession } from "@/lib/analytics"

beforeEach(() => {
  insertMock.mockClear()
  fromMock.mockClear()
  getUserMock.mockClear()
  window.localStorage.clear()
  window.sessionStorage.clear()
})

describe("track()", () => {
  it("inserts an analytics event with anon id, user id, and pathname", async () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: new URL("http://localhost/some/page"),
    })
    await track("landing_view", { foo: "bar" })
    expect(fromMock).toHaveBeenCalledWith("analytics_events")
    const payload = insertMock.mock.calls[0][0]
    expect(payload).toMatchObject({
      event_name: "landing_view",
      user_id: "u-1",
      page_url: "/some/page",
      properties: { foo: "bar" },
    })
    expect(payload.anonymous_id).toMatch(/[0-9a-f-]{36}/)
  })

  it("reuses the same anonymous id across calls (localStorage)", async () => {
    await track("e1")
    await track("e2")
    const a = insertMock.mock.calls[0][0].anonymous_id
    const b = insertMock.mock.calls[1][0].anonymous_id
    expect(a).toBeTruthy()
    expect(a).toBe(b)
  })

  it("swallows insert errors", async () => {
    insertMock.mockRejectedValueOnce(new Error("boom"))
    await expect(track("e_err")).resolves.toBeUndefined()
  })
})

describe("trackOncePerSession()", () => {
  it("only fires once per (event, sessionStorage) pair", async () => {
    trackOncePerSession("evt_x")
    trackOncePerSession("evt_x")
    trackOncePerSession("evt_x")
    // Wait for the in-flight track() inserts to settle.
    await new Promise((r) => setTimeout(r, 0))
    expect(insertMock).toHaveBeenCalledTimes(1)
  })

  it("fires for distinct event names", async () => {
    trackOncePerSession("evt_a")
    trackOncePerSession("evt_b")
    await new Promise((r) => setTimeout(r, 0))
    expect(insertMock).toHaveBeenCalledTimes(2)
  })
})
