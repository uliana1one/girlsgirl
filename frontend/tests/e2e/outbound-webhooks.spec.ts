import { expect, test } from "@playwright/test"

import { installMediaShims } from "./fixtures/media-mock"
import { installSupabaseRoutes } from "./fixtures/supabase-mock"

const RECORDER = process.env.PLAYWRIGHT_WEBHOOK_RECORDER_URL ?? "http://127.0.0.1:3998"

async function resetRecorder(request: { post: (url: string) => Promise<unknown> }) {
  await request.post(`${RECORDER}/__reset`)
}

async function getWebhookCalls(request: {
  get: (url: string) => Promise<{ json: () => Promise<unknown> }>
}) {
  const res = await request.get(`${RECORDER}/__calls`)
  return res.json() as Promise<{ path: string; body: Record<string, unknown> | null }[]>
}

test.describe("Outbound webhooks (e2e stand-in for admin emails)", () => {
  test.beforeEach(async ({ request }) => {
    await resetRecorder(request)
  })

  test("signup + video: recorder receives profile-insert and profile (verification) payloads", async ({
    page,
    request,
  }) => {
    await installMediaShims(page)
    await installSupabaseRoutes(page)

    await page.goto("/auth/sign-up")
    await expect(page.getByText(/join girl's girl/i)).toBeVisible()

    await page.getByLabel(/full name/i).fill("Jane Doe")
    await page.getByLabel(/email/i).fill("jane@example.com")
    await page.getByLabel(/^password$/i).fill("supersecret")
    await page.getByRole("checkbox").check()
    await page.getByRole("button", { name: /create account/i }).click()

    await expect(page.getByText(/^video verification$/i)).toBeVisible()

    await page.getByRole("button", { name: /start recording/i }).click()
    await expect(page.getByText(/^recording$/i)).toBeVisible()
    await page.waitForTimeout(700)
    await page.getByRole("button", { name: /stop recording/i }).click()
    await expect(page.getByRole("button", { name: /complete sign up/i })).toBeVisible()

    await page.getByRole("button", { name: /complete sign up/i }).click()
    await page.waitForURL("**/auth/sign-up-success")

    const calls = await getWebhookCalls(request)
    const paths = calls.map((c) => c.path)
    expect(paths).toContain("/webhooks/profile-insert")
    expect(paths).toContain("/webhooks/profile")

    const profileCall = calls.find((c) => c.path === "/webhooks/profile")
    expect(profileCall?.body).toMatchObject({
      record: expect.objectContaining({
        verification_video_path: expect.stringMatching(/verification_/),
        verification_status: "pending",
      }),
      old_record: expect.objectContaining({
        verification_video_path: null,
      }),
    })
  })

  test("anonymous feedback: relay hits /webhooks/feedback with record body", async ({
    page,
    request,
  }) => {
    await installSupabaseRoutes(page)

    await page.goto("/")

    // Dismiss cookie consent banner so it doesn't intercept clicks on buttons below it.
    const cookieBanner = page.getByRole("dialog", { name: /cookie consent/i })
    await cookieBanner.waitFor({ state: "visible", timeout: 5_000 }).catch(() => null)
    if (await cookieBanner.isVisible()) {
      await page.getByRole("button", { name: /accept all cookies/i }).click()
      await cookieBanner.waitFor({ state: "hidden" })
    }

    await page.getByRole("button", { name: /send feedback/i }).first().click()
    await page.getByPlaceholder(/can't find a function/i).fill("E2E anonymous feedback")

    const notified = page.waitForResponse(
      (res) =>
        res.url().includes("/api/feedback") &&
        res.request().method() === "POST" &&
        res.ok(),
      { timeout: 15_000 },
    )

    await page.getByRole("button", { name: /^send feedback$/i }).click()
    await notified

    const calls = await getWebhookCalls(request)
    const fb = calls.find((c) => c.path === "/webhooks/feedback")
    expect(fb).toBeTruthy()
    expect(fb?.body).toMatchObject({
      record: expect.objectContaining({
        message: "E2E anonymous feedback",
        page_url: "/",
      }),
    })
  })
})
