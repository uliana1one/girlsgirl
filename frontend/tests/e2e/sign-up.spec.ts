import { expect, test } from "@playwright/test"

import { installMediaShims } from "./fixtures/media-mock"
import { installSupabaseRoutes } from "./fixtures/supabase-mock"

test.beforeEach(async ({ page }) => {
  await installMediaShims(page)
})

test.describe("Sign-up + video verification", () => {
  test("happy path: complete signup with a recorded clip", async ({ page }) => {
    const recorded = await installSupabaseRoutes(page)

    await page.goto("/auth/sign-up")
    await expect(page.getByText(/join girl's girl/i)).toBeVisible()

    await page.getByLabel(/full name/i).fill("Jane Doe")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /continue to verification/i }).click()

    await expect(page.getByText(/^video verification$/i)).toBeVisible()
    await expect(page.getByText(/please say these words clearly/i)).toBeVisible()

    await page.getByRole("button", { name: /start recording/i }).click()
    await expect(page.getByText(/^recording$/i)).toBeVisible()

    await page.waitForTimeout(700)

    await page.getByRole("button", { name: /stop recording/i }).click()
    await expect(page.getByRole("button", { name: /complete sign up/i })).toBeVisible()

    await page.getByRole("button", { name: /complete sign up/i }).click()

    await page.waitForURL("**/auth/sign-up-success")

    expect(recorded.signup).toBeTruthy()
    expect(recorded.signup!.email).toBe("jane@example.com")
    expect(recorded.signup!.data).toMatchObject({ full_name: "Jane Doe" })

    expect(recorded.uploads.length).toBe(1)
    expect(recorded.uploads[0].bucket).toBe("verifications")
    expect(recorded.uploads[0].path).toMatch(
      /^00000000-0000-0000-0000-0000000000aa\/verification_\d+\.webm$/,
    )
    expect(recorded.uploads[0].bytes).toBeGreaterThan(0)

    const profileUpdate = recorded.updates.find((u) => u.table === "profiles")
    expect(profileUpdate).toBeTruthy()
    expect(profileUpdate!.payload).toMatchObject({
      verification_status: "pending",
      verification_video_path: expect.stringMatching(/verification_/),
    })
    expect(profileUpdate!.query).toContain("id=eq.00000000-0000-0000-0000-0000000000aa")
  })

  test("step 1 validation: short password is rejected", async ({ page }) => {
    await installSupabaseRoutes(page)
    await page.goto("/auth/sign-up")

    await page.getByLabel(/full name/i).fill("Jane")
    await page.getByLabel(/email/i).fill("j@x.com")
    const pwd = page.getByLabel(/^password$/i)
    await pwd.fill("ab")
    await pwd.evaluate((el) => el.setAttribute("minlength", "1"))
    await page.getByRole("button", { name: /continue to verification/i }).click()
    await expect(page.getByText(/password must be at least 6 characters/i)).toBeVisible()
  })

  test("recording is required to submit", async ({ page }) => {
    await installSupabaseRoutes(page)
    await page.goto("/auth/sign-up")

    await page.getByLabel(/full name/i).fill("Jane")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /continue to verification/i }).click()

    await expect(page.getByRole("button", { name: /start recording/i })).toBeVisible()
    await expect(page.getByRole("button", { name: /complete sign up/i })).toHaveCount(0)
  })

  test("network failure on signUp surfaces an error and does not redirect", async ({ page }) => {
    await installSupabaseRoutes(page, { signupShouldFail: "network" })
    const pageErrors: Error[] = []
    page.on("pageerror", (e) => pageErrors.push(e))

    await page.goto("/auth/sign-up")

    await page.getByLabel(/full name/i).fill("Jane")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /continue to verification/i }).click()

    await page.getByRole("button", { name: /start recording/i }).click()
    await page.waitForTimeout(500)
    await page.getByRole("button", { name: /stop recording/i }).click()
    await page.getByRole("button", { name: /complete sign up/i }).click()

    // The Supabase SDK wraps network failures into signUpError.message; the exact
    // string Chromium reports is "Failed to fetch". We assert a visible error alert
    // on the page, no redirect, and crucially no unhandled exception (the user's
    // original bug surfaced as a Next.js dev error overlay).
    const alert = page.locator("[data-slot=alert]")
    await expect(alert).toBeVisible()
    await expect(alert).toContainText(/couldn't reach the server|unexpected error/i)
    expect(page.url()).toContain("/auth/sign-up")
    expect(pageErrors).toHaveLength(0)
  })

  test("when signUp returns no session (email confirmation on), upload is skipped and an actionable error is shown", async ({
    page,
  }) => {
    const recorded = await installSupabaseRoutes(page, { signupNoSession: true })
    await page.goto("/auth/sign-up")

    await page.getByLabel(/full name/i).fill("Jane")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /continue to verification/i }).click()

    await page.getByRole("button", { name: /start recording/i }).click()
    await page.waitForTimeout(500)
    await page.getByRole("button", { name: /stop recording/i }).click()
    await page.getByRole("button", { name: /complete sign up/i }).click()

    await expect(page.locator("[data-slot=alert]")).toContainText(
      /email confirmation is required/i,
    )
    expect(recorded.uploads).toHaveLength(0)
    expect(recorded.updates.find((u) => u.table === "profiles")).toBeUndefined()
    expect(page.url()).toContain("/auth/sign-up")
  })

  test("Storage RLS 403 is surfaced verbatim", async ({ page }) => {
    await installSupabaseRoutes(page, { uploadShouldFail: true })
    await page.goto("/auth/sign-up")

    await page.getByLabel(/full name/i).fill("Jane")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /continue to verification/i }).click()

    await page.getByRole("button", { name: /start recording/i }).click()
    await page.waitForTimeout(500)
    await page.getByRole("button", { name: /stop recording/i }).click()
    await page.getByRole("button", { name: /complete sign up/i }).click()

    await expect(page.locator("[data-slot=alert]")).toContainText(
      /couldn't upload your verification video/i,
    )
    expect(page.url()).toContain("/auth/sign-up")
  })

  test("Supabase signUp 400 surfaces the server message", async ({ page }) => {
    await installSupabaseRoutes(page, { signupShouldFail: "rejected" })
    await page.goto("/auth/sign-up")

    await page.getByLabel(/full name/i).fill("Jane")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /continue to verification/i }).click()

    await page.getByRole("button", { name: /start recording/i }).click()
    await page.waitForTimeout(500)
    await page.getByRole("button", { name: /stop recording/i }).click()
    await page.getByRole("button", { name: /complete sign up/i }).click()

    await expect(page.getByText(/user already registered/i)).toBeVisible()
    expect(page.url()).toContain("/auth/sign-up")
  })
})
