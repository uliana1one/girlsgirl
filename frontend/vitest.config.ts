import path from "node:path"
import { fileURLToPath } from "node:url"

import react from "@vitejs/plugin-react"
import { defineConfig } from "vitest/config"

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": dirname,
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./tests/unit/setup.ts"],
    include: ["tests/unit/**/*.{test,spec}.{ts,tsx}"],
    css: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: [
        "app/auth/sign-up/**/*.{ts,tsx}",
        "components/cookie-consent-banner.tsx",
        "components/feedback-widget.tsx",
        "components/job-request-flow/**/*.{ts,tsx}",
        "components/track-on-mount.tsx",
        "hooks/use-job-request-reducer.ts",
        "lib/analytics.ts",
        "lib/cookie-consent.ts",
        "lib/job-pricing.ts",
        "lib/job-request.ts",
        "lib/job-status.ts",
      ],
    },
  },
})
