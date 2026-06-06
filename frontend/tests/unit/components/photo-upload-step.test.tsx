import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PhotoUploadStep } from "@/components/job-request-flow/steps/PhotoUploadStep"

function makeFile(name: string, type = "image/jpeg", size = 1024): File {
  return new File([new ArrayBuffer(size)], name, { type })
}

describe("PhotoUploadStep", () => {
  it("renders the continue and skip buttons", () => {
    render(<PhotoUploadStep initialPhotos={[]} onNext={vi.fn()} onSkip={vi.fn()} />)
    expect(screen.getByRole("button", { name: /continue/i })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /skip/i })).toBeInTheDocument()
  })

  it("calls onSkip when skip is clicked", async () => {
    const onSkip = vi.fn()
    render(<PhotoUploadStep initialPhotos={[]} onNext={vi.fn()} onSkip={onSkip} />)
    await userEvent.click(screen.getByRole("button", { name: /skip/i }))
    expect(onSkip).toHaveBeenCalledOnce()
  })

  it("calls onNext with empty array when no photos and continue clicked", async () => {
    const onNext = vi.fn()
    render(<PhotoUploadStep initialPhotos={[]} onNext={onNext} onSkip={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: /continue/i }))
    expect(onNext).toHaveBeenCalledWith([])
  })

  it("pre-fills thumbnails from initialPhotos", () => {
    const files = [makeFile("cat.jpg")]
    render(<PhotoUploadStep initialPhotos={files} onNext={vi.fn()} onSkip={vi.fn()} />)
    expect(screen.getByAltText("Selected photo 1")).toBeInTheDocument()
  })

  it("shows an error when a file exceeds 5MB", async () => {
    const bigFile = makeFile("big.jpg", "image/jpeg", 6 * 1024 * 1024)
    render(<PhotoUploadStep initialPhotos={[]} onNext={vi.fn()} onSkip={vi.fn()} />)
    const input = screen.getByLabelText("Upload photos")
    await userEvent.upload(input, bigFile)
    expect(await screen.findByRole("alert")).toHaveTextContent(/5MB/i)
  })

  it("shows an error for unsupported file type", async () => {
    const pdf = makeFile("doc.pdf", "application/pdf")
    render(<PhotoUploadStep initialPhotos={[]} onNext={vi.fn()} onSkip={vi.fn()} />)
    const input = screen.getByLabelText("Upload photos")
    // userEvent.upload respects the input's `accept` attr and drops non-matching files
    // before onChange fires; use fireEvent.change to test our own type validation logic
    fireEvent.change(input, { target: { files: [pdf] } })
    expect(await screen.findByRole("alert")).toHaveTextContent(/supported/i)
  })

  it("shows a remove button per thumbnail", () => {
    const files = [makeFile("a.jpg"), makeFile("b.jpg")]
    render(<PhotoUploadStep initialPhotos={files} onNext={vi.fn()} onSkip={vi.fn()} />)
    expect(screen.getAllByRole("button", { name: /remove photo/i })).toHaveLength(2)
  })

  it("removes a photo when its remove button is clicked", async () => {
    const files = [makeFile("a.jpg"), makeFile("b.jpg")]
    render(<PhotoUploadStep initialPhotos={files} onNext={vi.fn()} onSkip={vi.fn()} />)
    await userEvent.click(screen.getAllByRole("button", { name: /remove photo/i })[0])
    expect(screen.getAllByAltText(/selected photo/i)).toHaveLength(1)
  })
})
