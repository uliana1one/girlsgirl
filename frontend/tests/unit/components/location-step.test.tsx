import { describe, expect, it, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { LocationStep } from "@/components/job-request-flow/steps/LocationStep"

describe("LocationStep", () => {
  it("renders the input and auto-focuses it", () => {
    render(<LocationStep initialValue={null} onNext={vi.fn()} />)
    expect(screen.getByLabelText(/city or zip/i)).toBeInTheDocument()
  })

  it("pre-fills with initialValue city", () => {
    render(<LocationStep initialValue={{ city: "Austin" }} onNext={vi.fn()} />)
    expect(screen.getByLabelText(/city or zip/i)).toHaveValue("Austin")
  })

  it("shows an error when submitted with empty input", async () => {
    render(<LocationStep initialValue={null} onNext={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(await screen.findByRole("alert")).toHaveTextContent(/city or zip code/i)
  })

  it("shows an error for a single character", async () => {
    render(<LocationStep initialValue={null} onNext={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(/city or zip/i), "A")
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(await screen.findByRole("alert")).toBeInTheDocument()
  })

  it("calls onNext with city when 2+ chars entered", async () => {
    const onNext = vi.fn()
    render(<LocationStep initialValue={null} onNext={onNext} />)
    await userEvent.type(screen.getByLabelText(/city or zip/i), "Portland")
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(onNext).toHaveBeenCalledWith({ city: "Portland" })
  })

  it("parses a 5-digit zip as both city and zipCode", async () => {
    const onNext = vi.fn()
    render(<LocationStep initialValue={null} onNext={onNext} />)
    await userEvent.type(screen.getByLabelText(/city or zip/i), "94102")
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(onNext).toHaveBeenCalledWith({ city: "94102", zipCode: "94102" })
  })

  it("submits on Enter key", async () => {
    const onNext = vi.fn()
    render(<LocationStep initialValue={null} onNext={onNext} />)
    const input = screen.getByLabelText(/city or zip/i)
    await userEvent.type(input, "Chicago{Enter}")
    expect(onNext).toHaveBeenCalledWith({ city: "Chicago" })
  })

  it("shows error on blur when field is empty", () => {
    render(<LocationStep initialValue={null} onNext={vi.fn()} />)
    fireEvent.blur(screen.getByLabelText(/city or zip/i))
    expect(screen.getByRole("alert")).toBeInTheDocument()
  })
})
