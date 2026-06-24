import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { buildSupabaseMock } from "../helpers/supabase"

const assignMock = vi.fn()

const createClientMock = vi.fn()
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => createClientMock(),
}))

import LoginPage from "@/app/(frontend)/auth/login/page"

beforeEach(() => {
  assignMock.mockClear()
  createClientMock.mockReset()
  vi.stubGlobal("location", {
    ...window.location,
    assign: assignMock,
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("LoginPage", () => {
  it("successful sign-in navigates to dashboard (full page load)", async () => {
    const { client, signInWithPassword } = buildSupabaseMock()
    createClientMock.mockReturnValue(client)
    const user = userEvent.setup()

    render(<LoginPage />)
    await user.type(screen.getByLabelText(/email/i), "jane@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "supersecret")
    await user.click(screen.getByRole("button", { name: /^sign in$/i }))

    await waitFor(() => {
      expect(signInWithPassword).toHaveBeenCalledWith({
        email: "jane@example.com",
        password: "supersecret",
      })
    })
    expect(assignMock).toHaveBeenCalledWith("/dashboard")
  })

  it("shows Supabase error message when sign-in fails", async () => {
    const { client } = buildSupabaseMock({
      signInResult: {
        data: { session: null, user: null },
        error: { message: "Invalid login credentials" },
      },
    })
    createClientMock.mockReturnValue(client)
    const user = userEvent.setup()

    render(<LoginPage />)
    await user.type(screen.getByLabelText(/email/i), "x@y.com")
    await user.type(screen.getByLabelText(/^password$/i), "wrong")
    await user.click(screen.getByRole("button", { name: /^sign in$/i }))

    expect(await screen.findByText(/invalid login credentials/i)).toBeInTheDocument()
    expect(assignMock).not.toHaveBeenCalled()
  })

  it("shows generic message on unexpected throw", async () => {
    const { client } = buildSupabaseMock({ signInThrows: true })
    createClientMock.mockReturnValue(client)
    const user = userEvent.setup()

    render(<LoginPage />)
    await user.type(screen.getByLabelText(/email/i), "jane@example.com")
    await user.type(screen.getByLabelText(/^password$/i), "supersecret")
    await user.click(screen.getByRole("button", { name: /^sign in$/i }))

    expect(
      await screen.findByText(/an unexpected error occurred/i),
    ).toBeInTheDocument()
    expect(assignMock).not.toHaveBeenCalled()
  })
})
