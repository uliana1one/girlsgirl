import { expect, test } from "@playwright/test"

import { installSupabaseRoutes } from "./fixtures/supabase-mock"

test.describe("Sign-in and sign-out (mocked Supabase)", () => {
  test("sign-in: password grant navigates to dashboard and records sign-in", async ({ page }) => {
    const recorded = await installSupabaseRoutes(page)
    await page.goto("/auth/login")
    await expect(page.getByText(/welcome back/i)).toBeVisible()

    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /^sign in$/i }).click()

    await page.waitForURL("**/dashboard**", { timeout: 20_000 })
    expect(recorded.signIns).toHaveLength(1)
    expect(recorded.signIns[0].email).toBe("jane@example.com")
  })

  test("sign-out: from dashboard returns to the landing page", async ({ page }) => {
    // Sign-out now navigates to /auth/sign-out (server-side cookie clear via middleware).
    // The browser-side Supabase mock can't intercept server→Supabase calls, so we verify
    // the outcome (back on "/") rather than the signOut API call count.
    await installSupabaseRoutes(page)
    await page.goto("/auth/login")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("button", { name: /^sign in$/i }).click()
    await page.waitForURL("**/dashboard**", { timeout: 20_000 })

    await page.getByRole("button", { name: /sign out/i }).click()
    await page.waitForURL("**/", { timeout: 15_000 })
    await expect(page.getByText(/girl's girl/i).first()).toBeVisible()
  })
})

test.describe("Registration entry (smoke)", () => {
  test("sign-up page loads and shows the first step", async ({ page }) => {
    await installSupabaseRoutes(page)
    await page.goto("/auth/sign-up")
    await expect(page.getByText(/join girl's girl/i)).toBeVisible()
    await expect(page.getByLabel(/full name/i)).toBeVisible()
  })
})
