import { defineConfig, devices } from "@playwright/test"

const PORT = 3100
const WEBHOOK_RECORDER_PORT = 3998
/** Avoid port 54321 — often used by Supabase local stack; Playwright would "reuse" the wrong process. */
const SUPABASE_STUB_PORT = 55421
const supabaseStubOrigin = `http://127.0.0.1:${SUPABASE_STUB_PORT}`
const webhookRecorderBase = `http://127.0.0.1:${WEBHOOK_RECORDER_PORT}`
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? "list" : [["list"], ["html", { open: "never" }]],
  fullyParallel: true,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    actionTimeout: 10_000,
    permissions: ["camera", "microphone"],
    launchOptions: {
      args: [
        "--use-fake-ui-for-media-stream",
        "--use-fake-device-for-media-stream",
        "--autoplay-policy=no-user-gesture-required",
      ],
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: "chromium" },
    },
  ],
  webServer: [
    {
      command: "node ./tests/e2e/fixtures/supabase-stub.mjs",
      url: `${supabaseStubOrigin}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 15_000,
      env: {
        E2E_SUPABASE_STUB_PORT: String(SUPABASE_STUB_PORT),
      },
    },
    {
      command: "node ./tests/e2e/fixtures/webhook-recorder.mjs",
      url: `${webhookRecorderBase}/health`,
      reuseExistingServer: !process.env.CI,
      timeout: 15_000,
      env: {
        WEBHOOK_RECORDER_PORT: String(WEBHOOK_RECORDER_PORT),
      },
    },
    {
      command: `next dev --port ${PORT}`,
      url: baseURL,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        NEXT_PUBLIC_SUPABASE_URL: supabaseStubOrigin,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL: `${baseURL}/auth/callback`,
        /** Server routes must read this; `.env.local` overrides NEXT_PUBLIC_* when present. */
        E2E_SUPABASE_ORIGIN: supabaseStubOrigin,
        BACKEND_URL: webhookRecorderBase,
        WEBHOOK_SECRET: "e2e-test-webhook-secret",
        SUPABASE_SERVICE_ROLE_KEY: "e2e-service-role-key",
        PLAYWRIGHT_WEBHOOK_RECORDER_URL: webhookRecorderBase,
        PLAYWRIGHT_SUPABASE_STUB_ORIGIN: supabaseStubOrigin,
      },
    },
  ],
})
