import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import type { User } from "@supabase/supabase-js"

import { buildSupabaseMock } from "../helpers/supabase"

const pushMock = vi.fn()
const refreshMock = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock, refresh: refreshMock }),
}))

const createClientMock = vi.fn()
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => createClientMock(),
}))

import { Navbar } from "@/components/navbar"

beforeEach(() => {
  pushMock.mockClear()
  refreshMock.mockClear()
  createClientMock.mockReset()
})

describe("Navbar", () => {
  it("signed-out user sees Log in and Get Started", () => {
    render(<Navbar user={null} />)
    expect(screen.getByRole("link", { name: /^log in$/i })).toHaveAttribute("href", "/auth/login")
    expect(screen.getByRole("link", { name: /^get started$/i })).toHaveAttribute(
      "href",
      "/auth/sign-up",
    )
    expect(screen.queryByRole("button", { name: /sign out/i })).not.toBeInTheDocument()
  })

  it("signed-in user sees Dashboard and Sign Out", () => {
    const user = { id: "uid-1", email: "a@b.com" } as User
    const { client } = buildSupabaseMock()
    createClientMock.mockReturnValue(client)

    render(<Navbar user={user} />)
    expect(screen.getByRole("link", { name: /^dashboard$/i })).toHaveAttribute(
      "href",
      "/dashboard",
    )
    expect(screen.getByRole("button", { name: /sign out/i })).toBeInTheDocument()
  })

  it("sign out calls Supabase signOut, navigates home, and refreshes", async () => {
    const userSession = { id: "uid-1", email: "a@b.com" } as User
    const { client, signOut } = buildSupabaseMock()
    createClientMock.mockReturnValue(client)
    const user = userEvent.setup()

    render(<Navbar user={userSession} />)
    await user.click(screen.getByRole("button", { name: /sign out/i }))

    await waitFor(() => expect(signOut).toHaveBeenCalled())
    expect(pushMock).toHaveBeenCalledWith("/")
    expect(refreshMock).toHaveBeenCalled()
  })
})
