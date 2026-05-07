import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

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

import LoginPage from "@/app/auth/login/page"

beforeEach(() => {
  pushMock.mockClear()
  refreshMock.mockClear()
  createClientMock.mockReset()
})

describe("LoginPage", () => {
  it("successful sign-in redirects to dashboard and refreshes", async () => {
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
    expect(pushMock).toHaveBeenCalledWith("/dashboard")
    expect(refreshMock).toHaveBeenCalled()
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
    expect(pushMock).not.toHaveBeenCalled()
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
    expect(pushMock).not.toHaveBeenCalled()
  })
})
