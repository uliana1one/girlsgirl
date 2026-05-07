import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

const insertMock = vi.fn().mockResolvedValue({ error: null })
const fromMock = vi.fn().mockReturnValue({ insert: insertMock })
const getUserMock = vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } } })

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    auth: { getUser: getUserMock },
    from: fromMock,
  }),
}))

const trackMock = vi.fn()
vi.mock("@/lib/analytics", () => ({
  track: (...args: unknown[]) => trackMock(...args),
}))

import { FeedbackWidget } from "@/components/feedback-widget"

beforeEach(() => {
  insertMock.mockClear()
  fromMock.mockClear()
  getUserMock.mockClear()
  trackMock.mockClear()
})

describe("FeedbackWidget", () => {
  it("opens, fires feedback_open, submits a message, fires feedback_submit, and inserts to feedback table", async () => {
    Object.defineProperty(window, "location", {
      configurable: true,
      value: new URL("http://localhost/dashboard"),
    })
    const user = userEvent.setup()
    render(<FeedbackWidget />)

    await user.click(screen.getByRole("button", { name: /send feedback/i }))
    expect(trackMock).toHaveBeenCalledWith("feedback_open")

    await user.type(screen.getByPlaceholderText(/can't find a function/i), "Cannot find dashboard")
    await user.click(screen.getByRole("button", { name: /send feedback$/i }))

    await waitFor(() => expect(insertMock).toHaveBeenCalled())
    expect(fromMock).toHaveBeenCalledWith("feedback")
    expect(insertMock.mock.calls[0][0]).toMatchObject({
      user_id: "user-1",
      message: "Cannot find dashboard",
      page_url: "/dashboard",
    })
    expect(trackMock).toHaveBeenCalledWith("feedback_submit")
    expect(await screen.findByText(/thank you/i)).toBeInTheDocument()
  })

  it("does not submit empty messages", async () => {
    const user = userEvent.setup()
    render(<FeedbackWidget />)
    await user.click(screen.getByRole("button", { name: /send feedback/i }))
    const submit = screen.getByRole("button", { name: /send feedback$/i })
    expect(submit).toBeDisabled()
    await user.click(submit)
    expect(insertMock).not.toHaveBeenCalled()
  })
})
