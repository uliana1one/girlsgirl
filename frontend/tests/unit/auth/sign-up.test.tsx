import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { installMediaMocks } from "../helpers/media"
import { buildSupabaseMock, type SupabaseMockOpts } from "../helpers/supabase"

const pushMock = vi.fn()
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}))

const trackMock = vi.fn()
const trackOnceMock = vi.fn()
vi.mock("@/lib/analytics", () => ({
  track: (...args: unknown[]) => trackMock(...args),
  trackOncePerSession: (...args: unknown[]) => trackOnceMock(...args),
}))

const createClientMock = vi.fn()
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => createClientMock(),
}))

import SignUpPage from "@/app/(frontend)/auth/sign-up/page"

async function fillAccountFields(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/full name/i), "Jane Doe")
  await user.type(screen.getByLabelText(/email/i), "jane@example.com")
  await user.type(screen.getByLabelText(/password/i), "supersecret")
}

/** Fill fields AND accept T&C — required before the submit button is enabled. */
async function submitCreateAccount(user: ReturnType<typeof userEvent.setup>) {
  await fillAccountFields(user)
  await user.click(screen.getByRole("checkbox", { name: /terms/i }))
  await user.click(screen.getByRole("button", { name: /create account/i }))
}

beforeEach(() => {
  pushMock.mockClear()
  trackMock.mockClear()
  trackOnceMock.mockClear()
  createClientMock.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
})

describe("SignUpPage step 1", () => {
  it("renders the step 1 form and tracks signup_start", () => {
    installMediaMocks()
    render(<SignUpPage />)
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument()
    expect(screen.getByRole("checkbox", { name: /terms/i })).toBeInTheDocument()
    expect(trackOnceMock).toHaveBeenCalledWith("signup_start")
  })

  it("submit button is disabled until T&C checkbox is checked", () => {
    installMediaMocks()
    render(<SignUpPage />)
    expect(screen.getByRole("button", { name: /create account/i })).toBeDisabled()
  })

  it("blocks account creation and shows an error when T&C not accepted", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)
    await fillAccountFields(user)
    // Check then immediately uncheck to ensure the guard fires via code path
    const checkbox = screen.getByRole("checkbox", { name: /terms/i })
    await user.click(checkbox) // accept
    await user.click(checkbox) // withdraw
    // Button should be disabled again — we test the error message via the guard logic
    // by directly submitting the form without the checkbox
    const form = screen.getByLabelText(/full name/i).closest("form")!
    form.dispatchEvent(new Event("submit", { bubbles: true }))
    expect(await screen.findByText(/must accept the terms/i)).toBeInTheDocument()
  })

  it("rejects passwords shorter than 6 chars (terms accepted)", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)
    await user.type(screen.getByLabelText(/full name/i), "Jane")
    await user.type(screen.getByLabelText(/email/i), "j@x.com")
    await user.type(screen.getByLabelText(/password/i), "abc")
    await user.click(screen.getByRole("checkbox", { name: /terms/i }))
    const form = screen.getByLabelText(/full name/i).closest("form")!
    form.removeAttribute("novalidate")
    await user.type(screen.getByLabelText(/password/i), "ab")
    await user.click(screen.getByRole("button", { name: /create account/i }))
    expect(await screen.findByText(/password must be at least 6 characters/i)).toBeInTheDocument()
  })

  it("creates the account, persists terms acceptance, then advances to step 2", async () => {
    const media = installMediaMocks()
    const supa = buildSupabaseMock()
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)

    await waitFor(() => expect(supa.signUp).toHaveBeenCalledTimes(1))
    // First update call is terms_accepted_at
    await waitFor(() => expect(supa.update).toHaveBeenCalled())
    expect(supa.update.mock.calls[0][0]).toMatchObject({ terms_accepted_at: expect.any(String) })

    expect(await screen.findByText(/video verification/i)).toBeInTheDocument()
    await waitFor(() => expect(media.getUserMedia).toHaveBeenCalledWith({ video: true, audio: true }))
  })

  it("shows a friendly error when getUserMedia is denied", async () => {
    installMediaMocks({ getUserMediaThrows: true })
    const supa = buildSupabaseMock()
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)
    expect(
      await screen.findByText(/could not access camera/i),
    ).toBeInTheDocument()
  })
})

describe("SignUpPage step 2 (recording)", () => {
  async function openStep2(user: ReturnType<typeof userEvent.setup>) {
    const supa = buildSupabaseMock()
    createClientMock.mockReturnValue(supa.client)
    await submitCreateAccount(user)
    await waitFor(() => expect(supa.signUp).toHaveBeenCalled())
    await screen.findByText(/video verification/i)
    return supa
  }

  it("regenerates verification words on click", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)
    await openStep2(user)

    const wordsBlock = screen.getByText(/please say these words clearly/i).parentElement!
    const initial = wordsBlock.querySelector("p.text-xl")!.textContent
    for (let i = 0; i < 8; i++) {
      await user.click(screen.getByRole("button", { name: /different words/i }))
      const now = wordsBlock.querySelector("p.text-xl")!.textContent
      if (now !== initial) return
    }
    throw new Error("words never changed")
  })

  it("records a clip, shows preview, then retakes", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)
    await openStep2(user)

    await user.click(screen.getByRole("button", { name: /start recording/i }))
    expect(await screen.findByText(/^recording$/i)).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /stop recording/i }))
    expect(await screen.findByRole("button", { name: /complete sign up/i })).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /retake/i }))
    expect(await screen.findByRole("button", { name: /start recording/i })).toBeInTheDocument()
  })

  it("stops the camera tracks once recording ends", async () => {
    const media = installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)
    await openStep2(user)

    await user.click(screen.getByRole("button", { name: /start recording/i }))
    await user.click(screen.getByRole("button", { name: /stop recording/i }))
    await screen.findByRole("button", { name: /complete sign up/i })

    expect(media.stopTrack).toHaveBeenCalled()
  })
})

