import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { User } from "@supabase/supabase-js"

vi.mock("next/navigation", () => ({
  useRouter:   () => ({ push: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/",   // default: landing page
}))

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { signOut: vi.fn().mockResolvedValue({}) } }),
}))

import { Navbar } from "@/components/navbar"

beforeEach(() => { vi.clearAllMocks() })

describe("Navbar", () => {
  it("signed-out user sees Log in and Get Started pointing to waitlist", () => {
    render(<Navbar user={null} />)
    expect(screen.getByRole("link", { name: /^log in$/i })).toHaveAttribute("href", "/auth/login")
    expect(screen.getByRole("link", { name: /^get started$/i })).toHaveAttribute("href", "/#waitlist")
    expect(screen.queryByRole("button", { name: /sign out/i })).not.toBeInTheDocument()
  })

  it("signed-in user sees Dashboard link and Sign Out button", () => {
    const user = { id: "uid-1", email: "a@b.com" } as User
    render(<Navbar user={user} />)
    expect(screen.getByRole("link", { name: /^dashboard$/i })).toHaveAttribute("href", "/dashboard")
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument()
  })

  it("sign out navigates to /auth/sign-out via window.location", async () => {
    // handleSignOut does a full-page navigate so Supabase middleware clears the session cookie.
    // Capture the assignment rather than testing router.push (which is no longer used).
    let capturedHref = ""
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        ...window.location,
        set href(v: string) { capturedHref = v },
        get href()          { return capturedHref },
      },
    })

    const userSession = { id: "uid-1", email: "a@b.com" } as User
    render(<Navbar user={userSession} />)
    await userEvent.setup().click(screen.getByRole("button", { name: /sign out/i }))

    expect(capturedHref).toBe("/auth/sign-out")
  })
})
