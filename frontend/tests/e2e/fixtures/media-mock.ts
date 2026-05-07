import type { Page } from "@playwright/test"

/**
 * Inject deterministic getUserMedia + MediaRecorder shims into the browser
 * so tests don't rely on Chromium's fake-media flags (which behave inconsistently
 * across the headless / headless-shell / channel: chromium build matrix).
 */
export async function installMediaShims(page: Page): Promise<void> {
  await page.addInitScript(() => {
    // Use a real MediaStream so HTMLVideoElement.srcObject = stream is valid.
    // We don't need any tracks; the test only verifies wiring, not playback.
    const realStream = new MediaStream()

    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getUserMedia: async () => realStream,
        enumerateDevices: async () => [],
      },
    })

    class StubMediaRecorder {
      ondataavailable: ((e: { data: Blob }) => void) | null = null
      onstop: (() => void) | null = null
      state: "inactive" | "recording" | "paused" = "inactive"
      constructor(_stream: MediaStream) {
        /* accept any stream */
      }
      start() {
        this.state = "recording"
      }
      stop() {
        this.state = "inactive"
        const blob = new Blob(["fake-bytes"], { type: "video/webm" })
        this.ondataavailable?.({ data: blob })
        this.onstop?.()
      }
    }
    Object.defineProperty(window, "MediaRecorder", {
      configurable: true,
      writable: true,
      value: StubMediaRecorder,
    })
  })
}