describe("SignUpPage submit", () => {
  async function recordAndSubmit(
    user: ReturnType<typeof userEvent.setup>,
    opts: SupabaseMockOpts = {},
  ) {
    const supa = buildSupabaseMock(opts)
    createClientMock.mockReturnValue(supa.client)
    await submitCreateAccount(user)
    await waitFor(() => expect(supa.signUp).toHaveBeenCalled())
    await screen.findByText(/video verification/i)

    await user.click(screen.getByRole("button", { name: /start recording/i }))
    await user.click(screen.getByRole("button", { name: /stop recording/i }))
    await user.click(await screen.findByRole("button", { name: /complete sign up/i }))
    return supa
  }

  it("signs up, persists terms, uploads video, updates profile, then redirects", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)

    const supa = await recordAndSubmit(user, {})

    expect(supa.signUp).toHaveBeenCalledTimes(1)
    expect(supa.signUp.mock.calls[0][0].email).toBe("jane@example.com")
    expect(supa.signUp.mock.calls[0][0].password).toBe("supersecret")
    expect(supa.signUp.mock.calls[0][0].options.data.full_name).toBe("Jane Doe")
    expect(supa.signUp.mock.calls[0][0].options.emailRedirectTo).toMatch(
      /^http:\/\/localhost(:\d+)?\/auth\/callback$/,
    )

    // update call 0 = terms_accepted_at, call 1 = video profile update
    await waitFor(() => expect(supa.update).toHaveBeenCalledTimes(2))
    expect(supa.update.mock.calls[0][0]).toMatchObject({ terms_accepted_at: expect.any(String) })

    await waitFor(() => expect(supa.upload).toHaveBeenCalledTimes(1))
    expect(supa.client.storage.from).toHaveBeenCalledWith("verifications")
    const [path, blob] = supa.upload.mock.calls[0]
    expect(path).toMatch(/^user-123\/verification_\d+\.webm$/)
    expect(blob).toBeInstanceOf(Blob)

    expect(supa.update.mock.calls[1][0]).toMatchObject({
      verification_status: "pending",
      verification_video_path: expect.stringMatching(/verification_/),
      verification_words: expect.any(String),
    })
    expect(supa.eq).toHaveBeenCalledWith("id", "user-123")

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/auth/sign-up-success"))
    expect(trackMock).toHaveBeenCalledWith("signup_complete")
  })

  it("surfaces the Supabase signUp error message", async () => {
    installMediaMocks()
    const supa = buildSupabaseMock({
      signUpResult: { data: { user: null }, error: { message: "User already registered" } },
    })
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)
    expect(await screen.findByText(/user already registered/i)).toBeInTheDocument()
    expect(pushMock).not.toHaveBeenCalled()
  })

  it("explains Database error saving new user (signup webhook rollback)", async () => {
    installMediaMocks()
    const supa = buildSupabaseMock({
      signUpResult: {
        data: { user: null },
        error: { message: "Database error saving new user" },
      },
    })
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)
    expect(await screen.findByText(/webhooks\/install\.sql/i)).toBeInTheDocument()
    expect(pushMock).not.toHaveBeenCalled()
  })

  it("shows a generic error when signUp throws (e.g. network Failed to fetch)", async () => {
    installMediaMocks()
    const supa = buildSupabaseMock({ signUpThrows: true })
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)
    expect(await screen.findByText(/an unexpected error occurred/i)).toBeInTheDocument()
    expect(pushMock).not.toHaveBeenCalled()
  })

  it("redirects to sign-up-success when signUp returns no session (email confirmation on)", async () => {
    installMediaMocks()
    const supa = buildSupabaseMock({ noSession: true })
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)

    await waitFor(() => expect(pushMock).toHaveBeenCalledWith("/auth/sign-up-success"))
    expect(supa.upload).not.toHaveBeenCalled()
  })

  it("surfaces upload errors and does not redirect", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)

    const supa = await recordAndSubmit(user, {
      uploadError: { message: "new row violates row-level security policy" },
    })
    await waitFor(() => expect(supa.upload).toHaveBeenCalled())
    expect(
      await screen.findByText(/couldn't upload your verification video/i),
    ).toBeInTheDocument()
    expect(pushMock).not.toHaveBeenCalled()
  })

  it("surfaces profile update errors and does not redirect", async () => {
    installMediaMocks()
    const user = userEvent.setup()
    render(<SignUpPage />)

    const supa = await recordAndSubmit(user, {
      insertError: { message: "permission denied for table profiles" },
    })
    await waitFor(() => expect(supa.upload).toHaveBeenCalled())
    expect(
      await screen.findByText(/couldn't link it to your profile/i),
    ).toBeInTheDocument()
    expect(pushMock).not.toHaveBeenCalled()
  })

  it("does not upload until after account creation (session path)", async () => {
    installMediaMocks()
    const supa = buildSupabaseMock()
    createClientMock.mockReturnValue(supa.client)
    const user = userEvent.setup()
    render(<SignUpPage />)

    await submitCreateAccount(user)
    await waitFor(() => expect(supa.signUp).toHaveBeenCalled())
    expect(supa.upload).not.toHaveBeenCalled()
    expect(screen.queryByRole("button", { name: /complete sign up/i })).not.toBeInTheDocument()
  })
})
