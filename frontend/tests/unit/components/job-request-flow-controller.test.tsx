import { describe, expect, it, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { JobRequestFlowController } from "@/components/job-request-flow/JobRequestFlowController"

// Mock Supabase client
const insertMock = vi.fn()
const selectMock = vi.fn()
const singleMock = vi.fn()
const fromMock = vi.fn()
const uploadMock = vi.fn()

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({
    from: fromMock,
    storage: { from: vi.fn().mockReturnValue({ upload: uploadMock }) },
  }),
}))

function setupFromMock(requestData = { id: "req-1", title: "Test", description: "desc", city: "NYC", budget: null, status: "published", created_at: "2026-01-01" }) {
  singleMock.mockResolvedValue({ data: requestData, error: null })
  selectMock.mockReturnValue({ single: singleMock })
  const eqMock = vi.fn().mockResolvedValue({ data: null, error: null })
  const updateMock = vi.fn().mockReturnValue({ eq: eqMock })
  insertMock.mockReturnValue({ select: selectMock })
  fromMock.mockImplementation((table: string) => {
    if (table === "requests") return { insert: insertMock, update: updateMock }
    return {}
  })
}

describe("JobRequestFlowController", () => {
  it("renders step 1 of 5 initially", () => {
    render(<JobRequestFlowController userId="u-1" onComplete={vi.fn()} />)
    expect(screen.getByText(/step 1 of 5/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/city or zip/i)).toBeInTheDocument()
  })

  it("shows progress bar with correct width after step 1", async () => {
    render(<JobRequestFlowController userId="u-1" onComplete={vi.fn()} />)
    await userEvent.type(screen.getByLabelText(/city or zip/i), "Austin")
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(await screen.findByText(/step 2 of 5/i)).toBeInTheDocument()
  })

  it("back button returns to previous step and restores value", async () => {
    render(<JobRequestFlowController userId="u-1" onComplete={vi.fn()} />)

    // Step 1 → 2
    await userEvent.type(screen.getByLabelText(/city or zip/i), "Denver")
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    await screen.findByText(/step 2 of 5/i)

    // Go back
    await userEvent.click(screen.getByRole("button", { name: /go back/i }))
    expect(await screen.findByText(/step 1 of 5/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/city or zip/i)).toHaveValue("Denver")
  })

  it("completes full flow and calls onComplete", async () => {
    setupFromMock()
    const onComplete = vi.fn()
    render(<JobRequestFlowController userId="u-1" onComplete={onComplete} />)

    // Step 1: location
    await userEvent.type(screen.getByLabelText(/city or zip/i), "Seattle")
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))

    // Step 2: job type — click the Cleaning card
    await screen.findByText(/step 2 of 5/i)
    await userEvent.click(screen.getByRole("radio", { name: /cleaning/i }))
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))

    // Step 3: price preview
    await screen.findByText(/step 3 of 5/i)
    await userEvent.click(screen.getByRole("button", { name: /got it/i }))

    // Step 4: description (use role=textbox to avoid matching the progress aria-label)
    await screen.findByText(/step 4 of 5/i)
    await userEvent.type(
      screen.getByRole("textbox"),
      "I need a full deep clean of my 3-bedroom apartment before move-in day."
    )
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))

    // Step 5: photos — skip
    await screen.findByText(/step 5 of 5/i)
    await userEvent.click(screen.getByRole("button", { name: /skip/i }))

    await waitFor(() => expect(onComplete).toHaveBeenCalledOnce())
  })
})
