import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

const fetchMock = vi.fn().mockResolvedValue({
  ok: true,
  json: async () => ({ ok: true }),
})

vi.stubGlobal("fetch", fetchMock)

const trackMock = vi.fn()
vi.mock("@/lib/analytics", () => ({
  track: (...args: unknown[]) => trackMock(...args),
}))

import { FeedbackWidget } from "@/components/feedback-widget"

beforeEach(() => {
  fetchMock.mockClear()
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ ok: true }),
  })
  trackMock.mockClear()
})

describe("FeedbackWidget", () => {
  it("opens, fires feedback_open, submits via /api/feedback, fires feedback_submit", async () => {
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

    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/feedback",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Cannot find dashboard",
          page_url: "/dashboard",
        }),
        credentials: "include",
      }),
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
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
