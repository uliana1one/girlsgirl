import { vi } from "vitest"

export type FakeMediaRecorder = {
  start: ReturnType<typeof vi.fn>
  stop: ReturnType<typeof vi.fn>
  ondataavailable: ((e: { data: Blob }) => void) | null
  onstop: (() => void) | null
}

export function installMediaMocks(opts: { getUserMediaThrows?: boolean } = {}) {
  const stopTrack = vi.fn()
  const stream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream

  const getUserMedia = opts.getUserMediaThrows
    ? vi.fn().mockRejectedValue(new Error("denied"))
    : vi.fn().mockResolvedValue(stream)

  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia },
  })

  let lastRecorder: FakeMediaRecorder | null = null

  class MockMediaRecorder {
    ondataavailable: ((e: { data: Blob }) => void) | null = null
    onstop: (() => void) | null = null
    start = vi.fn(() => {})
    stop = vi.fn(() => {
      this.ondataavailable?.({ data: new Blob(["fake"], { type: "video/webm" }) })
      this.onstop?.()
    })
    constructor(_stream: MediaStream) {
      lastRecorder = this as unknown as FakeMediaRecorder
    }
  }

  Object.defineProperty(globalThis, "MediaRecorder", {
    configurable: true,
    writable: true,
    value: MockMediaRecorder,
  })

  return {
    getUserMedia,
    stream,
    stopTrack,
    getLastRecorder: () => lastRecorder,
  }
}
