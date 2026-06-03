import { describe, expect, it } from "vitest"
import { isOpenJobStatus, jobStatusLabel, JOB_STATUS } from "@/lib/job-status"

describe("job-status", () => {
  it("treats published and legacy pending as open", () => {
    expect(isOpenJobStatus(JOB_STATUS.PUBLISHED)).toBe(true)
    expect(isOpenJobStatus(JOB_STATUS.LEGACY_PENDING)).toBe(true)
    expect(isOpenJobStatus(JOB_STATUS.MATCHED)).toBe(false)
  })

  it("labels published and legacy pending as Open", () => {
    expect(jobStatusLabel(JOB_STATUS.PUBLISHED)).toBe("Open")
    expect(jobStatusLabel("pending")).toBe("Open")
  })
})
