import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

const singleMock = vi.fn().mockResolvedValue({ data: { id: "fb-1" }, error: null })
const selectMock = vi.fn().mockReturnValue({ single: singleMock })
const insertMock = vi.fn().mockReturnValue({ select: selectMock })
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

const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) })
vi.stubGlobal("fetch", fetchMock)

import { FeedbackWidget } from "@/components/feedback-widget"

beforeEach(() => {
  insertMock.mockClear()
  selectMock.mockClear()
  singleMock.mockClear()
  fromMock.mockClear()
  getUserMock.mockClear()
  trackMock.mockClear()
  fetchMock.mockClear()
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
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/triggers/feedback-notify",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ id: "fb-1" }),
        }),
      ),
    )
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
