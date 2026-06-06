import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { DescriptionStep } from "@/components/job-request-flow/steps/DescriptionStep"

describe("DescriptionStep", () => {
  it("disables the continue button when under 20 chars", async () => {
    render(<DescriptionStep initialValue="" onNext={vi.fn()} />)
    const btn = screen.getByRole("button", { name: /continue/i })
    expect(btn).toBeDisabled()

    await userEvent.type(screen.getByLabelText(/description/i), "Too short.")
    expect(btn).toBeDisabled()
  })

  it("enables continue when exactly 20 chars entered", async () => {
    render(<DescriptionStep initialValue="" onNext={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(/description/i), "A".repeat(20))
    expect(screen.getByRole("button", { name: /continue/i })).not.toBeDisabled()
  })

  it("calls onNext with trimmed value when valid", async () => {
    const onNext = vi.fn()
    render(<DescriptionStep initialValue="" onNext={onNext} />)
    const text = "I need help moving furniture across the apartment."
    await userEvent.type(screen.getByLabelText(/description/i), text)
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(onNext).toHaveBeenCalledWith(text)
  })

  it("pre-fills with initialValue", () => {
    render(<DescriptionStep initialValue="Already have some text here, more than twenty chars." onNext={vi.fn()} />)
    expect(screen.getByLabelText(/description/i)).toHaveValue(
      "Already have some text here, more than twenty chars."
    )
  })

  it("shows error on blur when under 20 chars", async () => {
    render(<DescriptionStep initialValue="" onNext={vi.fn()} />)
    await userEvent.click(screen.getByLabelText(/description/i))
    await userEvent.tab()
    expect(await screen.findByRole("alert")).toBeInTheDocument()
  })
})
